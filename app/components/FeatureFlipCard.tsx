"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  title: string;
  image: string;
  description: string;
};

const extraContent: Record<string, { stats: { label: string; value: string }[]; tag: string; detail: string }> = {
  "Nutrient Monitor": {
    tag: "AI Powered",
    detail: "Tracks N, P, K, Ca, Mg and more in real time with automated dosing recommendations.",
    stats: [{ label: "Accuracy", value: "98%" }, { label: "Elements", value: "12+" }],
  },
  "Water Flow": {
    tag: "Eco Efficient",
    detail: "Closed-loop recirculation reduces water waste and maintains optimal flow rates throughout.",
    stats: [{ label: "Water Saved", value: "40%" }, { label: "Mode", value: "Closed Loop" }],
  },
  "Temperature": {
    tag: "Auto Control",
    detail: "Keeps root zone and air temperature within optimal ranges using smart HVAC integration.",
    stats: [{ label: "Range", value: "10–40°C" }, { label: "Response", value: "< 2 min" }],
  },
  "Water Level": {
    tag: "Real Time",
    detail: "Ultrasonic sensors detect tank levels instantly and trigger refill alerts automatically.",
    stats: [{ label: "Precision", value: "±1 mm" }, { label: "Alert", value: "Instant" }],
  },
  "Humidity": {
    tag: "Smart Sensor",
    detail: "Maintains ideal humidity for each crop stage, preventing mold and stress conditions.",
    stats: [{ label: "Range", value: "20–95% RH" }, { label: "Sample Rate", value: "5 sec" }],
  },
  "GPS": {
    tag: "Remote Ready",
    detail: "Pinpoints farm location for remote diagnostics, asset tracking and geo-fenced alerts.",
    stats: [{ label: "Accuracy", value: "±1.5 m" }, { label: "Coverage", value: "Global" }],
  },
  "Robot AI": {
    tag: "Autonomous",
    detail: "AI-driven robots handle seeding, harvesting and inspection — reducing labor by up to 60%.",
    stats: [{ label: "Tasks", value: "20+ Auto" }, { label: "Uptime", value: "24 / 7" }],
  },
  "Irrigation": {
    tag: "Precision",
    detail: "Delivers exact water volumes per zone based on crop age, weather and soil moisture data.",
    stats: [{ label: "Efficiency", value: "95%" }, { label: "Zones", value: "Up to 16" }],
  },
};

