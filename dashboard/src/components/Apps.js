
import React from "react";
import { Link } from "react-router-dom";

const Apps = () => {
  return (
    <div style={styles.container}>
      <h2>Apps & Tools</h2>
      <p style={styles.subtitle}>
        Useful tools to manage and analyze your investments.
      </p>

      <div style={styles.grid}>
        <Link
          to="/brokerage-calculator"
          style={styles.card}
        >
          <div style={styles.icon}>🧮</div>
          <h3>Brokerage Calculator</h3>
          <p>
            Calculate brokerage, taxes, total charges and
            estimated net profit or loss.
          </p>
          <span style={styles.linkText}>
            Open Calculator →
          </span>
        </Link>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: "30px",
  },
  subtitle: {
    color: "#777",
    marginBottom: "25px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 280px))",
    gap: "20px",
  },
  card: {
    display: "block",
    textDecoration: "none",
    color: "#444",
    background: "#fff",
    padding: "25px",
    borderRadius: "10px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
    border: "1px solid #eee",
  },
  icon: {
    fontSize: "35px",
    marginBottom: "15px",
  },
  linkText: {
    display: "inline-block",
    color: "#387ed1",
    fontWeight: "600",
    marginTop: "12px",
  },
};

export default Apps;

