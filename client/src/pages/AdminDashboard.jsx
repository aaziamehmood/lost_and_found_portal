import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const storedUser = localStorage.getItem("user");
  const admin = storedUser ? JSON.parse(storedUser) : null;
  useEffect(() => {
    const fetchItems = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Not authenticated as admin");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("http://localhost:5000/api/items", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || "Failed to load items");
        } else {
          setItems(data);
        }
      } catch (err) {
        setError("Network error while loading items");
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  const approveItem = async (id) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`http://localhost:5000/api/items/${id}/approve`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to approve item");
        return;
      }
      setItems((prev) => prev.map((it) => (it._id === id ? data : it)));
    } catch (err) {
      alert("Network error while approving item");
    }
  };

  const total = items.length;
  const matchedCount = items.filter(
    (i) => i.status === "matched" || i.status === "returned"
  ).length;
  const lostCount = items.filter((i) => i.type === "lost").length;
  const foundCount = items.filter((i) => i.type === "found").length;

  if (loading) {
    return <p style={{ marginTop: "80px" }}>Loading admin data...</p>;
  }

  if (error) {
    return <p style={{ marginTop: "80px", color: "red" }}>{error}</p>;
  }

  return (
    <section style={{ marginTop: "28px", color: "black" }}>
      <h2 style={{ marginBottom: "6px", fontSize: "1.5rem", color: "white" }}>
        {admin ? `Admin dashboard - ${admin.name}` : "Admin dashboard"}
      </h2>
      <p
        style={{
          marginTop: 0,
          marginBottom: "18px",
          fontSize: "0.9rem",
          color: "grey",
        }}
      >
        Review pending reports and approve them so they appear in public browse
        and matching.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
          gap: 16,
          marginBottom: 22,
        }}
      >
        <div className="table-card">
          <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>Total items</div>
          <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>{total}</div>
        </div>
        <div className="table-card">
          <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
            Items marked as matched
          </div>
          <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>
            {matchedCount}
          </div>
        </div>
        <div className="table-card">
          <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
            Lost vs Found ratio
          </div>
          <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>
            {lostCount} : {foundCount}
          </div>
        </div>
      </div>

      <div className="table-card">
        <h3 style={{ marginTop: 0, marginBottom: 8, fontSize: "1rem" }}>
          Recent reports (pending first)
        </h3>
        <table className="table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Title</th>
              <th>User</th>
              <th>Location</th>
              <th>Date</th>
              <th>Status</th>
              <th>Action (UI)</th>
            </tr>
          </thead>
          <tbody>
            {items
              .slice()
              .sort((a, b) =>
                a.status === "pending" && b.status !== "pending" ? -1 : 0
              )
              .map((item) => (
                <tr
                  key={item._id}
                  style={
                    item.status === "pending"
                      ? { background: "#fff7ed" }
                      : undefined
                  }
                >
                  <td style={{ textTransform: "capitalize" }}>{item.type}</td>
                  <td>{item.title}</td>
                  <td>
                    {item.owner && item.owner.name
                      ? item.owner.name
                      : "Unknown"}
                    <br />
                    <span style={{ fontSize: "0.75rem", color: "#6b7280" }}>
                      {item.owner && item.owner.email
                        ? item.owner.email
                        : ""}
                    </span>
                  </td>
                  <td>{item.location}</td>
                  <td>{new Date(item.date).toLocaleDateString()}</td>
                  <td>{item.status}</td>
                  <td>
                    {item.status === "pending" && (
                      <button
                        className="btn btn-primary"
                        style={{
                          padding: "4px 10px",
                          fontSize: "0.75rem",
                          marginRight: 6,
                        }}
                        type="button"
                        onClick={() => approveItem(item._id)}
                      >
                        Approve
                      </button>
                    )}
                    <button
                      className="btn btn-outline"
                      style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                      type="button"
                      onClick={() => navigate(`/items/${item._id}`)}
                    >
                      Review match
                    </button>
                  </td>
                </tr>
              ))}
            {items.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  style={{ textAlign: "center", fontSize: "0.85rem" }}
                >
                  No items reported yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default AdminDashboard;
