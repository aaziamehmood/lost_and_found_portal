import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import StatCard from "../components/common/StatCard";
import ItemCard from "../components/common/ItemCard";

function Dashboard() {
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/Login");
      return;
    }

    const fetchItems = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/items/my", {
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
  }, [navigate]);

  const myLost = items.filter((i) => i.type === "lost");
  const myFound = items.filter((i) => i.type === "found");

  return (
    <section style={{ marginTop: "24px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "18px",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <div>
          <h2 style={{ marginTop: "15px", marginBottom: "5px", fontSize: "1.6rem" }}>
            {user ? `Welcome, ${user.name}` : "Your dashboard"}
          </h2>
          <p
            style={{
              margin: 0,
              marginBottom: "6px",
              fontSize: "0.9rem",
              color: "var(--color-text)",
            }}
          >
            Overview of items you have reported and their current status.
          </p>
          <p
            style={{
              margin: 0,
              fontSize: "0.8rem",
              color: "#64748b",
            }}
          >
            New reports start as <strong>pending</strong> until an admin approves them.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <Link to="/report-lost" className="btn btn-primary">
            + Report Lost Item
          </Link>
          <Link to="/report-found" className="btn btn-outline">
            + Report Found Item
          </Link>
        </div>
      </div>

      {loading && <p>Loading your items...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && (
        <>
          <div className="grid grid-3">
            <StatCard
              label="Items you reported"
              value={items.length}
              hint="Lost and found combined."
            />
            <StatCard label="Lost items" value={myLost.length} />
            <StatCard label="Found items" value={myFound.length} />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
              gap: "100px",
              marginTop: "28px",
            }}
          >
            <div>
              <h3 style={{ fontSize: "1.7rem", marginBottom: "6px" }}>
                Your lost items
              </h3>
              <p
                style={{
                  marginTop: 0,
                  marginBottom: "8px",
                  fontSize: "0.8rem",
                  color: "#64748b",
                }}
              >
                Pending items are waiting for admin approval and will not appear in
                public browse until approved.
              </p>
              <div
                className="grid"
                style={{ gridTemplateColumns: "1fr 1fr", gap: 16 }}
              >
                {myLost.length === 0 && <p>No lost items reported yet.</p>}
                {myLost.map((item) => (
                  <ItemCard key={item._id} item={item} />
                ))}
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: "1.7rem", marginBottom: "6px" }}>
                Items you found
              </h3>
              <p
                style={{
                  marginTop: 0,
                  marginBottom: "8px",
                  fontSize: "0.8rem",
                  color: "#64748b",
                }}
              >
                Pending items are visible only to you and admins until approved.
              </p>
              <div
                className="grid"
                style={{ gridTemplateColumns: "1fr 1fr", gap: 16 }}
              >
                {myFound.length === 0 && <p>No found items reported yet.</p>}
                {myFound.map((item) => (
                  <ItemCard key={item._id} item={item} />
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default Dashboard;
