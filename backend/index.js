
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const { FundsModel } = require("./model/FundsModel");
const { HoldingsModel } = require("./model/HoldingsModel");
const { PositionsModel } = require("./model/PositionsModel");
const { OrdersModel } = require("./model/OrdersModel");

const app = express();
const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;

app.use(cors());
app.use(express.json());

// Calculate percentage return against average purchase price.
const calculateNet = (avg, price) => {
  return (((price - avg) / avg) * 100).toFixed(2) + "%";
};

// Get all active holdings.
app.get("/allHoldings", async (req, res) => {
  try {
    const holdings = await HoldingsModel.find({ qty: { $gt: 0 } });
    res.json(holdings);
  } catch (error) {
    console.error("Holdings error:", error);
    res.status(500).json({ message: "Unable to fetch holdings" });
  }
});

// Get all open CNC positions.
app.get("/allPositions", async (req, res) => {
  try {
    const positions = await PositionsModel.find({ qty: { $gt: 0 } });
    res.json(positions);
  } catch (error) {
    console.error("Positions error:", error);
    res.status(500).json({ message: "Unable to fetch positions" });
  }
});

// Get order history.
app.get("/allOrders", async (req, res) => {
  try {
    const orders = await OrdersModel.find({}).sort({ _id: -1 });
    res.json(orders);
  } catch (error) {
    console.error("Orders error:", error);
    res.status(500).json({ message: "Unable to fetch orders" });
  }
});
const DEMO_ACCOUNT_ID = "DEMO001";

// GET funds
app.get("/funds", async (req, res) => {
  try {
    const funds = await FundsModel.findOneAndUpdate(
      { accountId: DEMO_ACCOUNT_ID },
      {
        $setOnInsert: {
          openingBalance: 50000,
          availableBalance: 50000,
          usedMargin: 0,
          totalPayin: 0,
          totalWithdraw: 0,
        },
      },
      { new: true, upsert: true }
    );

    res.json(funds);
  } catch (error) {
    console.error("Funds fetch error:", error);
    res.status(500).json({ message: "Unable to fetch funds" });
  }
});

// Common transaction handler for BUY and SELL.


