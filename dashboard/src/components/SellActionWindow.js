
import React, { useState, useContext } from "react";
import axios from "axios";
import GeneralContext from "./GeneralContext";
import "./BuyActionWindow.css";

const SellActionWindow = ({ uid }) => {
  const { closeSellWindow } = useContext(GeneralContext);

  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSell = async () => {
    const qty = Number(quantity);
    const sellingPrice = Number(price);

    if (!Number.isInteger(qty) || qty < 1) {
      setMessage("Enter a valid quantity.");
      return;
    }

    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
      setMessage("Enter a valid selling price.");
      return;
    }

    try {
      setIsSubmitting(true);
      setMessage("");

      await axios.post("https://zerodha-clone-fbgp.onrender.com/sellOrder", {
        name: uid,
        qty,
        price: sellingPrice,
        mode: "SELL",
      });

      closeSellWindow();
      alert("Sell order completed successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to complete sell order."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container" id="buy-window">
      <div className="regular-order">
        <h3>Sell {uid}</h3>

        <div className="inputs">
          <fieldset>
            <legend>Qty.</legend>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </fieldset>

          <fieldset>
            <legend>Price</legend>
            <input
              type="number"
              min="0.01"
              step="0.05"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </fieldset>
        </div>
      </div>

      {message && (
        <p style={{ color: "red", marginTop: "10px" }}>
          {message}
        </p>
      )}

      <div className="buttons">
        <span>Total: ₹{(
          Number(quantity) * Number(price || 0)
        ).toFixed(2)}</span>

        <div>
          <button
            type="button"
            className="btn btn-blue"
            onClick={handleSell}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Processing..." : "Sell"}
          </button>

          <button
            type="button"
            className="btn btn-grey"
            onClick={closeSellWindow}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default SellActionWindow;
