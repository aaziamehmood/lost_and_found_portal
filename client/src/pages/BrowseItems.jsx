import React, { useState, useEffect } from "react";
import "../styles.css";

export default function BrowseItems() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const fetchItems = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/items", {
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {},
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to load items");
        return;
      }
      setItems(data);
    } catch (err) {
      setError("Network error while loading items");
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const filterBySearch = (list) => {
    const q = search.toLowerCase();
    if (!q) return list;
    return list.filter((i) => {
      return (
        i.title.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q) ||
        (i.category || "").toLowerCase().includes(q)
      );
    });
  };

  // only show admin‑approved items in browse
  const approved = items.filter((i) => i.status === "open");

  const lostItems = filterBySearch(approved.filter((i) => i.type === "lost"));
  const foundItems = filterBySearch(approved.filter((i) => i.type === "found"));

  return (
    <div className="browse-container">
      <h2 className="browse-heading">Browse Items</h2>
      <p className="browse-subtitle">
        Quickly scan lost and found items side by side and contact via WhatsApp.
      </p>

      {error && <p style={{ color: "red", marginBottom: "0.5rem" }}>{error}</p>}

      {/* Global search + refresh */}
      <div
        className="filter-row"
        style={{ display: "flex", gap: "8px", alignItems: "center" }}
      >
        <input
          type="text"
          className="search-bar"
          placeholder="Search by title, category, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          type="button"
          className="btn btn-outline"
          onClick={fetchItems}
          style={{ whiteSpace: "nowrap" }}
        >
          Refresh
        </button>
      </div>

      {/* Two columns: Lost | Found */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "100px",
          marginTop: "16px",
        }}
      >
        {/* Lost column */}
        <div>
          <h3 style={{ marginBottom: "8px" }}>Lost items</h3>
          <div className="items-grid">
            {lostItems.length === 0 && (
              <p style={{ fontSize: "0.9rem", color: "#64748b" }}>
                No lost items match your search.
              </p>
            )}
            {lostItems.map((item) => (
              <div key={item._id} className="item-card">
                <div className="item-img-wrapper">
                  <img
                    src={
                      item.imageUrl
                        ? `http://localhost:5000${item.imageUrl}`
                        : "/placeholder.png"
                    }
                    className="item-img"
                    alt={item.title}
                  />
                </div>

                <div className="item-status-row">
                  <span className="tag tag-lost">{item.type}</span>
                  <span className="tag tag-status">
                    {item.status || "open"}
                  </span>
                </div>

                <h3 className="item-title">{item.title}</h3>
                <p className="item-meta">
                  {item.location} •{" "}
                  {item.date
                    ? new Date(item.date).toLocaleDateString()
                    : "No date"}
                </p>
                <p className="item-meta">
                  WhatsApp:{" "}
                  <a
                    href={
                      item.whatsapp
                        ? `https://wa.me/${item.whatsapp.replace(/\D/g, "")}`
                        : "#"
                    }
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      pointerEvents: item.whatsapp ? "auto" : "none",
                      color: "var(--color-primary)",
                    }}
                  >
                    {item.whatsapp || "Not provided"}
                  </a>
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Found column */}
        <div>
          <h3 style={{ marginBottom: "8px" }}>Found items</h3>
          <div className="items-grid">
            {foundItems.length === 0 && (
              <p style={{ fontSize: "0.9rem", color: "#64748b" }}>
                No found items match your search.
              </p>
            )}
            {foundItems.map((item) => (
              <div key={item._id} className="item-card">
                <div className="item-img-wrapper">
                  <img
                    src={
                      item.imageUrl
                        ? `http://localhost:5000${item.imageUrl}`
                        : "/placeholder.png"
                    }
                    className="item-img"
                    alt={item.title}
                  />
                </div>

                <div className="item-status-row">
                  <span className="tag tag-found">{item.type || "found"}</span>
                  <span className="tag tag-status">
                    {item.status || "open"}
                  </span>
                </div>

                <h3 className="item-title">{item.title}</h3>
                <p className="item-meta">
                  {item.location} •{" "}
                  {item.date
                    ? new Date(item.date).toLocaleDateString()
                    : "No date"}
                </p>
                <p className="item-meta">
                  WhatsApp:{" "}
                  <a
                    href={
                      item.whatsapp
                        ? `https://wa.me/${item.whatsapp.replace(/\D/g, "")}`
                        : "#"
                    }
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      pointerEvents: item.whatsapp ? "auto" : "none",
                      color: "var(--color-primary)",
                    }}
                  >
                    {item.whatsapp || "Not provided"}
                  </a>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