export default function FeatureFlipCard({ title, image, description }: Props) {
  const [flipped, setFlipped] = useState(false);
  const extra = extraContent[title] ?? { tag: "Smart", detail: description, stats: [] };

  return (
    <>
      {/* Inline style block — ensures perspective + min-height work without a separate CSS file */}
      <style>{`
        .flip-card-wrapper {
          width: 100%;
          /* Fluid height: 360px on mobile → 420px on desktop */
          min-height: clamp(360px, 45vw, 420px);
          cursor: pointer;
          perspective: 1400px;
          /* Touch devices: prevent long-press text selection on tap */
          -webkit-tap-highlight-color: transparent;
          user-select: none;
        }
        .flip-card-inner {
          position: relative;
          height: 100%;
          min-height: inherit;
          width: 100%;
          transform-style: preserve-3d;
          transition: transform 0.75s cubic-bezier(0.4, 0.2, 0.2, 1);
        }
        .flip-card-inner.flipped {
          transform: rotateY(180deg);
        }
        .flip-face {
          position: absolute;
          inset: 0;
          border-radius: 24px;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          /* Allow face content to grow taller than the wrapper on very small screens */
          min-height: inherit;
        }
        /* Prevent hover-flip on touch devices (only applies on pointer:fine = mouse) */
        @media (pointer: fine) {
          .flip-card-wrapper:hover .flip-hint {
            opacity: 1;
          }
        }
      `}</style>

      <div
        className="flip-card-wrapper"
        onClick={() => setFlipped((prev) => !prev)}
        // Keyboard accessible
        role="button"
        tabIndex={0}
        aria-label={`${title} — tap to ${flipped ? "flip back" : "view details"}`}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setFlipped((prev) => !prev); }}
      >
        <div className={`flip-card-inner${flipped ? " flipped" : ""}`}>

          {/* ── FRONT ── */}
          <div
            className="flip-face"
            style={{
              border: "1px solid #E7E9E1",
              background: "#FCFCFA",
              padding: "clamp(14px, 3vw, 18px)",
              boxShadow: "0 8px 28px rgba(0,0,0,0.07)",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {/* Tag */}
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <span style={{
                background: "#EEF2DE", color: "#5a6e1f",
                fontSize: "11px", fontWeight: 600,
                padding: "4px 12px", borderRadius: "999px",
              }}>
                {extra.tag}
              </span>
            </div>

            {/* Image container — flex: 1 fills remaining vertical space */}
            <div style={{
              flex: 1,
              borderRadius: "18px",
              background: "#F1F2EE",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "clamp(10px, 2vw, 14px)",
              overflow: "hidden",
              minHeight: "120px", // ensures image area never collapses to 0
            }}>
              <Image
                src={image}
                alt={title}
                width={220}
                height={220}
                style={{
                  maxHeight: "clamp(120px, 22vw, 180px)",
                  width: "auto",
                  objectFit: "contain",
                }}
              />
            </div>

            {/* Title + hint */}
            <div>
              <h3 style={{ fontSize: "clamp(15px, 2.5vw, 17px)", fontWeight: 700, color: "#1D1D1D", margin: "0 0 5px" }}>
                {title}
              </h3>
              {extra.stats[0] && (
                <p style={{ fontSize: "12px", color: "#A4B465", fontWeight: 600, margin: "0 0 4px" }}>
                  {extra.stats[0].value} {extra.stats[0].label}
                </p>
              )}
              <p className="flip-hint" style={{ fontSize: "12px", color: "#9a9d94", margin: 0, opacity: 0.8 }}>
                Tap to view details →
              </p>
            </div>
          </div>

          {/* ── BACK ── */}
          <div
            className="flip-face"
            style={{
              background: "linear-gradient(145deg, #b8c96e, #7d9135)",
              padding: "clamp(16px, 3.5vw, 22px)",
              boxShadow: "0 8px 28px rgba(0,0,0,0.14)",
              transform: "rotateY(180deg)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            {/* Header */}
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px", gap: "8px" }}>
                <h3 style={{ fontSize: "clamp(16px, 3vw, 21px)", fontWeight: 700, color: "#fff", margin: 0, lineHeight: 1.2 }}>
                  {title}
                </h3>
                <span style={{
                  background: "rgba(255,255,255,0.22)", color: "#fff",
                  fontSize: "11px", fontWeight: 600,
                  padding: "4px 10px", borderRadius: "999px",
                  whiteSpace: "nowrap", flexShrink: 0,
                }}>
                  {extra.tag}
                </span>
              </div>

              <div style={{ height: "1px", background: "rgba(255,255,255,0.25)", marginBottom: "10px" }} />

              <p style={{ fontSize: "clamp(12px, 1.8vw, 13px)", color: "rgba(255,255,255,0.9)", lineHeight: 1.7, margin: "0 0 6px" }}>
                {description}
              </p>
              <p style={{ fontSize: "clamp(11px, 1.6vw, 12px)", color: "rgba(255,255,255,0.72)", lineHeight: 1.65, margin: "0 0 14px" }}>
                {extra.detail}
              </p>

              {/* Stats grid */}
              {extra.stats.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  {extra.stats.map((s, i) => (
                    <div key={i} style={{
                      background: "rgba(255,255,255,0.18)",
                      borderRadius: "12px",
                      padding: "clamp(8px, 2vw, 10px) clamp(10px, 2.5vw, 14px)",
                    }}>
                      <p style={{ fontSize: "clamp(16px, 3.5vw, 20px)", fontWeight: 800, color: "#fff", margin: "0 0 2px" }}>
                        {s.value}
                      </p>
                      <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.75)", margin: 0 }}>
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)", margin: 0, textAlign: "right" }}>
              Tap to flip back ↩
            </p>
          </div>

        </div>
      </div>
    </>
  );
}