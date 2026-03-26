"use client";

import { motion, Variants } from "framer-motion";
import FeatureFlipCard from "../components/FeatureFlipCard";

const features = [
    { title: "Nutrient Monitor", description: "AI-based nutrient monitoring for balanced plant growth.", image: "/nutrient-monitor.png" },
    { title: "Water Flow", description: "Closed-loop recirculation for efficient water reuse.", image: "/recirculation.png" },
    { title: "Temperature", description: "Maintain stable growing temperatures for better crop health.", image: "/temp-control.png" },
    { title: "Water Level", description: "Track tank and reservoir levels in real time.", image: "/water-level.png" },
    { title: "Humidity", description: "Smart humidity control for a stable environment.", image: "/humidity.png" },
    { title: "GPS", description: "Location-aware monitoring for remote farm systems.", image: "/gps.png" },
    { title: "Robot AI", description: "Automation support and intelligent farm assistance.", image: "/robot-ai.png" },
    { title: "Irrigation", description: "Precision irrigation for efficient water delivery.", image: "/irrigation.png" },
];

const highlights = [
    { icon: "⚡", title: "Real-Time Data", desc: "Every sensor updates live — no delays, no guesswork." },
    { icon: "📱", title: "Mobile Ready", desc: "Monitor and control from anywhere, on any device." },
    { icon: "🔒", title: "Secure & Reliable", desc: "Enterprise-grade security with 99% uptime guarantee." },
];

const cardVariants: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: {
            delay: i * 0.09,
            duration: 0.5,
            ease: "easeOut",
        },
    }),
};

export default function FeaturesPage() {
    return (
        <>
            <main style={{ background: "#F5F6F2", color: "#1D1D1D" }}>

                {/* ── HERO ── */}
                <section style={{
                    minHeight: "40vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    padding: "clamp(40px, 8vw, 60px) clamp(16px, 4vw, 48px) clamp(28px, 5vw, 40px)",
                }}>
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        style={{ width: "100%" }}
                    >
                        <p style={{
                            fontSize: "13px",
                            color: "#A4B465",
                            fontWeight: 700,
                            letterSpacing: "2.5px",
                            textTransform: "uppercase",
                            margin: "0 0 12px",
                        }}>
                            What We Offer
                        </p>
                        <h1 style={{
                            fontSize: "clamp(32px, 7vw, 56px)",
                            fontWeight: 800,
                            letterSpacing: "-1.5px",
                            margin: "0 0 16px",
                            lineHeight: 1.1,
                        }}>
                            Powerful Features<br />
                            <span style={{ color: "#A4B465" }}>for Smart Farming</span>
                        </h1>
                        <p style={{
                            fontSize: "clamp(15px, 2vw, 17px)",
                            color: "#5F6257",
                            maxWidth: "560px",
                            margin: "0 auto",
                            lineHeight: 1.8,
                        }}>
                            Eight intelligent modules — each designed to give you total control,
                            visibility, and automation across your entire hydroponic operation.
                        </p>
                    </motion.div>
                </section>

                {/* ── HIGHLIGHTS ── */}
                <section style={{ padding: "0 clamp(16px, 4vw, 48px) clamp(36px, 6vw, 56px)" }}>
                    <div style={{
                        maxWidth: "1280px",
                        margin: "0 auto",
                        display: "grid",
                        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                        gap: "clamp(12px, 2vw, 20px)",
                    }}
                        className="hydronex-highlights-grid"
                    >
                        {highlights.map((h, i) => (
                            <motion.div
                                key={i}
                                custom={i}
                                initial="hidden"
                                animate="visible"
                                variants={cardVariants}
                                style={{
                                    background: "#fff",
                                    borderRadius: "20px",
                                    padding: "clamp(18px, 3vw, 28px) clamp(16px, 2.5vw, 24px)",
                                    border: "1px solid #E7E9E1",
                                    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
                                }}
                            >
                                <div style={{ fontSize: "28px", marginBottom: "12px" }}>{h.icon}</div>
                                <h3 style={{ fontSize: "16px", fontWeight: 700, margin: "0 0 8px" }}>{h.title}</h3>
                                <p style={{ fontSize: "13px", color: "#6B6F63", margin: 0, lineHeight: 1.7 }}>{h.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* ── FEATURE CARDS ── */}
                <section style={{
                    background: "#fff",
                    padding: "clamp(36px, 6vw, 56px) clamp(16px, 4vw, 48px) clamp(48px, 8vw, 72px)",
                }}>
                    <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
                        <div style={{ textAlign: "center", marginBottom: "clamp(28px, 5vw, 48px)" }}>
                            <h2 style={{
                                fontSize: "clamp(26px, 5vw, 36px)",
                                fontWeight: 800,
                                margin: "0 0 10px",
                                letterSpacing: "-0.5px",
                            }}>
                                Core Modules
                            </h2>
                            <p style={{ fontSize: "15px", color: "#6B6F63", margin: 0 }}>
                                Tap any card to explore details
                            </p>
                            <div style={{
                                width: "52px",
                                height: "4px",
                                background: "#A4B465",
                                borderRadius: "99px",
                                margin: "14px auto 0",
                            }} />
                        </div>

                        <div
                            className="hydronex-features-grid"
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                                gap: "clamp(12px, 2vw, 22px)",
                            }}
                        >
                            {features.map((f, i) => (
                                <motion.div
                                    key={i}
                                    custom={i}
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true }}
                                    variants={cardVariants}
                                >
                                    <FeatureFlipCard title={f.title} image={f.image} description={f.description} />
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

            </main>

            {/* ── Responsive Styles ── */}
            <style>{`
                /* Tablet: highlights 1 col, features 2 col */
                @media (max-width: 768px) {
                    .hydronex-highlights-grid {
                        grid-template-columns: 1fr !important;
                    }
                    .hydronex-features-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                    }
                }

                /* Mobile: features single col */
                @media (max-width: 480px) {
                    .hydronex-features-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </>
    );
}