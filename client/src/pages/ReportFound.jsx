import { useState } from "react";
import { useNavigate } from "react-router-dom";

function ReportFound() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    category: "Wallet",
    location: "",
    date: "",
    description: "",
    whatsapp: "",
    image: null,
  });
  const [fileName, setFileName] = useState("No file chosen");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      const file = files && files[0] ? files[0] : null;
      setForm((prev) => ({ ...prev, image: file }));
      setFileName(file ? file.name : "No file chosen");
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const token = localStorage.getItem("token");
    if (!token) {
      setError("You must be logged in to report a found item.");
      return;
    }

    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("category", form.category);
      fd.append("location", form.location);
      fd.append("date", form.date);
      fd.append("description", form.description);
      fd.append("whatsapp", form.whatsapp);
      if (form.image) {
        fd.append("image", form.image); // field name must match backend
      }

      const res = await fetch("http://localhost:5000/api/items/found", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          // let browser set Content-Type for multipart
        },
        body: fd,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to submit found item");
        return;
      }

      setSuccess("Found item reported successfully.");
      setTimeout(() => navigate("/Dashboard"), 800);
    } catch (err) {
      setError("Network error, please try again.");
    }
  };

  return (
    <section style={{ marginTop: "32px" }}>
      <div className="form-card">
        <h2 className="form-title">Report a found item</h2>
        <p className="form-subtitle">
          Items should be handed over to the Lost &amp; Found office according
          to your university rules. This portal helps us find the owner.
        </p>

        {error && (
          <p style={{ color: "red", marginBottom: "0.5rem" }}>{error}</p>
        )}
        {success && (
          <p style={{ color: "green", marginBottom: "0.5rem" }}>{success}</p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label">Item title</label>
            <input
              className="form-input"
              name="title"
              placeholder="Blue backpack with stickers"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="bag">Wallet</option>
              <option value="electronics">Electronics</option>
              <option value="usb">USB</option>
              <option value="bag">Accessories</option>
              <option value="wallet">Bag/Backpack</option>
              <option value="notebook">Notebook</option>
              <option value="id card/documents">ID Card / Documents</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Where did you find it?</label>
            <input
              className="form-input"
              name="location"
              placeholder="Outside CS Lab 3"
              value={form.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Date</label>
            <input
              className="form-input"
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              name="description"
              placeholder="Any marks, items inside, etc."
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label className="form-label">WhatsApp number</label>
            <input
              className="form-input"
              name="whatsapp"
              placeholder="+92 3xx xxxxxxx"
              value={form.whatsapp}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Upload item photo</label>
            <input
              className="form-input"
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
            />
            <p
              style={{
                fontSize: "0.8rem",
                marginTop: "4px",
                color: "var(--color-text-muted)",
              }}
            >
              {fileName}
            </p>
          </div>

          <div className="form-footer">
            <button type="submit" className="btn btn-primary">
              Submit report
            </button>
            <span
              style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}
            >
              We will store the item details and try to match with lost reports.
            </span>
          </div>
        </form>
      </div>
    </section>
  );
}

export default ReportFound;
