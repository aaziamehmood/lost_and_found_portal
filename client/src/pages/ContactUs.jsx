
import React, { useState } from "react";

function ContactUs() {
 const [formData, setFormData] = useState({
  name: "",
  email: "",
  message: "",
 });

 const handleChange = (e) => {
  setFormData({ ...formData, [e.target.name]: e.target.value });
 };

 const handleSubmit = (e) => {
  e.preventDefault();
  alert("Message sent! (Demo Only)");
  setFormData({ name: "", email: "", message: "" });
 };

 return (
  <div className="contact-hero">
    
   {/* TOP LIGHT BEAM */}
   <div className="light-beam"></div>

   {/* BLOBS */}
   <div className="blob blob-left"></div>
   <div className="blob blob-right"></div>

   {/* RINGS */}
   <div className="ring ring-1"></div>
   <div className="ring ring-2"></div>

   {/* PARTICLES */}
   <div className="particle" style={{ top: "38%", left: "18%" }}></div>
   <div className="particle" style={{ top: "28%", left: "60%" }}></div>
   <div className="particle" style={{ top: "65%", left: "78%" }}></div>
   <div className="particle" style={{ top: "55%", left: "30%" }}></div>

   {/* FORM CARD */}
   <div className="contact-box">
    <h1>Contact Us</h1>
    <p>Have a question or suggestion? We're here to help!</p>

    <form onSubmit={handleSubmit}>
     <input
      name="name"
      placeholder="Your Name"
      value={formData.name}
      onChange={handleChange}
      required
     />

     <input
      type="email"
      name="email"
      placeholder="Your Email"
      value={formData.email}
      onChange={handleChange}
      required
     />

     <textarea
      name="message"
      placeholder="Your Message"
      rows="4"
      value={formData.message}
      onChange={handleChange}
      required
     />

     <button type="submit">Send Message</button>
    </form>
    </div>
  </div>
 );
}

export default ContactUs;