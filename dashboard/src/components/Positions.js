
import React, { useState, useEffect } from "react";
import axios from "axios";

const Positions = () => {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("https://zerodha-clone-fbgp.onrender.com/allPositions")
      .then((res) => {
        setPositions(res.data);
      })
      .catch((err) => {
        console.error("Error fetching positions:", err);
        setError("Unable to load positions. Check your backend.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading positions...</p>;
  if (error) return <p>{error}</p>;

  return (
    <>
      <h3 className="title">
        Positions ({positions.length})
      </h3>

      {positions.length === 0 ? (
        <p>No positions found.</p>
      ) : (
        <div className="order-table">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Instrument</th>
                <th>Qty.</th>
                <th>Avg.</th>
                <th>LTP</th>
                <th>P&L</th>
                <th>Chg.</th>
              </tr>
            </thead>

            <tbody>
              {positions.map((stock, index) => {
                const qty = Number(stock.qty || 0);
                const avg = Number(stock.avg || 0);
                const price = Number(stock.price || 0);

                const currentValue = price * qty;
                const investment = avg * qty;
                const pnl = currentValue - investment;

                return (
                  <tr key={stock._id || index}>
                    <td>{stock.product || "CNC"}</td>
                    <td>{stock.name}</td>
                    <td>{qty}</td>
                    <td>{avg.toFixed(2)}</td>
                    <td>{price.toFixed(2)}</td>
                    <td className={pnl >= 0 ? "profit" : "loss"}>
                      {pnl.toFixed(2)}
                    </td>
                    <td className={stock.isLoss ? "loss" : "profit"}>
                      {stock.day}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default Positions;

