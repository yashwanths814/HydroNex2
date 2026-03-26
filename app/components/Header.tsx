"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

const navLinks = [
    { href: "/home", label: "Home" },
    { href: "/features", label: "Features" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
];

export default function Header() {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);

    // Close menu on route change
    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    // Prevent body scroll when menu is open
    useEffect(() => {
        if (menuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [menuOpen]);

    if (pathname === "/") return null;

    return (
        <>
            <header
                style={{
                    position: "sticky",
                    top: 0,
                    zIndex: 50,
                    background: "rgba(255,255,255,0.92)",
                    backdropFilter: "blur(16px)",
                    WebkitBackdropFilter: "blur(16px)",
                    borderBottom: "1px solid #EAECEA",
                }}
            >
                <div
                    style={{
                        maxWidth: "1280px",
                        margin: "0 auto",
                        padding: "0 clamp(16px, 4vw, 48px)",
                        height: "64px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    {/* ── Brand ── */}
                    <Link
                        href="/home"
                        style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}
                    >
                        <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.97 }}>
                            <Image
                                src="/logo.png"
                                alt="HydroNex"
                                width={38}
                                height={38}
                                style={{ borderRadius: "50%", display: "block" }}
                            />
                        </motion.div>
                        <div>
                            <p
                                style={{
                                    fontSize: "17px",
                                    fontWeight: 800,
                                    color: "#1D1D1D",
                                    margin: 0,
                                    letterSpacing: "-0.3px",
                                }}
                            >
                                HydroNex
                            </p>
                            <p
                                style={{
                                    fontSize: "9px",
                                    color: "#A4B465",
                                    margin: 0,
                                    fontWeight: 600,
                                    letterSpacing: "1px",
                                    textTransform: "uppercase",
                                }}
                            >
                                Smart Hydroponics
                            </p>
                        </div>
                    </Link>

                    {/* ── Desktop Nav ── */}
                    <nav
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                        }}
                        className="hydronex-desktop-nav"
                    >
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    style={{
                                        padding: "7px 18px",
                                        borderRadius: "999px",
                                        fontSize: "14px",
                                        fontWeight: isActive ? 700 : 500,
                                        color: isActive ? "#fff" : "#5F6257",
                                        background: isActive ? "#A4B465" : "transparent",
                                        textDecoration: "none",
                                        transition: "all 0.2s",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* ── Right: Login (desktop) + Hamburger (mobile) ── */}
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        {/* Desktop Login */}
                        <motion.a
                            href="/login"
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.97 }}
                            className="hydronex-desktop-login"
                            style={{
                                padding: "9px 26px",
                                borderRadius: "999px",
                                background: "#A4B465",
                                color: "#fff",
                                fontSize: "14px",
                                fontWeight: 700,
                                textDecoration: "none",
                                boxShadow: "0 4px 14px rgba(164,180,101,0.35)",
                                display: "block",
                                whiteSpace: "nowrap",
                            }}
                        >
                            Login
                        </motion.a>

                        {/* Hamburger button — mobile only */}
                        <button
                            aria-label={menuOpen ? "Close menu" : "Open menu"}
                            aria-expanded={menuOpen}
                            onClick={() => setMenuOpen((v) => !v)}
                            className="hydronex-hamburger"
                            style={{
                                display: "none", // shown via CSS media query
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                padding: "6px",
                                borderRadius: "8px",
                                color: "#1D1D1D",
                                flexDirection: "column",
                                justifyContent: "center",
                                alignItems: "center",
                                gap: "5px",
                                width: "40px",
                                height: "40px",
                            }}
                        >
                            {/* Three bars that animate to X */}
                            <motion.span
                                animate={menuOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                                transition={{ duration: 0.22 }}
                                style={{
                                    display: "block",
                                    width: "22px",
                                    height: "2px",
                                    background: "#1D1D1D",
                                    borderRadius: "2px",
                                    transformOrigin: "center",
                                }}
                            />
                            <motion.span
                                animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
                                transition={{ duration: 0.15 }}
                                style={{
                                    display: "block",
                                    width: "22px",
                                    height: "2px",
                                    background: "#1D1D1D",
                                    borderRadius: "2px",
                                }}
                            />
                            <motion.span
                                animate={menuOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                                transition={{ duration: 0.22 }}
                                style={{
                                    display: "block",
                                    width: "22px",
                                    height: "2px",
                                    background: "#1D1D1D",
                                    borderRadius: "2px",
                                    transformOrigin: "center",
                                }}
                            />
                        </button>
                    </div>
                </div>
            </header>

            {/* ── Mobile Drawer ── */}
            <AnimatePresence>
                {menuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            key="backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setMenuOpen(false)}
                            style={{
                                position: "fixed",
                                inset: 0,
                                zIndex: 48,
                                background: "rgba(0,0,0,0.25)",
                            }}
                        />

                        {/* Slide-down panel */}
                        <motion.div
                            key="drawer"
                            initial={{ opacity: 0, y: -12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            style={{
                                position: "fixed",
                                top: "64px",
                                left: 0,
                                right: 0,
                                zIndex: 49,
                                background: "rgba(255,255,255,0.97)",
                                backdropFilter: "blur(16px)",
                                WebkitBackdropFilter: "blur(16px)",
                                borderBottom: "1px solid #EAECEA",
                                padding: "20px clamp(16px, 4vw, 48px) 28px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "6px",
                            }}
                        >
                            {navLinks.map((link, i) => {
                                const isActive = pathname === link.href;
                                return (
                                    <motion.div
                                        key={link.href}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.06, duration: 0.2 }}
                                    >
                                        <Link
                                            href={link.href}
                                            style={{
                                                display: "block",
                                                padding: "13px 18px",
                                                borderRadius: "12px",
                                                fontSize: "16px",
                                                fontWeight: isActive ? 700 : 500,
                                                color: isActive ? "#fff" : "#3a3d35",
                                                background: isActive ? "#A4B465" : "#f5f5f3",
                                                textDecoration: "none",
                                                transition: "all 0.18s",
                                            }}
                                        >
                                            {link.label}
                                        </Link>
                                    </motion.div>
                                );
                            })}

                            {/* Login inside drawer */}
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: navLinks.length * 0.06, duration: 0.2 }}
                                style={{ marginTop: "8px" }}
                            >
                                <a
                                    href="/login"
                                    style={{
                                        display: "block",
                                        padding: "13px 18px",
                                        borderRadius: "12px",
                                        background: "#A4B465",
                                        color: "#fff",
                                        fontSize: "16px",
                                        fontWeight: 700,
                                        textDecoration: "none",
                                        textAlign: "center",
                                        boxShadow: "0 4px 14px rgba(164,180,101,0.35)",
                                    }}
                                >
                                    Login
                                </a>
                            </motion.div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* ── Responsive Styles ── */}
            <style>{`
                @media (max-width: 768px) {
                    .hydronex-desktop-nav {
                        display: none !important;
                    }
                    .hydronex-desktop-login {
                        display: none !important;
                    }
                    .hydronex-hamburger {
                        display: flex !important;
                    }
                }
            `}</style>
        </>
    );
}