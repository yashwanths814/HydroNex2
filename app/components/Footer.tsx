"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

const footerLinks = [
    { href: "/home", label: "Home" },
    { href: "/features", label: "Features" },
    { href: "/about", label: "About" },
    { href: "/privacy", label: "Privacy" },
];

export default function Footer() {
    const pathname = usePathname();

    if (pathname === "/") return null;

    return (
        <>
            <footer
                style={{
                    background: "rgba(255,255,255,0.92)",
                    backdropFilter: "blur(16px)",
                    WebkitBackdropFilter: "blur(16px)",
                    borderTop: "1px solid #EAECEA",
                }}
            >
                <div
                    className="hydronex-footer-inner"
                    style={{
                        maxWidth: "1280px",
                        margin: "0 auto",
                        padding: "0 clamp(16px, 4vw, 48px)",
                        minHeight: "56px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "12px",
                    }}
                >
                    {/* Brand */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            flexShrink: 0,
                        }}
                    >
                        <Image
                            src="/logo.png"
                            alt="HydroNex"
                            width={28}
                            height={28}
                            style={{ borderRadius: "50%" }}
                        />
                        <span style={{ fontSize: "14px", fontWeight: 700, color: "#1D1D1D" }}>
                            HydroNex
                        </span>
                        <span
                            className="hydronex-footer-copy"
                            style={{ fontSize: "12px", color: "#b0b3a8" }}
                        >
                            © 2026 All rights reserved.
                        </span>
                    </div>

                    {/* Links */}
                    <div
                        className="hydronex-footer-links"
                        style={{
                            display: "flex",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "clamp(12px, 3vw, 24px)",
                        }}
                    >
                        {footerLinks.map((l) => (
                            <Link
                                key={l.href}
                                href={l.href}
                                style={{
                                    fontSize: "13px",
                                    color: "#6B6F63",
                                    textDecoration: "none",
                                    fontWeight: 500,
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {l.label}
                            </Link>
                        ))}
                    </div>

                    {/* Tagline */}
                    <div
                        className="hydronex-footer-tagline"
                        style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}
                    >
                        <span
                            style={{
                                width: 6,
                                height: 6,
                                borderRadius: "50%",
                                background: "#A4B465",
                                display: "inline-block",
                                flexShrink: 0,
                            }}
                        />
                        <span style={{ fontSize: "12px", color: "#A4B465", fontWeight: 600, whiteSpace: "nowrap" }}>
                            Built for Smart Farming
                        </span>
                    </div>
                </div>

                {/* Mobile copyright (shown below links on very small screens) */}
                <div
                    className="hydronex-footer-mobile-copy"
                    style={{
                        display: "none",
                        textAlign: "center",
                        padding: "0 16px 14px",
                        fontSize: "11px",
                        color: "#b0b3a8",
                    }}
                >
                    © 2026 HydroNex. All rights reserved.
                </div>
            </footer>

            {/* ── Responsive Styles ── */}
            <style>{`
                /* ── Tablet (≤ 768px): stack into 2 rows ── */
                @media (max-width: 768px) {
                    .hydronex-footer-inner {
                        padding-top: 14px !important;
                        padding-bottom: 14px !important;
                        min-height: unset !important;
                        flex-direction: column !important;
                        align-items: flex-start !important;
                        gap: 10px !important;
                    }
                    .hydronex-footer-copy {
                        display: none;
                    }
                    .hydronex-footer-mobile-copy {
                        display: block !important;
                    }
                }

                /* ── Mobile (≤ 480px): hide tagline to save space ── */
                @media (max-width: 480px) {
                    .hydronex-footer-tagline {
                        display: none !important;
                    }
                    .hydronex-footer-links {
                        gap: 10px !important;
                    }
                }
            `}</style>
        </>
    );
}