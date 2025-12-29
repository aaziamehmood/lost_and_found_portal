import { useState } from "react";

function StatCard({ label, value, hint }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        background: "var(--color-card)",
        borderRadius: "var(--radius-md)",
        padding: "20px 22px", // slightly more padding
        minHeight: "140px",   // increased height
        boxShadow: hovered ? "var(--shadow-strong)" : "var(--shadow-soft)",
        transform: hovered ? "translateY(-6px) scale(1.03)" : "none",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        style={{
          fontSize: "0.8rem",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: "var(--color-dark-blue)",
          marginBottom: "6px",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: "1.4rem",
          fontWeight: 700,
          marginBottom: "4px",
          color: "var(--color-dark-blue)",
        }}
      >
        {value}
      </div>
      {hint && (
        <div style={{ fontSize: "0.8rem", color: "var(--color-primary)" }}>
          {hint}
        </div>
      )}
    </div>
  );
}

export default StatCard;
