"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

/* ─── tiny hook to detect mobile ─── */
function useIsMobile(breakpoint = 700) {
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
        setIsMobile(mq.matches);
        const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, [breakpoint]);
    return isMobile;
}

export default function RegisterPage() {
    const router = useRouter();
    const isMobile = useIsMobile();

    const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [firebaseError, setFirebaseError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPw, setShowPw] = useState(false);

    const update = (k: string, v: string) => {
        setForm((f) => ({ ...f, [k]: v }));
        setErrors((e) => ({ ...e, [k]: "" }));
        setFirebaseError("");
    };

    const validate = () => {
        const e: Record<string, string> = {};
        if (!form.name.trim()) e.name = "Name is required";
        if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
        if (form.password.length < 6) e.password = "Min 6 characters";
        if (form.password !== form.confirm) e.confirm = "Passwords don't match";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;
        setLoading(true);
        try {
            const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
            await updateProfile(cred.user, { displayName: form.name });
            await setDoc(doc(db, "users", cred.user.uid), {
                name: form.name,
                email: form.email,
                createdAt: serverTimestamp(),
            });
            router.push("/login");
        } catch (err: any) {
            setFirebaseError(
                err.code === "auth/email-already-in-use"
                    ? "This email is already registered."
                    : err.code === "auth/network-request-failed"
                        ? "Network error. Check your connection."
                        : "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // All longhands — never mix with `padding` shorthand to avoid React re-render warning
    const inp = (key: string, extraPaddingRight?: string): React.CSSProperties => ({
        width: "100%",
        paddingTop: isMobile ? "14px" : "13px",
        paddingBottom: isMobile ? "14px" : "13px",
        paddingLeft: "16px",
        paddingRight: extraPaddingRight ?? "16px",
        borderRadius: "12px",
        border: `1.5px solid ${errors[key] ? "#f87171" : "#E7E9E1"}`,
        fontSize: isMobile ? "16px" : "14px",   // prevents iOS auto-zoom
        color: "#1D1D1D",
        background: errors[key] ? "#fff8f8" : "#F9FAF6",
        outline: "none",
        boxSizing: "border-box",
        fontFamily: "inherit",
        transition: "border-color 0.2s",
        WebkitAppearance: "none",
        appearance: "none",
    });

    const labelStyle: React.CSSProperties = {
        fontSize: "13px",
        fontWeight: 600,
        color: "#3d4138",
        display: "block",
        marginBottom: "6px",
    };

    return (
        <div style={{
            minHeight: "100dvh",
            background: "linear-gradient(135deg, #F5F6F2 0%, #EDEFE8 100%)",
            display: "flex",
            alignItems: isMobile ? "flex-start" : "center",
            justifyContent: "center",
            padding: isMobile ? "0" : "40px 24px",
            boxSizing: "border-box",
        }}>
            <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                style={{
                    display: "flex",
                    flexDirection: isMobile ? "column" : "row",
                    width: "100%",
                    maxWidth: isMobile ? "100%" : "900px",
                    borderRadius: isMobile ? "0" : "28px",
                    overflow: "hidden",
                    boxShadow: isMobile ? "none" : "0 24px 72px rgba(0,0,0,0.13)",
                    minHeight: isMobile ? "100dvh" : "auto",
                }}
            >
                {/* ══ TOP / LEFT — Brand panel ══ */}
                <div style={{
                    background: "linear-gradient(150deg, #bece72 0%, #8aa136 55%, #6d8429 100%)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: isMobile ? "36px 24px 24px" : "52px 36px",
                    position: "relative",
                    overflow: "hidden",
                    flex: isMobile ? "0 0 auto" : "0 0 50%",
                }}>
                    {!isMobile && (
                        <>
                            <div style={{ position: "absolute", top: -60, left: -60, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
                            <div style={{ position: "absolute", bottom: -80, right: -80, width: 280, height: 280, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
                        </>
                    )}

                    {/* Logo */}
                    <div style={{
                        position: "relative", zIndex: 1, textAlign: "center",
                        marginBottom: isMobile ? "16px" : "32px",
                        display: "flex",
                        flexDirection: isMobile ? "row" : "column",
                        alignItems: "center",
                        gap: isMobile ? "12px" : "0",
                    }}>
                        <Image
                            src="/logo.png"
                            alt="HydroNex"
                            width={isMobile ? 40 : 52}
                            height={isMobile ? 40 : 52}
                            style={{ borderRadius: "50%", marginBottom: isMobile ? 0 : "10px" }}
                        />
                        <div>
                            <h2 style={{ fontSize: isMobile ? "18px" : "22px", fontWeight: 800, color: "#fff", margin: "0 0 2px" }}>HydroNex</h2>
                            <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.75)", margin: 0 }}>Smart Hydroponics Monitoring</p>
                        </div>
                    </div>

                    {/* Farmer image */}
                    <motion.div
                        animate={isMobile ? {} : { y: [0, -10, 0] }}
                        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                        style={{ position: "relative", zIndex: 1 }}
                    >
                        <Image
                            src="/farmer.png"
                            alt="Farmer"
                            width={isMobile ? 140 : 240}
                            height={isMobile ? 140 : 240}
                            style={{ objectFit: "contain", filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.3))" }}
                        />
                    </motion.div>

                    {!isMobile && (
                        <p style={{
                            position: "relative", zIndex: 1,
                            fontSize: "14px", color: "rgba(255,255,255,0.85)",
                            textAlign: "center", marginTop: "24px", lineHeight: 1.7,
                        }}>
                            Monitor, automate &amp; optimise<br />your hydroponic farm.
                        </p>
                    )}
                </div>

                {/* ══ BOTTOM / RIGHT — Register form ══ */}
                <div style={{
                    background: "#fff",
                    padding: isMobile ? "32px 24px 40px" : "52px 44px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: isMobile ? "flex-start" : "center",
                    flex: isMobile ? "1 1 auto" : "0 0 50%",
                    paddingBottom: isMobile ? "calc(40px + env(safe-area-inset-bottom))" : "52px",
                }}>
                    <h1 style={{ fontSize: isMobile ? "22px" : "26px", fontWeight: 800, color: "#1D1D1D", margin: "0 0 4px" }}>
                        Create Account
                    </h1>
                    <p style={{ fontSize: "14px", color: "#6B6F63", margin: "0 0 28px" }}>
                        Join HydroNex and start growing smarter.
                    </p>

                    {firebaseError && (
                        <div style={{
                            background: "#fef2f2", border: "1px solid #fca5a5",
                            borderRadius: "10px", padding: "11px 14px", marginBottom: "20px",
                        }}>
                            <p style={{ fontSize: "13px", color: "#dc2626", margin: 0 }}>⚠️ {firebaseError}</p>
                        </div>
                    )}

                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

                        <div>
                            <label htmlFor="name" style={labelStyle}>Full Name</label>
                            <input
                                id="name"
                                type="text"
                                autoComplete="name"
                                autoCapitalize="words"
                                style={inp("name")}
                                placeholder="John Doe"
                                value={form.name}
                                onChange={(e) => update("name", e.target.value)}
                            />
                            {errors.name && <p style={{ fontSize: "12px", color: "#ef4444", margin: "4px 0 0" }}>{errors.name}</p>}
                        </div>

                        <div>
                            <label htmlFor="email" style={labelStyle}>Email Address</label>
                            <input
                                id="email"
                                type="email"
                                inputMode="email"
                                autoComplete="email"
                                autoCapitalize="none"
                                autoCorrect="off"
                                spellCheck={false}
                                style={inp("email")}
                                placeholder="john@example.com"
                                value={form.email}
                                onChange={(e) => update("email", e.target.value)}
                            />
                            {errors.email && <p style={{ fontSize: "12px", color: "#ef4444", margin: "4px 0 0" }}>{errors.email}</p>}
                        </div>

                        <div>
                            <label htmlFor="password" style={labelStyle}>Password</label>
                            <div style={{ position: "relative" }}>
                                <input
                                    id="password"
                                    type={showPw ? "text" : "password"}
                                    autoComplete="new-password"
                                    style={inp("password", "60px")}
                                    placeholder="Min 6 characters"
                                    value={form.password}
                                    onChange={(e) => update("password", e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPw((p) => !p)}
                                    aria-label={showPw ? "Hide password" : "Show password"}
                                    style={{
                                        position: "absolute", right: 0, top: 0, bottom: 0,
                                        width: "52px",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                        background: "none", border: "none", cursor: "pointer",
                                        fontSize: "12px", fontWeight: 600, color: "#9a9d94",
                                        borderRadius: "0 12px 12px 0",
                                        WebkitTapHighlightColor: "transparent",
                                    }}
                                >
                                    {showPw ? "Hide" : "Show"}
                                </button>
                            </div>
                            {errors.password && <p style={{ fontSize: "12px", color: "#ef4444", margin: "4px 0 0" }}>{errors.password}</p>}
                        </div>

                        <div>
                            <label htmlFor="confirm" style={labelStyle}>Confirm Password</label>
                            <input
                                id="confirm"
                                type="password"
                                autoComplete="new-password"
                                style={inp("confirm")}
                                placeholder="Repeat your password"
                                value={form.confirm}
                                onChange={(e) => update("confirm", e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                            />
                            {errors.confirm && <p style={{ fontSize: "12px", color: "#ef4444", margin: "4px 0 0" }}>{errors.confirm}</p>}
                        </div>
                    </div>

                    <motion.button
                        whileHover={isMobile ? {} : { scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleSubmit}
                        disabled={loading}
                        style={{
                            width: "100%", marginTop: "28px",
                            padding: isMobile ? "16px" : "14px",
                            borderRadius: "999px",
                            background: loading ? "#c5d08a" : "#A4B465",
                            color: "#fff", border: "none",
                            fontSize: isMobile ? "16px" : "15px",
                            fontWeight: 700,
                            cursor: loading ? "not-allowed" : "pointer",
                            boxShadow: "0 6px 18px rgba(164,180,101,0.30)",
                            transition: "background 0.2s",
                            WebkitTapHighlightColor: "transparent",
                            touchAction: "manipulation",
                        }}
                    >
                        {loading ? "Creating account…" : "Create Account →"}
                    </motion.button>

                    <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "20px 0" }}>
                        <div style={{ flex: 1, height: 1, background: "#E7E9E1" }} />
                        <span style={{ fontSize: "12px", color: "#b0b3a8", whiteSpace: "nowrap" }}>already have an account?</span>
                        <div style={{ flex: 1, height: 1, background: "#E7E9E1" }} />
                    </div>

                    <Link href="/login" style={{
                        display: "block", width: "100%",
                        padding: isMobile ? "15px" : "13px",
                        borderRadius: "999px", border: "1.5px solid #A4B465",
                        color: "#A4B465", fontWeight: 700,
                        fontSize: isMobile ? "16px" : "15px",
                        textAlign: "center", textDecoration: "none",
                        boxSizing: "border-box",
                        WebkitTapHighlightColor: "transparent",
                    }}>
                        Sign In
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}