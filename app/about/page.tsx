"use client";

import { motion, Variants } from "framer-motion";

// ─── Data ────────────────────────────────────────────────────────────────────

const values = [
  { icon: "🌱", title: "Sustainability", desc: "Every feature is built with environmental impact in mind — less water, less waste, more yield." },
  { icon: "🔬", title: "Innovation", desc: "We push the boundaries of what's possible in agri-tech with cutting-edge AI and IoT." },
  { icon: "🤝", title: "Community", desc: "We believe in empowering every farmer — small or large — with world-class tools." },
  { icon: "📊", title: "Data-Driven", desc: "Our decisions, and yours, are backed by real sensor data and machine learning insights." },
];

const growthSteps = [
  {
    step: "01",
    title: "Seed Germination",
    desc: "Seeds are placed in germination trays filled with grow media — a sterile, pH-neutral medium that supports early root development without soil. We monitor moisture and humidity closely at this stage.",
    icon: "🌰",
  },
  {
    step: "02",
    title: "Seedling Transfer",
    desc: "Once seedlings reach 3–5 cm, they are carefully transferred into the hydroponic system. Each plant is seated in an individual net pot packed with clay balls (LECA) that anchor roots and allow nutrient-rich water to flow freely.",
    icon: "🪴",
  },
  {
    step: "03",
    title: "Nutrient Delivery",
    desc: "A precision-blended solution of 5 essential nutrients is dissolved in the water reservoir. A circulation pump continuously delivers this solution to every net pot, ensuring every plant receives uniform nutrition 24/7.",
    icon: "💧",
  },
  {
    step: "04",
    title: "Light & Growth",
    desc: "In the absence of sunlight, full-spectrum LED grow lights replicate the optimal photosynthetic wavelengths. Light cycles are programmed per crop type to maximise yield and energy efficiency.",
    icon: "💡",
  },
];

const sensors = [
  { label: "pH", min: "5.5", max: "6.5", unit: "", desc: "Controls nutrient availability; outside this band plants starve even with abundant nutrients." },
  { label: "TDS", min: "500", max: "900", unit: "ppm", desc: "Total Dissolved Solids — measures nutrient concentration in the water reservoir." },
  { label: "Turbidity", min: "0", max: "100", unit: "NTU", desc: "Water clarity indicator; high turbidity signals algae growth or contamination." },
  { label: "Temperature", min: "18", max: "24", unit: "°C", desc: "Root-zone temperature directly impacts nutrient uptake and dissolved oxygen levels." },
];

const techStack = [
  { layer: "IoT Sensors", detail: "ESP32-based nodes push sensor readings every ~60 seconds", icon: "📡" },
  { layer: "Realtime Database", detail: "Firebase Realtime DB stores every reading with timestamps", icon: "🔥" },
  { layer: "ML Model", detail: "RandomForestClassifier hosted on Hugging Face — predicts Healthy / Unhealthy", icon: "🤖" },
  { layer: "Backend", detail: "Node.js middleware bridges Firebase → ML model → Dashboard", icon: "⚙️" },
  { layer: "Frontend", detail: "Next.js + React + TypeScript dashboard with live status updates", icon: "🖥️" },
  { layer: "Hosting", detail: "Frontend & backend deployed on Vercel for zero-downtime CI/CD", icon: "☁️" },
];

// ─── Animation ────────────────────────────────────────────────────────────────

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.55, ease: "easeOut" },
  }),
};

// ─── Shared styles ────────────────────────────────────────────────────────────

const sectionHeading = (center = true): React.CSSProperties => ({
  fontSize: "clamp(26px, 4vw, 36px)",
  fontWeight: 800,
  margin: "0 0 8px",
  letterSpacing: "-0.5px",
  textAlign: center ? "center" : "left",
});

const accentBar: React.CSSProperties = {
  width: "52px", height: "4px", background: "#A4B465",
  borderRadius: "99px", margin: "14px auto 0",
};

