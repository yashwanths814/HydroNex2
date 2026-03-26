"use client";

import { motion, Variants } from "framer-motion";
import { useState } from "react";

const contactInfo = [
  { icon: "📍", label: "Address", value: "HydroNex HQ, Mysuru, Karnataka, India" },
  { icon: "📧", label: "Email", value: "hello@hydronex.io" },
  { icon: "📞", label: "Phone", value: "+91 8618484948" },
  { icon: "🕐", label: "Support Hours", value: "Mon – Sat, 9 AM – 6 PM IST" },
];

const faqs = [
  { q: "How do I get started with HydroNex?", a: "Sign up on our platform, connect your sensors, and the dashboard auto-configures your farm profile." },
  { q: "Is HydroNex suitable for small farms?", a: "Absolutely. Our modular system scales from a single grow rack to large commercial operations." },
  { q: "Do you offer hardware too?", a: "Yes — we offer a full sensor kit that pairs seamlessly with the HydroNex platform." },
  { q: "Is my farm data secure?", a: "All data is encrypted end-to-end and stored on secure cloud servers. We never share your data." },
];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" },
  }),
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 16px",
  borderRadius: "12px",
  border: "1px solid #E7E9E1",
  fontSize: "16px", // 16px prevents iOS zoom on focus
  color: "#1D1D1D",
  outline: "none",
  background: "#F9FAF6",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

const labelStyle: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 700,
  color: "#5F6257",
  display: "block",
  marginBottom: "6px",
  textTransform: "uppercase",
  letterSpacing: "0.8px",
};

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSend = () => {
    const to = "yashwanthyashu636184@gmail.com"; // sender/recipient
    const subject = encodeURIComponent(
      form.subject || `Message from ${form.name || "HydroNex Contact Form"}`
    );
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
    );
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  };

  const isValid = form.name.trim() && form.email.trim() && form.message.trim();

  return (
    <main style={{ background: "#F5F6F2", color: "#1D1D1D" }}>

      {/* ── HERO ── */}
      <section style={{
        minHeight: "36vh", display: "flex", alignItems: "center",
        justifyContent: "center", textAlign: "center",
        padding: "clamp(48px,8vw,64px) clamp(20px,5vw,48px) 36px",
      }}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <p style={{ fontSize: "13px", color: "#A4B465", fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase", margin: "0 0 12px" }}>
            Get In Touch
          </p>
          <h1 style={{ fontSize: "clamp(32px,6vw,54px)", fontWeight: 800, letterSpacing: "-1.5px", margin: "0 0 16px", lineHeight: 1.08 }}>
            We'd Love to<br />
            <span style={{ color: "#A4B465" }}>Hear From You</span>
          </h1>
          <p style={{ fontSize: "clamp(14px,2vw,16px)", color: "#5F6257", maxWidth: "480px", margin: "0 auto", lineHeight: 1.8 }}>
            Whether you have a question, need a demo, or want to join the HydroNex family —
            reach out and we'll get back to you within 24 hours.
          </p>
        </motion.div>
      </section>

      {/* ── MAIN GRID ── */}
      <section style={{ padding: "0 clamp(16px,5vw,48px) clamp(48px,8vw,64px)" }}>
        <div style={{
          maxWidth: "1280px",
          margin: "0 auto",
          display: "grid",
          // stacks to single column below ~720px
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
          gap: "clamp(24px,4vw,40px)",
          alignItems: "start",
        }}>

          {/* ── LEFT — Info + FAQ ── */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>

            {/* Contact info cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "32px" }}>
              {contactInfo.map((c, i) => (
                <div key={i} style={{
                  background: "#fff", borderRadius: "16px", padding: "16px 18px",
                  border: "1px solid #E7E9E1", display: "flex", alignItems: "flex-start", gap: "14px",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.04)",
                }}>
                  <span style={{ fontSize: "20px", flexShrink: 0, marginTop: "1px" }}>{c.icon}</span>
                  <div>
                    <p style={{ fontSize: "11px", fontWeight: 700, color: "#A4B465", margin: "0 0 3px", textTransform: "uppercase", letterSpacing: "1px" }}>{c.label}</p>
                    <p style={{ fontSize: "14px", color: "#3d4138", margin: 0, fontWeight: 500 }}>{c.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* FAQs */}
            <h3 style={{ fontSize: "20px", fontWeight: 800, margin: "0 0 16px", letterSpacing: "-0.3px" }}>Common Questions</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {faqs.map((f, i) => (
                <motion.div key={i} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                  style={{
                    background: "#fff", borderRadius: "16px", padding: "16px 18px",
                    border: "1px solid #E7E9E1", boxShadow: "0 4px 16px rgba(0,0,0,0.04)",
                  }}>
                  <p style={{ fontSize: "14px", fontWeight: 700, color: "#1D1D1D", margin: "0 0 6px" }}>{f.q}</p>
                  <p style={{ fontSize: "13px", color: "#6B6F63", margin: 0, lineHeight: 1.7 }}>{f.a}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* ── RIGHT — Form ── */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            style={{
              background: "#fff", borderRadius: "24px",
              padding: "clamp(24px,5vw,40px)",
              border: "1px solid #E7E9E1",
              boxShadow: "0 8px 32px rgba(0,0,0,0.07)",
            }}
          >
            <h2 style={{ fontSize: "clamp(20px,4vw,26px)", fontWeight: 800, margin: "0 0 6px", letterSpacing: "-0.3px" }}>
              Send a Message
            </h2>
            <p style={{ fontSize: "14px", color: "#6B6F63", margin: "0 0 24px" }}>
              Fill in the form — we'll open your mail app with everything pre-filled.
            </p>

            {/* Name + Email — side by side on wide, stacked on narrow */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
              gap: "14px",
              marginBottom: "14px",
            }}>
              <div>
                <label style={labelStyle}>Full Name</label>
                <input
                  type="text"
                  placeholder="Yashwanth S"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={labelStyle}>Email Address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Subject */}
            <div style={{ marginBottom: "14px" }}>
              <label style={labelStyle}>Subject</label>
              <input
                type="text"
                placeholder="How can we help?"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                style={inputStyle}
              />
            </div>

            {/* Message */}
            <div style={{ marginBottom: "24px" }}>
              <label style={labelStyle}>Message</label>
              <textarea
                rows={5}
                placeholder="Tell us more about your farm, your needs, or your question..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                style={{ ...inputStyle, resize: "vertical" }}
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSend}
              disabled={!isValid}
              style={{
                width: "100%",
                padding: "15px",
                borderRadius: "999px",
                background: isValid ? "#A4B465" : "#C8CDB8",
                color: "#fff",
                border: "none",
                fontSize: "15px",
                fontWeight: 700,
                cursor: isValid ? "pointer" : "not-allowed",
                boxShadow: isValid ? "0 6px 20px rgba(164,180,101,0.35)" : "none",
                transition: "background 0.2s, box-shadow 0.2s",
              }}
            >
              Send Message →
            </motion.button>

           
          </motion.div>

        </div>
      </section>

    </main>
  );
}