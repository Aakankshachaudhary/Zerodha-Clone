
import React, { useState } from "react";

function Signup() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setMessage("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setMessage("Details submitted! Redirecting to dashboard...");

    setTimeout(() => {
      window.location.href = "https://dashboard-x43x.vercel.app/";
    }, 1000);
  };

  return (
    <div className="container text-center mt-5 mb-5">
      <h1>Open a Zerodha Account</h1>

      <p className="mt-3">
        Start investing in stocks, mutual funds, and more.
      </p>

      <form onSubmit={handleSubmit} className="mt-4">
        <input
          type="text"
          placeholder="Enter your full name"
          className="form-control mx-auto mb-3"
          style={{ maxWidth: "400px" }}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="tel"
          placeholder="Enter your mobile number"
          className="form-control mx-auto mb-3"
          style={{ maxWidth: "400px" }}
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
        />

        <button type="submit" className="btn btn-primary mt-2">
          Continue
        </button>
      </form>

      {message && (
        <p className="mt-4 text-primary">{message}</p>
      )}
    </div>
  );
}

export default Signup;
