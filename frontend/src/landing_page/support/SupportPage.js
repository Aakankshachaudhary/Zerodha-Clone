
import React, { useState } from "react";

const helpArticles = [
  {
    title: "How to open a trading account?",
    description: "Enter your name and mobile number on the signup page to begin the demo account-opening process.",
    keywords: "account signup register opening"
  },
  {
    title: "How to add funds?",
    description: "Open the Funds section in the dashboard and enter an amount to add simulated funds.",
    keywords: "fund money add deposit payin"
  },
  {
    title: "How to withdraw funds?",
    description: "Visit the Funds section, enter the amount and click Withdraw.",
    keywords: "withdraw money funds cash"
  },
  {
    title: "How to buy shares?",
    description: "Open the Watchlist, select a stock, enter quantity and price, and place a demo BUY order.",
    keywords: "buy stock shares order purchase"
  },
  {
    title: "How to sell shares?",
    description: "Select a stock you hold, enter the quantity and price, and place a demo SELL order.",
    keywords: "sell stock shares order"
  },
  {
    title: "How to check holdings?",
    description: "Open Holdings in the dashboard to view your demo stock investments.",
    keywords: "holdings portfolio investment"
  },
  {
    title: "How to check orders?",
    description: "Visit the Orders section to see your previous demo BUY and SELL orders.",
    keywords: "orders history buy sell"
  }
];

function SupportPage() {
  const [search, setSearch] = useState("");
  const [selectedArticle, setSelectedArticle] = useState(null);

  const results = helpArticles.filter((article) => {
    const text = (
      article.title + " " +
      article.description + " " +
      article.keywords
    ).toLowerCase();

    return text.includes(search.trim().toLowerCase());
  });

  return (
    <div style={{ minHeight: "550px", background: "#387ed1", padding: "55px 7%", color: "white" }}>
      <h1 style={{ textAlign: "center" }}>Support Portal</h1>

      <div style={{ maxWidth: "850px", margin: "65px auto" }}>
        <h2>Search for an answer or browse help topics</h2>

        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setSelectedArticle(null);
          }}
          placeholder="Eg. How do I add funds?"
          style={{
            width: "100%",
            padding: "16px",
            marginTop: "20px",
            border: "none",
            borderRadius: "5px",
            fontSize: "16px"
          }}
        />

        {search.trim() !== "" && (
          <div style={{
            background: "white",
            color: "#333",
            padding: "20px",
            marginTop: "15px",
            borderRadius: "5px"
          }}>
            <h3>Search Results ({results.length})</h3>

            {results.length > 0 ? (
              results.map((article, index) => (
                <div key={index} style={{ padding: "12px 0", borderBottom: "1px solid #ddd" }}>
                  <button
                    onClick={() => setSelectedArticle(article)}
                    style={{
                      border: "none",
                      background: "none",
                      color: "#387ed1",
                      cursor: "pointer",
                      fontSize: "16px",
                      textAlign: "left"
                    }}
                  >
                    {article.title}
                  </button>
                </div>
              ))
            ) : (
              <p>No results found. Try another search.</p>
            )}
          </div>
        )}

        {selectedArticle && (
          <div style={{
            background: "white",
            color: "#333",
            padding: "20px",
            marginTop: "15px",
            borderRadius: "5px"
          }}>
            <h3>{selectedArticle.title}</h3>
            <p>{selectedArticle.description}</p>
            <button onClick={() => setSelectedArticle(null)}>
              Close
            </button>
          </div>
        )}
      </div>

      <div style={{ maxWidth: "850px", margin: "auto" }}>
        <h3>Featured Help Topics</h3>
        {helpArticles.slice(0, 4).map((article, index) => (
          <p key={index}>
            <button
              onClick={() => setSelectedArticle(article)}
              style={{
                color: "white",
                background: "transparent",
                border: "none",
                textDecoration: "underline",
                cursor: "pointer",
                fontSize: "15px"
              }}
            >
              {article.title}
            </button>
          </p>
        ))}
      </div>
    </div>
  );
}

export default SupportPage;
