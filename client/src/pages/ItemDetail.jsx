import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchItem = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/items/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || "Failed to load item");
        } else {
          setItem(data);
        }
      } catch (err) {
        setError("Network error while loading item");
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id, navigate]);

  const handleStatusUpdate = async (newStatus) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:5000/api/items/${item._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to update status");
        return;
      }
      setItem(data);
    } catch (err) {
      alert("Network error while updating status");
    }
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this item? This cannot be undone."
    );
    if (!confirmDelete) return;

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/api/items/${item._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Failed to delete item");
        return;
      }
      // after delete, send admin back to admin dashboard
      navigate("/admin");
    } catch (err) {
      alert("Network error while deleting item");
    }
  };

  if (loading) return <p style={{ marginTop: "80px" }}>Loading item...</p>;
  if (error) return <p style={{ marginTop: "80px", color: "red" }}>{error}</p>;
  if (!item) return null;

  const currentUserId = item.currentUserId;
  const isOwner = currentUserId && item.owner === currentUserId;
  const isAdmin = item.isAdmin;

  const canMarkReturnedUser =
    item.type === "lost" && item.status !== "returned" && isOwner;

  return (
    <section style={{ marginTop: "80px", color: "black" }}>
      <div className="form-card">
        <h2 className="form-title">{item.title}</h2>
        <p className="form-subtitle">
          {item.type === "lost" ? "Lost item report" : "Found item report"}
        </p>

        <p>
          <strong>Status:</strong> {item.status}
        </p>

        {/* 2-column layout */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1.5fr)",
            gap: "24px",
            marginTop: "16px",
          }}
        >
          {/* Left: description */}
          <div>
            <p>
              <strong>Category:</strong> {item.category}
            </p>
            <p>
              <strong>Location:</strong> {item.location}
            </p>
            <p>
              <strong>Date:</strong> {new Date(item.date).toLocaleDateString()}
            </p>
            <p>
              <strong>Description:</strong>{" "}
              {item.description || "No description provided."}
            </p>
            <p>
              <strong>WhatsApp contact:</strong>{" "}
              {item.whatsapp ? (
                <a
                  href={`https://wa.me/${item.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "var(--color-primary)" }}
                >
                  {item.whatsapp}
                </a>
              ) : (
                "Not provided"
              )}
            </p>
          </div>

          {/* Right: image */}
          <div
            style={{
              borderRadius: "12px",
              background:
                "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(15,23,42,0.1))",
              minHeight: 200,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {item.imageUrl ? (
              <img
                src={`http://localhost:5000${item.imageUrl}`}
                alt={item.title}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: "12px",
                }}
              />
            ) : (
              <span style={{ fontSize: "0.9rem", fontWeight: 500 }}>
                No image uploaded
              </span>
            )}
          </div>
        </div>

        {/* User actions */}
        <div style={{ marginTop: "16px", display: "flex", gap: "8px" }}>
          <Link to="/dashboard" className="btn btn-outline">
            Back to dashboard
          </Link>

          {canMarkReturnedUser && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleStatusUpdate("returned")}
            >
              Mark as returned
            </button>
          )}
        </div>

        {/* Admin actions */}
        {isAdmin && (
          <div
            style={{
              marginTop: "12px",
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: "0.85rem", color: "#6b7280" }}>
              Admin actions:
            </span>

            {/* Only show when already returned */}
            {item.status === "returned" && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleStatusUpdate("matched")}
              >
                Mark as matched
              </button>
            )}

            {/* Allow admin to mark returned if not yet returned
            {item.status !== "returned" && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleStatusUpdate("returned")}
              >
                Mark as returned
              </button>
            )} */}

            <button
              type="button"
              className="btn btn-outline"
              style={{ borderColor: "#dc2626", color: "#dc2626" }}
              onClick={handleDelete}
            >
              Delete item
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default ItemDetail;
