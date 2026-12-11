
import React, { useEffect, useState } from "react";
import axios from "axios";

const Summary = () => {
  const [holdings, setHoldings] = useState([]);
  const [funds, setFunds] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const [holdingsResponse, fundsResponse] = await Promise.all([
        axios.get("https://zerodha-clone-fbgp.onrender.com/allHoldings"),
        axios.get("https://zerodha-clone-fbgp.onrender.com/funds"),
      ]);

      setHoldings(holdingsResponse.data);
      setFunds(fundsResponse.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Refresh dashboard data when the user returns to this tab.
    const handleFocus = () => fetchDashboardData();
    window.addEventListener("focus", handleFocus);

    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  const investment = holdings.reduce(
    (total, stock) => total + stock.avg * stock.qty,
    0
  );

  const currentValue = holdings.reduce(
    (total, stock) => total + stock.price * stock.qty,
    0
  );

  const profitLoss = currentValue - investment;

  const profitPercentage =
    investment > 0 ? (profitLoss / investment) * 100 : 0;

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    });

  return (
    <>
      <div className="username">
        <h6>Hi, User!</h6>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Equity</p>
        </span>

        <div className="data">
          <div className="first">
            <h3>
              ₹{formatAmount(funds?.availableBalance)}
            </h3>
            <p>Margin available</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Margins used
              <span>₹{formatAmount(funds?.usedMargin)}</span>
            </p>
            <p>
              Opening balance
              <span>₹{formatAmount(funds?.openingBalance)}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Holdings ({holdings.length})</p>
        </span>

        <div className="data">
          <div className="first">
            <h3 className={profitLoss >= 0 ? "profit" : "loss"}>
              ₹{formatAmount(profitLoss)}
              <small>
                {" "}
                {profitLoss >= 0 ? "+" : ""}
                {profitPercentage.toFixed(2)}%
              </small>
            </h3>
            <p>P&L</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Current Value
              <span>₹{formatAmount(currentValue)}</span>
            </p>
            <p>
              Investment
              <span>₹{formatAmount(investment)}</span>
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>
    </>
  );
};

export default Summary;