const card: React.CSSProperties = {
  borderRadius: "20px", padding: "28px 24px",
  border: "1px solid #E7E9E1", background: "#FCFCFA",
  boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function AboutPage() {
  return (
    <main style={{ background: "#F5F6F2", color: "#1D1D1D", fontFamily: "inherit" }}>

      {/* ── HERO ── */}
      <section style={{
        minHeight: "50vh", display: "flex", alignItems: "center",
        justifyContent: "center", textAlign: "center",
        padding: "clamp(48px,8vw,72px) clamp(20px,5vw,48px) 56px",
      }}>
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <p style={{ fontSize: "13px", color: "#A4B465", fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase", margin: "0 0 12px" }}>
            Our Story
          </p>
          <h1 style={{ fontSize: "clamp(36px,6vw,58px)", fontWeight: 800, letterSpacing: "-1.5px", margin: "0 0 20px", lineHeight: 1.08 }}>
            Growing the Future<br />
            <span style={{ color: "#A4B465" }}>of Smart Farming</span>
          </h1>
          <p style={{ fontSize: "clamp(14px,2vw,17px)", color: "#5F6257", maxWidth: "600px", margin: "0 auto", lineHeight: 1.85 }}>
            HydroNex was born from a simple belief — every farmer deserves intelligent tools.
            We combine AI, IoT, and deep agronomic knowledge to make hydroponics
            smarter, simpler, and more sustainable.
          </p>
        </motion.div>
      </section>

      {/* ── VALUES ── */}
      <section style={{ background: "#fff", padding: "clamp(40px,6vw,60px) clamp(20px,5vw,48px)" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "44px" }}>
            <h2 style={sectionHeading()}>Our Values</h2>
            <div style={accentBar} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
            {values.map((v, i) => (
              <motion.div key={i} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} style={card}>
                <div style={{ fontSize: "32px", marginBottom: "14px" }}>{v.icon}</div>
                <h3 style={{ fontSize: "17px", fontWeight: 700, margin: "0 0 10px" }}>{v.title}</h3>
                <p style={{ fontSize: "13px", color: "#6B6F63", margin: 0, lineHeight: 1.75 }}>{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding: "clamp(40px,6vw,60px) clamp(20px,5vw,48px)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "44px" }}>
            <h2 style={sectionHeading()}>How HydroNex Works</h2>
            <p style={{ fontSize: "15px", color: "#6B6F63", margin: "10px auto 0", maxWidth: "560px" }}>
              A soil-free growing system powered by water, light, and precision nutrients — guided end-to-end by AI.
            </p>
            <div style={accentBar} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "20px" }}>
            {growthSteps.map((s, i) => (
              <motion.div key={i} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                style={{ ...card, position: "relative", overflow: "hidden" }}>
                {/* Big step number watermark */}
                <div style={{
                  position: "absolute", top: "-8px", right: "12px",
                  fontSize: "64px", fontWeight: 900, color: "#A4B46512",
                  lineHeight: 1, userSelect: "none",
                }}>{s.step}</div>
                <div style={{ fontSize: "28px", marginBottom: "12px" }}>{s.icon}</div>
                <span style={{ fontSize: "11px", fontWeight: 700, color: "#A4B465", letterSpacing: "1.5px", textTransform: "uppercase" }}>
                  Step {s.step}
                </span>
                <h3 style={{ fontSize: "16px", fontWeight: 700, margin: "6px 0 10px" }}>{s.title}</h3>
                <p style={{ fontSize: "13px", color: "#6B6F63", margin: 0, lineHeight: 1.75 }}>{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SENSOR PARAMETERS ── */}
      <section style={{ background: "#fff", padding: "clamp(40px,6vw,60px) clamp(20px,5vw,48px)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "44px" }}>
            <h2 style={sectionHeading()}>Sensor Parameters & Ideal Ranges</h2>
            <p style={{ fontSize: "15px", color: "#6B6F63", margin: "10px auto 0", maxWidth: "520px" }}>
              IoT sensors push readings every ~60 seconds to Firebase. The ML model evaluates each parameter against these ideal thresholds.
            </p>
            <div style={accentBar} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "20px" }}>
            {sensors.map((s, i) => (
              <motion.div key={i} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                style={{ ...card, display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "18px", fontWeight: 800, color: "#1D1D1D" }}>{s.label}</span>
                  <span style={{
                    fontSize: "12px", fontWeight: 700, background: "#EEF4D8",
                    color: "#5C7A2A", borderRadius: "99px", padding: "3px 10px",
                  }}>
                    {s.min} – {s.max}{s.unit && " " + s.unit}
                  </span>
                </div>

                {/* Range bar */}
                <div style={{ position: "relative", height: "6px", background: "#E7E9E1", borderRadius: "99px", overflow: "hidden" }}>
                  <div style={{ position: "absolute", left: "20%", right: "15%", top: 0, bottom: 0, background: "#A4B465", borderRadius: "99px" }} />
                </div>

                <p style={{ fontSize: "13px", color: "#6B6F63", margin: 0, lineHeight: 1.7 }}>{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ML MODEL ── */}
      <section style={{ padding: "clamp(40px,6vw,60px) clamp(20px,5vw,48px)" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "44px" }}>
            <h2 style={sectionHeading()}>AI Plant Health Prediction</h2>
            <div style={accentBar} />
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
            style={{ ...card, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "32px", padding: "36px 32px" }}>

            {/* Left: model details */}
            <div>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "#A4B465", letterSpacing: "1.5px", textTransform: "uppercase" }}>
                Methodology
              </span>
              <h3 style={{ fontSize: "20px", fontWeight: 800, margin: "8px 0 14px" }}>RandomForestClassifier</h3>
              <p style={{ fontSize: "14px", color: "#5F6257", lineHeight: 1.8, margin: "0 0 16px" }}>
                Trained on a synthesized dataset of <strong>1,000 samples</strong>, the model classifies nutrient water readings as <strong>Healthy</strong> or <strong>Unhealthy</strong> using the four sensor inputs (pH, TDS, Turbidity, Temperature).
              </p>
              <p style={{ fontSize: "14px", color: "#5F6257", lineHeight: 1.8, margin: 0 }}>
                Whenever the IoT system pushes new data to Firebase (~every 60 s), the model fetches the latest values, runs inference, and writes the prediction back — which the dashboard reflects in real time.
              </p>
            </div>

            {/* Right: accuracy callout */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{
                borderRadius: "16px", background: "linear-gradient(135deg,#A4B465,#7A9E3B)",
                padding: "28px 24px", textAlign: "center", color: "#fff",
              }}>
                <div style={{ fontSize: "56px", fontWeight: 900, lineHeight: 1 }}>95%</div>
                <div style={{ fontSize: "13px", fontWeight: 600, opacity: 0.9, marginTop: "6px" }}>Model Accuracy</div>
                <div style={{ fontSize: "11px", opacity: 0.75, marginTop: "4px" }}>Min 90% guaranteed across dataset variants</div>
              </div>
              <div style={{
                borderRadius: "16px", background: "#F0F5E6", border: "1px solid #D4E5A0",
                padding: "16px 20px",
              }}>
                <p style={{ fontSize: "13px", color: "#4A6020", margin: 0, lineHeight: 1.7 }}>
                  🤗 Model is hosted on <strong>Hugging Face</strong> and invoked via API on every new Firebase event — keeping prediction latency under 2 seconds.
                </p>
              </div>
            </div>

          </motion.div>
        </div>
      </section>

      {/* ── TECH STACK ── */}
      <section style={{ background: "#fff", padding: "clamp(40px,6vw,60px) clamp(20px,5vw,48px) clamp(56px,8vw,80px)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "44px" }}>
            <h2 style={sectionHeading()}>Technology Stack</h2>
            <p style={{ fontSize: "15px", color: "#6B6F63", margin: "10px auto 0", maxWidth: "520px" }}>
              A modern, cloud-native stack connecting physical sensors to an intelligent web dashboard.
            </p>
            <div style={accentBar} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
            {techStack.map((t, i) => (
              <motion.div key={i} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                style={{ ...card, display: "flex", alignItems: "flex-start", gap: "16px", padding: "20px 22px" }}>
                <div style={{
                  width: 44, height: 44, borderRadius: "12px",
                  background: "#EEF4D8", display: "flex", alignItems: "center",
                  justifyContent: "center", fontSize: "20px", flexShrink: 0,
                }}>
                  {t.icon}
                </div>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 700, marginBottom: "4px" }}>{t.layer}</div>
                  <div style={{ fontSize: "13px", color: "#6B6F63", lineHeight: 1.65 }}>{t.detail}</div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Architecture flow pill row */}
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 0.6 }}
            style={{
              marginTop: "36px", display: "flex", flexWrap: "wrap",
              alignItems: "center", justifyContent: "center", gap: "6px",
            }}>
            {["IoT Sensors", "→", "Firebase DB", "→", "ML Model (HF)", "→", "Node.js", "→", "Next.js Dashboard"].map((item, i) => (
              item === "→" ? (
                <span key={i} style={{ color: "#A4B465", fontWeight: 700, fontSize: "18px" }}>→</span>
              ) : (
                <span key={i} style={{
                  background: "#EEF4D8", color: "#4A6020",
                  borderRadius: "99px", padding: "6px 14px",
                  fontSize: "12px", fontWeight: 700,
                }}>
                  {item}
                </span>
              )
            ))}
          </motion.div>
        </div>
      </section>

    </main>
  );
}