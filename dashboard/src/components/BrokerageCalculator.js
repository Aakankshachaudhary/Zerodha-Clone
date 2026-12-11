
import React, { useState } from "react";

const BrokerageCalculator = () => {
  const [tradeType, setTradeType] = useState("delivery");
  const [buyPrice, setBuyPrice] = useState("100");
  const [sellPrice, setSellPrice] = useState("110");
  const [quantity, setQuantity] = useState("10");

  const buy = Number(buyPrice);
  const sell = Number(sellPrice);
  const qty = Number(quantity);

  const valid =
    buy > 0 &&
    sell > 0 &&
    Number.isInteger(qty) &&
    qty > 0 &&
    Number.isFinite(buy) &&
    Number.isFinite(sell);

  const buyTurnover = valid ? buy * qty : 0;
  const sellTurnover = valid ? sell * qty : 0;
  const totalTurnover = buyTurnover + sellTurnover;

  // Illustrative NSE equity charge rates.
  const brokerage =
    tradeType === "intraday"
      ? Math.min(20, buyTurnover * 0.0003) +
        Math.min(20, sellTurnover * 0.0003)
      : 0;

  const stt =
    tradeType === "delivery"
      ? buyTurnover * 0.001 + sellTurnover * 0.001
      : sellTurnover * 0.00025;

  const exchangeCharges = totalTurnover * 0.0000307;
  const sebiCharges = totalTurnover * 0.000001;

  const stampDuty =
    tradeType === "delivery"
      ? buyTurnover * 0.00015
      : buyTurnover * 0.00003;

  const gst =
    (brokerage + exchangeCharges + sebiCharges) * 0.18;

  const dpCharges = tradeType === "delivery" ? 15.34 : 0;

  const totalCharges =
    brokerage +
    stt +
    exchangeCharges +
    sebiCharges +
    stampDuty +
    gst +
    dpCharges;

  const grossProfit = sellTurnover - buyTurnover;
  const netProfit = grossProfit - totalCharges;

  const money = (value) =>
    `₹${value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div style={styles.page}>
      <h2>Brokerage Calculator</h2>
      <p style={styles.subtitle}>
        Estimate charges and net profit/loss for an NSE equity trade.
      </p>

      <div style={styles.card}>
        <label style={styles.label}>Trade Type</label>
        <select
          style={styles.input}
          value={tradeType}
          onChange={(e) => setTradeType(e.target.value)}
        >
          <option value="delivery">Equity Delivery</option>
          <option value="intraday">Equity Intraday</option>
        </select>

        <label style={styles.label}>Buy Price (₹)</label>
        <input
          style={styles.input}
          type="number"
          min="0.01"
          step="0.01"
          value={buyPrice}
          onChange={(e) => setBuyPrice(e.target.value)}
        />

        <label style={styles.label}>Sell Price (₹)</label>
        <input
          style={styles.input}
          type="number"
          min="0.01"
          step="0.01"
          value={sellPrice}
          onChange={(e) => setSellPrice(e.target.value)}
        />

        <label style={styles.label}>Quantity</label>
        <input
          style={styles.input}
          type="number"
          min="1"
          step="1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />

        {!valid && (
          <p style={{ color: "red" }}>
            Enter valid positive prices and a whole-number quantity.
          </p>
        )}
      </div>

      <div style={styles.card}>
        <h3>Turnover</h3>
        <p>Buy turnover: <strong>{money(buyTurnover)}</strong></p>
        <p>Sell turnover: <strong>{money(sellTurnover)}</strong></p>
        <p>Total turnover: <strong>{money(totalTurnover)}</strong></p>

        <hr />

        <h3>Charges Breakdown</h3>
        <p>Brokerage: <strong>{money(brokerage)}</strong></p>
        <p>STT: <strong>{money(stt)}</strong></p>
        <p>Exchange charges: <strong>{money(exchangeCharges)}</strong></p>
        <p>SEBI charges: <strong>{money(sebiCharges)}</strong></p>
        <p>Stamp duty: <strong>{money(stampDuty)}</strong></p>
        <p>GST: <strong>{money(gst)}</strong></p>
        <p>DP charges: <strong>{money(dpCharges)}</strong></p>

        <hr />

        <p style={styles.total}>
          Total Charges: {money(totalCharges)}
        </p>
        <p>
          Gross Profit/Loss: <strong>{money(grossProfit)}</strong>
        </p>
        <h3 style={{
          color: netProfit >= 0 ? "green" : "red"
        }}>
          Net Profit/Loss: {money(netProfit)}
        </h3>
      </div>

      <p style={styles.note}>
        Estimates use illustrative published NSE equity rates.
        Actual contract-note charges may differ due to rounding,
        applicable tariffs and other charges. Delivery DP charge is
        included as ₹15.34 for one scrip sold. This is an educational
        calculator, not an official Zerodha quote.
      </p>
    </div>
  );
};

const styles = {
  page: {
    padding: "25px",
    maxWidth: "850px",
    margin: "auto",
  },
  subtitle: {
    color: "#777",
    marginBottom: "20px",
  },
  card: {
    background: "white",
    padding: "22px",
    marginBottom: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
  },
  label: {
    display: "block",
    marginTop: "14px",
    marginBottom: "6px",
    fontWeight: "600",
  },
  input: {
    width: "100%",
    padding: "11px",
    border: "1px solid #ccc",
    borderRadius: "5px",
    boxSizing: "border-box",
  },
  total: {
    fontSize: "18px",
    fontWeight: "bold",
  },
  note: {
    color: "#777",
    fontSize: "12px",
    lineHeight: "1.6",
  },
};

export default BrokerageCalculator;
