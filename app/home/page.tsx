"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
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

const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
        opacity: 1, y: 0,
        transition: { delay: i * 0.08, duration: 0.5 },
    }),
};

export default function HomePage() {
    const router = useRouter();

    const scrollToFeatures = () => {
        document.getElementById("features-section")?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <>
            <main style={{ background: "#F5F6F2", color: "#1D1D1D" }}>

                {/* ── PAGE 1 — Hero ── */}
                <section style={{
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    padding: "clamp(40px, 8vw, 80px) clamp(16px, 4vw, 48px)",
                }}>
                    <div style={{
                        maxWidth: "1200px",
                        margin: "0 auto",
                        width: "100%",
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "clamp(32px, 5vw, 60px)",
                        alignItems: "center",
                    }}
                        className="hydronex-hero-grid"
                    >
                        {/* LEFT — Text */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "28px" }}>
                                <Image
                                    src="/logo.png"
                                    alt="HydroNex Logo"
                                    width={64}
                                    height={64}
                                    style={{ borderRadius: "50%", flexShrink: 0 }}
                                />
                                <div>
                                    <h1 style={{ fontSize: "clamp(22px, 4vw, 30px)", fontWeight: 700, margin: 0 }}>HydroNex</h1>
                                    <p style={{ fontSize: "13px", color: "#6B6F63", margin: 0 }}>Smart Hydroponics Monitoring System</p>
                                </div>
                            </div>

                            <h2 style={{
                                fontSize: "clamp(34px, 6vw, 52px)",
                                fontWeight: 700,
                                lineHeight: 1.15,
                                margin: "0 0 20px",
                            }}>
                                Smarter<br />hydroponics,
                                <span style={{ color: "#A4B465", display: "block" }}>cleaner control</span>
                            </h2>

                            <p style={{
                                fontSize: "clamp(14px, 1.8vw, 16px)",
                                color: "#5F6257",
                                lineHeight: 1.8,
                                margin: "0 0 32px",
                                maxWidth: "460px",
                            }}>
                                HydroNex helps monitor and automate hydroponic farming using
                                intelligent systems for nutrients, irrigation, humidity,
                                temperature, and water control.
                            </p>

                            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={() => router.push("/register")}
                                    style={{
                                        background: "#A4B465",
                                        color: "#fff",
                                        border: "none",
                                        borderRadius: "999px",
                                        padding: "14px clamp(24px, 4vw, 36px)",
                                        fontWeight: 600,
                                        fontSize: "15px",
                                        cursor: "pointer",
                                        boxShadow: "0 6px 20px rgba(164,180,101,0.35)",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Get Started
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={scrollToFeatures}
                                    style={{
                                        background: "transparent",
                                        color: "#A4B465",
                                        border: "2px solid #A4B465",
                                        borderRadius: "999px",
                                        padding: "14px clamp(24px, 4vw, 36px)",
                                        fontWeight: 600,
                                        fontSize: "15px",
                                        cursor: "pointer",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Learn More ↓
                                </motion.button>
                            </div>

                            {/* Scroll hint — hidden on mobile to save space */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.2, duration: 0.6 }}
                                className="hydronex-scroll-hint"
                                style={{ marginTop: "48px", display: "flex", alignItems: "center", gap: "10px" }}
                            >
                                <motion.div
                                    animate={{ y: [0, 6, 0] }}
                                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                                    style={{
                                        width: 28,
                                        height: 44,
                                        borderRadius: "14px",
                                        border: "2px solid #C8D08A",
                                        display: "flex",
                                        alignItems: "flex-start",
                                        justifyContent: "center",
                                        padding: "6px 0",
                                        flexShrink: 0,
                                    }}
                                >
                                    <div style={{ width: 4, height: 8, borderRadius: "99px", background: "#A4B465" }} />
                                </motion.div>
                                <span style={{ fontSize: "12px", color: "#9a9d94", fontWeight: 500 }}>Scroll to explore features</span>
                            </motion.div>
                        </motion.div>

                        {/* RIGHT — Image */}
                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7, delay: 0.15 }}
                            className="hydronex-hero-image-wrap"
                            style={{ display: "flex", justifyContent: "center" }}
                        >
                            <motion.div
                                animate={{ y: [0, -12, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                style={{
                                    width: "clamp(260px, 40vw, 360px)",
                                    height: "clamp(260px, 40vw, 360px)",
                                    borderRadius: "24px",
                                    background: "#fff",
                                    padding: "16px",
                                    boxShadow: "0 8px 32px rgba(0,0,0,0.10)",
                                    overflow: "hidden",
                                    border: "1px solid #e8ebe0",
                                }}
                            >
                                <Image
                                    src="/hydro-lab.jpg"
                                    alt="Hydro Lab"
                                    width={328}
                                    height={328}
                                    style={{ borderRadius: "16px", objectFit: "cover", width: "100%", height: "100%" }}
                                    priority
                                />
                            </motion.div>
                        </motion.div>
                    </div>
                </section>

                {/* ── PAGE 2 — Core Features ── */}
                <section
                    id="features-section"
                    style={{
                        minHeight: "100vh",
                        background: "#fff",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        padding: "clamp(36px, 6vw, 48px) clamp(16px, 4vw, 48px)",
                    }}
                >
                    <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%" }}>
                        <div style={{ textAlign: "center", marginBottom: "clamp(24px, 4vw, 40px)" }}>
                            <h2 style={{
                                fontSize: "clamp(26px, 5vw, 36px)",
                                fontWeight: 700,
                                margin: "0 0 8px",
                            }}>
                                Core Features
                            </h2>
                            <p style={{ fontSize: "15px", color: "#6B6F63", margin: 0 }}>Tap any card to view details</p>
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
                                gap: "clamp(12px, 2vw, 20px)",
                            }}
                        >
                            {features.map((feature, i) => (
                                <motion.div
                                    key={i}
                                    custom={i}
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true }}
                                    variants={cardVariants}
                                >
                                    <FeatureFlipCard title={feature.title} image={feature.image} description={feature.description} />
                                </motion.div>
                            ))}
                        </div>

                        {/* CTA */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            style={{ textAlign: "center", marginTop: "clamp(36px, 6vw, 56px)" }}
                        >
                            <p style={{ fontSize: "15px", color: "#6B6F63", margin: "0 0 20px" }}>
                                Ready to transform your farm?
                            </p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => router.push("/register")}
                                style={{
                                    background: "#A4B465",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "999px",
                                    padding: "15px clamp(32px, 6vw, 48px)",
                                    fontWeight: 700,
                                    fontSize: "clamp(14px, 2vw, 16px)",
                                    cursor: "pointer",
                                    boxShadow: "0 8px 24px rgba(164,180,101,0.35)",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                Create Your Free Account →
                            </motion.button>
                        </motion.div>
                    </div>
                </section>

            </main>

            {/* ── Responsive Styles ── */}
            <style>{`
                /* Tablet: stack hero, 2-col features */
                @media (max-width: 768px) {
                    .hydronex-hero-grid {
                        grid-template-columns: 1fr !important;
                        text-align: center;
                    }
                    .hydronex-hero-grid > *:first-child > div:first-child {
                        justify-content: center;
                    }
                    .hydronex-hero-grid p {
                        margin-left: auto !important;
                        margin-right: auto !important;
                    }
                    .hydronex-hero-grid > *:first-child > div[style*="flex-wrap"] {
                        justify-content: center;
                    }
                    .hydronex-scroll-hint {
                        justify-content: center;
                    }
                    .hydronex-hero-image-wrap {
                        order: -1;
                    }
                    .hydronex-features-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                    }
                }

                /* Mobile: single col features, hide scroll hint */
                @media (max-width: 480px) {
                    .hydronex-features-grid {
                        grid-template-columns: 1fr !important;
                    }
                    .hydronex-scroll-hint {
                        display: none !important;
                    }
                }
            `}</style>
        </>
    );
}