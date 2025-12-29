import { useState } from "react";
import { useNavigate } from "react-router-dom";

function ReportLost() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    category: "wallet",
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

    // basic phone format check
    if (!form.whatsapp.startsWith("+92")) {
      setError("Please enter your number like +923001234567 (with +92).");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError("You must be logged in to report a lost item.");
      return;
    }

    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("category", form.category);
      fd.append("location", form.location);
      fd.append("date", form.date);
      fd.append("description", form.description);
      fd.append("whatsapp", form.whatsapp.trim());
      if (form.image) {
        fd.append("image", form.image);
      }

      const res = await fetch("http://localhost:5000/api/items/lost", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to submit report");
        return;
      }

      setSuccess("Lost item reported successfully.");
      setTimeout(() => navigate("/Dashboard"), 800);
    } catch (err) {
      setError("Network error, please try again.");
    }
  };

  return (
    <section style={{ marginTop: "32px" }}>
      <div className="form-card">
        <h2 className="form-title">Report a lost item</h2>
        <p className="form-subtitle">
          Provide as many details as you can. This will help our matching system
          and the admin team.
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
              placeholder="Black leather wallet"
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
            <label className="form-label">Where did you lose it?</label>
            <input
              className="form-input"
              name="location"
              placeholder="Library 2nd floor, near windows"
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
              placeholder="Color, brand, any stickers or marks, things inside, etc."
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label className="form-label">
              Phone / WhatsApp number (with +92)
            </label>
            <input
              className="form-input"
              name="whatsapp"
              placeholder="+923001234567"
              value={form.whatsapp}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Upload item photo</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
            />
            <p
              style={{
                fontSize: "0.8rem",
                marginTop: "4px",
                color: "var( --color-text-black)",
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
              Admin will review your report.
            </span>
          </div>
        </form>
      </div>
    </section>
  );
}

export default ReportLost;
