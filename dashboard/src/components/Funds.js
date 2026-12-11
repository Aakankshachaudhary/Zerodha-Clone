
import React, { useEffect, useState } from "react";
import axios from "axios";

const Funds = () => {
  const [funds, setFunds] = useState(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);

  const API = "https://zerodha-clone-fbgp.onrender.com";

  const fetchFunds = async () => {
    try {
      const response = await axios.get(`${API}/funds`);
      setFunds(response.data);
    } catch (error) {
      console.error("Funds loading error:", error);
      alert("Unable to load funds");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFunds();
  }, []);

  const handleTransaction = async (type) => {
    console.log("Button clicked:", type);

    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    try {
      const endpoint =
        type === "ADD" ? "/addFunds" : "/withdrawFunds";

      const response = await axios.post(`${API}${endpoint}`, {
        amount: value,
      });

      setFunds(response.data.funds);
      setAmount("");

      alert(response.data.message);
    } catch (error) {
      console.error("Transaction error:", error);
      alert(
        error.response?.data?.message ||
        "Transaction failed"
      );
    }
  };

  if (loading) return <p>Loading funds...</p>;
  if (!funds) return <p>Unable to display funds.</p>;

  const money = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <>
      <div className="funds">
        <p>Demo Account - Simulated Fund Transfers</p>

        <input
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Enter amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <button
          type="button"
          className="btn btn-green"
          onClick={() => handleTransaction("ADD")}
        >
          Add Funds
        </button>

        <button
          type="button"
          className="btn btn-blue"
          onClick={() => handleTransaction("WITHDRAW")}
        >
          Withdraw
        </button>
      </div>

      <div className="row">
        <div className="col">
          <span><p>Equity</p></span>

          <div className="table">
            <div className="data">
              <p>Available margin</p>
              <p className="imp colored">
                ₹{money(funds.availableBalance)}
              </p>
            </div>

            <div className="data">
              <p>Used margin</p>
              <p className="imp">
                ₹{money(funds.usedMargin)}
              </p>
            </div>

            <div className="data">
              <p>Available cash</p>
              <p className="imp">
                ₹{money(funds.availableBalance)}
              </p>
            </div>

            <hr />

            <div className="data">
              <p>Opening Balance</p>
              <p>₹{money(funds.openingBalance)}</p>
            </div>

            <div className="data">
              <p>Payin</p>
              <p>₹{money(funds.totalPayin)}</p>
            </div>

            <div className="data">
              <p>Total Withdraw</p>
              <p>₹{money(funds.totalWithdraw)}</p>
            </div>

            <div className="data">
              <p>SPAN</p>
              <p>0.00</p>
            </div>

            <div className="data">
              <p>Delivery margin</p>
              <p>0.00</p>
            </div>

            <div className="data">
              <p>Exposure</p>
              <p>0.00</p>
            </div>

            <hr />

            <div className="data">
              <p>Total Collateral</p>
              <p>0.00</p>
            </div>
          </div>
        </div>

        <div className="col">
          <div className="commodity">
            <p>You don't have a commodity account</p>
            <button className="btn btn-blue" disabled>
              Open Account
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Funds;

