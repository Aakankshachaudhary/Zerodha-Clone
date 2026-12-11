
import React, { useState, useEffect } from "react";
import axios from "axios";
import { VerticalGraph } from "./VerticalGraph";

const Holdings = () => {
  const [allHoldings, setAllHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("https://zerodha-clone-fbgp.onrender.com/allHoldings")
      .then((res) => {
        setAllHoldings(res.data);
      })
      .catch((err) => {
        console.error("Error fetching holdings:", err);
        setError("Unable to load holdings. Please check your backend.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const totalInvestment = allHoldings.reduce(
    (total, stock) =>
      total + Number(stock.avg || 0) * Number(stock.qty || 0),
    0
  );

  const currentValue = allHoldings.reduce(
    (total, stock) =>
      total + Number(stock.price || 0) * Number(stock.qty || 0),
    0
  );

  const profitLoss = currentValue - totalInvestment;

  const profitLossPercentage =
    totalInvestment > 0
      ? (profitLoss / totalInvestment) * 100
      : 0;

  const labels = allHoldings.map((stock) => stock.name);

  const data = {
    labels,
    datasets: [
      {
        label: "Current Holding Value",
        data: allHoldings.map(
          (stock) =>
            Number(stock.price || 0) * Number(stock.qty || 0)
        ),
        backgroundColor: "rgba(255, 99, 132, 0.5)",
      },
    ],
  };

  const formatCurrency = (value) =>
    value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  if (loading) return <p>Loading holdings...</p>;
  if (error) return <p>{error}</p>;

  return (
    <>
      <h3 className="title">
        Holdings ({allHoldings.length})
      </h3>

      {allHoldings.length === 0 ? (
        <p>No holdings found. Buy a stock to see your holdings.</p>
      ) : (
        <>
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Instrument</th>
                  <th>Qty.</th>
                  <th>Avg. cost</th>
                  <th>LTP</th>
                  <th>Cur. val</th>
                  <th>P&L</th>
                  <th>Net chg.</th>
                  <th>Day chg.</th>
                </tr>
              </thead>

              <tbody>
                {allHoldings.map((stock) => {
                  const qty = Number(stock.qty || 0);
                  const avg = Number(stock.avg || 0);
                  const price = Number(stock.price || 0);

                  const curValue = price * qty;
                  const pnl = curValue - avg * qty;

                  return (
                    <tr key={stock._id || stock.name}>
                      <td>{stock.name}</td>
                      <td>{qty}</td>
                      <td>{avg.toFixed(2)}</td>
                      <td>{price.toFixed(2)}</td>
                      <td>{curValue.toFixed(2)}</td>
                      <td className={pnl >= 0 ? "profit" : "loss"}>
                        {pnl.toFixed(2)}
                      </td>
                      <td>{stock.net}</td>
                      <td>{stock.day}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="row">
            <div className="col">
              <h5>₹{formatCurrency(totalInvestment)}</h5>
              <p>Total investment</p>
            </div>

            <div className="col">
              <h5>₹{formatCurrency(currentValue)}</h5>
              <p>Current value</p>
            </div>

            <div className="col">
              <h5 className={profitLoss >= 0 ? "profit" : "loss"}>
                ₹{formatCurrency(profitLoss)} (
                {profitLossPercentage.toFixed(2)}%)
              </h5>
              <p>P&L</p>
            </div>
          </div>

          <VerticalGraph data={data} />
        </>
      )}
    </>
  );
};

export default Holdings;