const processOrder = async (req, res, forcedMode = null) => {
  const name = String(req.body.name || "").trim().toUpperCase();
  const qty = Number(req.body.qty);
  const price = Number(req.body.price);
  const mode =
    forcedMode || String(req.body.mode || "").trim().toUpperCase();

  if (
    !name ||
    !Number.isInteger(qty) ||
    qty <= 0 ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !["BUY", "SELL"].includes(mode)
  ) {
    return res.status(400).json({
      message: "Please provide valid stock, quantity, price and mode.",
    });
  }

  let session;

  try {
    session = await mongoose.startSession();

    let savedOrder;

    await session.withTransaction(async () => {
      // 1. Get or create the demo funds account
      const funds = await FundsModel.findOneAndUpdate(
        { accountId: "DEMO001" },
        {
          $setOnInsert: {
            openingBalance: 50000,
            availableBalance: 50000,
            usedMargin: 0,
            totalPayin: 0,
            totalWithdraw: 0,
          },
        },
        {
          new: true,
          upsert: true,
          session,
        }
      );

      const holding = await HoldingsModel.findOne({ name }).session(session);

      const orderAmount = qty * price;

      let newQty;
      let newAvg;

      if (mode === "BUY") {
        // 2. Check available demo balance
        if (funds.availableBalance < orderAmount) {
          throw new Error(
            `Insufficient funds. Available balance: ${funds.availableBalance}`
          );
        }

        const oldQty = holding ? holding.qty : 0;
        const oldAvg = holding ? holding.avg : 0;

        newQty = oldQty + qty;
        newAvg = ((oldQty * oldAvg) + (qty * price)) / newQty;

        // Update holding
        if (holding) {
          holding.qty = newQty;
          holding.avg = newAvg;
          holding.price = price;
          holding.net = calculateNet(newAvg, price);

          await holding.save({ session });
        } else {
          await HoldingsModel.create(
            [{
              name,
              qty: newQty,
              avg: newAvg,
              price,
              net: calculateNet(newAvg, price),
              day: "0.00%",
            }],
            { session }
          );
        }

        // Deduct purchase amount from available funds
        funds.availableBalance -= orderAmount;
        funds.usedMargin += orderAmount;

      } else {
        // 3. Check available shares before selling
        if (!holding || holding.qty < qty) {
          throw new Error(
            `Insufficient holdings. Available quantity: ${
              holding ? holding.qty : 0
            }`
          );
        }

        newQty = holding.qty - qty;
        newAvg = holding.avg;

        // Calculate original purchase cost of sold shares
        const releasedCost = newAvg * qty;

        // Update or delete holding
        if (newQty === 0) {
          await HoldingsModel.deleteOne(
            { _id: holding._id },
            { session }
          );
        } else {
          holding.qty = newQty;
          holding.price = price;
          holding.net = calculateNet(newAvg, price);

          await holding.save({ session });
        }

        // Credit sale proceeds and release purchase cost
        funds.availableBalance += orderAmount;
        funds.usedMargin = Math.max(
          0,
          funds.usedMargin - releasedCost
        );
      }

      // 4. Save funds
      await funds.save({ session });

      // 5. Synchronize CNC position
      const position = await PositionsModel.findOne({ name }).session(session);

      if (newQty === 0) {
        if (position) {
          await PositionsModel.deleteOne(
            { _id: position._id },
            { session }
          );
        }
      } else {
        const positionData = {
          product: "CNC",
          name,
          qty: newQty,
          avg: newAvg,
          price,
          net: calculateNet(newAvg, price),
          day: position ? position.day : "0.00%",
          isLoss: price < newAvg,
        };

        if (position) {
          Object.assign(position, positionData);
          await position.save({ session });
        } else {
          await PositionsModel.create([positionData], { session });
        }
      }

      // 6. Save order record
      const result = await OrdersModel.create(
        [{
          name,
          qty,
          price,
          mode,
        }],
        { session }
      );

      savedOrder = result[0];
    });

    return res.status(201).json({
      message: `${mode} order completed successfully.`,
      product: "CNC",
      order: savedOrder,
    });

  } catch (error) {
    console.error("Order processing failed:", error);

    return res.status(400).json({
      message: error.message || "Unable to process order.",
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// Add demo funds
app.post("/addFunds", async (req, res) => {
  try {
    const amount = Number(req.body.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        message: "Please enter a valid amount"
      });
    }

    const funds = await FundsModel.findOneAndUpdate(
      { accountId: "DEMO001" },
      {
        $inc: {
          availableBalance: amount,
          totalPayin: amount
        },
        $setOnInsert: {
          openingBalance: 50000,
          usedMargin: 0,
          totalWithdraw: 0
        }
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json({
      message: "Funds added successfully",
      funds
    });

  } catch (error) {
    console.error("Add funds error:", error);
    res.status(500).json({ message: error.message });
  }
});


// Withdraw demo funds
app.post("/withdrawFunds", async (req, res) => {
  try {
    const amount = Number(req.body.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        message: "Please enter a valid amount"
      });
    }

    const funds = await FundsModel.findOneAndUpdate(
      {
        accountId: "DEMO001",
        availableBalance: { $gte: amount }
      },
      {
        $inc: {
          availableBalance: -amount,
          totalWithdraw: amount
        }
      },
      { new: true }
    );

    if (!funds) {
      return res.status(400).json({
        message: "Insufficient demo balance"
      });
    }

    res.json({
      message: "Withdrawal successful",
      funds
    });

  } catch (error) {
    console.error("Withdraw funds error:", error);
    res.status(500).json({ message: error.message });
  }
});
// Synchronize existing holdings with demo funds
app.post("/syncFunds", async (req, res) => {
  try {
    const holdings = await HoldingsModel.find({
      qty: { $gt: 0 }
    });

    const actualUsedMargin = holdings.reduce(
      (total, stock) =>
        total + Number(stock.avg || 0) * Number(stock.qty || 0),
      0
    );

    const funds = await FundsModel.findOne({
      accountId: "DEMO001"
    });

    if (!funds) {
      return res.status(404).json({
        message: "Demo funds account not found"
      });
    }

    const difference =
      actualUsedMargin - funds.usedMargin;

    if (funds.availableBalance < difference) {
      return res.status(400).json({
        message: "Insufficient available balance for synchronization"
      });
    }

    funds.availableBalance -= difference;
    funds.usedMargin = actualUsedMargin;

    await funds.save();

    res.json({
      message: "Funds synchronized successfully",
      actualUsedMargin,
      availableBalance: funds.availableBalance,
      usedMargin: funds.usedMargin
    });

  } catch (error) {
    console.error("Funds synchronization error:", error);
    res.status(500).json({
      message: error.message
    });
  }
});




// Main API: supports both BUY and SELL.
app.post("/newOrder", (req, res) => {
  return processOrder(req, res);
});

// Compatibility API: supports older frontend SELL requests.
app.post("/sellOrder", (req, res) => {
  return processOrder(req, res, "SELL");
});

// Start server after MongoDB connects.
if (!uri) {
  console.error("MONGO_URL is missing from backend/.env");
  process.exit(1);
}

mongoose
  .connect(uri)
  .then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`App running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });

