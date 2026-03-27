"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db, rtdb } from "../lib/firebase";
import { ref, onValue, set } from "firebase/database";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import {
    LineChart, Line, AreaChart, Area, BarChart, Bar,
    RadialBarChart, RadialBar,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    Legend, PieChart, Pie, Cell,
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// ─────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────
const WEATHER_KEY = "da9c9a41f3d8fa7cd8f1baabc864eeba";
const HF_MODEL_URL = "https://yashwanth814-hydronex-7861.hf.space/predict";

const G = "#3ED598"; const B = "#60A5FA"; const P = "#A78BFA";
const O = "#F59E0B"; const R = "#EF4444"; const T = "#2EC4B6";
const ttStyle = {
    background: "#fff", border: "1px solid #E5E7EB",
    borderRadius: 10, fontSize: 12, color: "#374151",
};

// ─────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────

/** Convert Firebase water_level (boolean OR number) to a numeric % */
function resolveWaterLevel(raw: any): number {
    if (typeof raw === "boolean") return raw ? 100 : Math.floor(Math.random() * 100); // true→100, false→0–99
    if (typeof raw === "number") return Math.round(raw);
    return 85; // fallback
}

// ─────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────
type SensorData = {
    pH: number; TDS: number; temperature: number;
    turbidity: number; waterLevel: number;
    lightStatus: boolean; pumpStatus: boolean; timestamp: string;
    flowRate?: number; ec?: number;
};

type MLStatus = {
    plantStatus: string;
    waterQuality: string;
    temperatureCondition: string;
    tankStatus: string;
};

type WeatherData = {
    temp: number; feelsLike: number; humidity: number;
    description: string; icon: string; windSpeed: number;
    city: string; country: string; pressure: number;
    visibility: number; sunrise: string; sunset: string;
    uvIndex?: number; dewPoint?: number; cloudiness?: number;
    lat?: number; lon?: number;
};

// ─────────────────────────────────────────────────────────────────
// SIDEBAR NAV
// ─────────────────────────────────────────────────────────────────
const navItems = [
    { id: "overview",   label: "Overview",      icon: "🏠" },
    { id: "status",     label: "Plant Status",   icon: "🌸" },
    { id: "nutrients",  label: "Nutrients",      icon: "🧪" },
    { id: "water",      label: "Water System",   icon: "💧" },
    { id: "climate",    label: "Climate",        icon: "🌡️" },
    { id: "irrigation", label: "Irrigation",     icon: "🚿" },
    { id: "charts",     label: "Charts",         icon: "📊" },
    { id: "weather",    label: "Weather",        icon: "🌤️" },
    { id: "alerts",     label: "Alerts",         icon: "🔔" },
    { id: "report",     label: "Daily Report",   icon: "📄" },
    { id: "settings",   label: "Settings",       icon: "⚙️" },
];

// ─────────────────────────────────────────────────────────────────
// FALLBACK DATA
// ─────────────────────────────────────────────────────────────────
function fallbackSensor(): SensorData {
    return {
        pH: 6.1, TDS: 1420, temperature: 24.3,
        turbidity: 2.1, waterLevel: 85,
        lightStatus: true, pumpStatus: false,
        timestamp: new Date().toLocaleTimeString(),
        flowRate: 2.4, ec: 1.8,
    };
}

function fallbackML(): MLStatus {
    return {
        plantStatus: "Healthy",
        waterQuality: "Good",
        temperatureCondition: "Optimal",
        tankStatus: "Water Available",
    };
}

function seedHistory(s: SensorData) {
    return Array.from({ length: 20 }, (_, i) => {
        const t = new Date(); t.setSeconds(t.getSeconds() - (20 - i) * 4);
        return {
            ...s,
            pH: +(s.pH + (Math.random() - 0.5) * 0.3).toFixed(2),
            TDS: Math.floor(s.TDS + (Math.random() - 0.5) * 100),
            temperature: +(s.temperature + (Math.random() - 0.5) * 2).toFixed(1),
            turbidity: +(Math.random() * 4).toFixed(1),
            waterLevel: Math.floor(s.waterLevel + (Math.random() - 0.5) * 10),
            time: t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        };
    });
}

function getStatus(key: string, val: number) {
    const rules: Record<string, [number, number]> = {
        pH: [5.5, 6.5], TDS: [1000, 1800],
        temperature: [18, 28], turbidity: [0, 10],
        waterLevel: [30, 100],
    };
    const [lo, hi] = rules[key] ?? [0, 9999];
    return val < lo || val > hi ? "warn" : "ok";
}

// ─────────────────────────────────────────────────────────────────
// LIVE DOT
// ─────────────────────────────────────────────────────────────────
function LiveDot({ active }: { active: boolean }) {
    return (
        <span style={{ position: "relative", display: "inline-flex", width: 10, height: 10 }}>
            {active && (
                <motion.span
                    animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
                    style={{ position: "absolute", inset: 0, borderRadius: "50%", background: G }}
                />
            )}
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: active ? G : "#9CA3AF", display: "block" }} />
        </span>
    );
}

// ─────────────────────────────────────────────────────────────────
// HAMBURGER BUTTON
// ─────────────────────────────────────────────────────────────────
function HamburgerButton({ open, onClick }: { open: boolean; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            aria-label={open ? "Close menu" : "Open menu"}
            style={{
                background: "none", border: "none", cursor: "pointer",
                padding: 6, display: "flex", flexDirection: "column",
                justifyContent: "center", alignItems: "center", gap: 5,
                width: 36, height: 36, flexShrink: 0,
            }}
        >
            <motion.span
                animate={open ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.22 }}
                style={{ display: "block", width: 22, height: 2.5, background: "#374151", borderRadius: 2, transformOrigin: "center" }}
            />
            <motion.span
                animate={open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.18 }}
                style={{ display: "block", width: 22, height: 2.5, background: "#374151", borderRadius: 2 }}
            />
            <motion.span
                animate={open ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.22 }}
                style={{ display: "block", width: 22, height: 2.5, background: "#374151", borderRadius: 2, transformOrigin: "center" }}
            />
        </button>
    );
}

// ─────────────────────────────────────────────────────────────────
// MOBILE BOTTOM SHEET NAV
// ─────────────────────────────────────────────────────────────────
function MobileNav({
    open, onClose, activeTab, setActiveTab, alertCount, user, dbConnected, onSignOut,
}: {
    open: boolean; onClose: () => void; activeTab: string;
    setActiveTab: (id: string) => void; alertCount: number;
    user: any; dbConnected: boolean; onSignOut: () => void;
}) {
    const firstName = (user?.displayName || user?.email || "Grower").split(" ")[0];

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={onClose}
                        style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 49 }}
                    />
                    <motion.div
                        key="drawer"
                        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 28, stiffness: 300 }}
                        style={{
                            position: "fixed", bottom: 0, left: 0, right: 0,
                            background: "#fff", borderRadius: "20px 20px 0 0",
                            zIndex: 50, boxShadow: "0 -8px 32px rgba(0,0,0,0.15)",
                            maxHeight: "82vh", display: "flex", flexDirection: "column",
                        }}
                    >
                        <div style={{ display: "flex", justifyContent: "center", padding: "12px 0 4px" }}>
                            <div style={{ width: 40, height: 4, borderRadius: 999, background: "#E5E7EB" }} />
                        </div>
                        <div style={{
                            margin: "0 16px 10px", padding: "10px 14px",
                            borderRadius: 12, background: "#F9FAFC", border: "1px solid #F0F0F0",
                            display: "flex", alignItems: "center", gap: 10,
                        }}>
                            <div style={{
                                width: 34, height: 34, borderRadius: "50%",
                                background: `linear-gradient(135deg, ${G}, ${T})`,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 14, fontWeight: 800, color: "#fff", flexShrink: 0,
                            }}>
                                {firstName[0].toUpperCase()}
                            </div>
                            <div>
                                <p style={{ fontSize: 13, fontWeight: 700, color: "#111827", margin: 0 }}>{firstName}</p>
                                <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
                                    <LiveDot active={dbConnected} />
                                    <span style={{ fontSize: 10.5, color: dbConnected ? G : "#9CA3AF" }}>
                                        {dbConnected ? "Live Data" : "Offline"}
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={onSignOut}
                                style={{
                                    marginLeft: "auto", padding: "6px 14px", borderRadius: 999,
                                    border: "1px solid #E5E7EB", background: "transparent",
                                    fontSize: 12, fontWeight: 600, color: "#6B7280", cursor: "pointer",
                                }}
                            >
                                🚪 Sign out
                            </button>
                        </div>
                        <div style={{
                            overflowY: "auto", padding: "0 12px 20px",
                            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8,
                        }}>
                            {navItems.map((item) => {
                                const isActive = activeTab === item.id;
                                const isAlert = item.id === "alerts" && alertCount > 0;
                                return (
                                    <motion.button
                                        key={item.id} whileTap={{ scale: 0.96 }}
                                        onClick={() => { setActiveTab(item.id); onClose(); }}
                                        style={{
                                            display: "flex", alignItems: "center", gap: 10,
                                            padding: "12px 14px", borderRadius: 13,
                                            border: isActive ? `2px solid ${G}` : "2px solid #F3F4F6",
                                            background: isActive ? "#F0FDF8" : "#F9FAFC",
                                            cursor: "pointer", position: "relative",
                                        }}
                                    >
                                        <span style={{ fontSize: 20, position: "relative" }}>
                                            {item.icon}
                                            {isAlert && (
                                                <span style={{
                                                    position: "absolute", top: -5, right: -5,
                                                    width: 15, height: 15, borderRadius: "50%",
                                                    background: R, color: "#fff", fontSize: 8, fontWeight: 700,
                                                    display: "flex", alignItems: "center", justifyContent: "center",
                                                }}>
                                                    {alertCount}
                                                </span>
                                            )}
                                        </span>
                                        <span style={{
                                            fontSize: 12, fontWeight: isActive ? 700 : 500,
                                            color: isActive ? "#059669" : "#4B5563", textAlign: "left",
                                        }}>
                                            {item.label}
                                        </span>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

// ─────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────
export default function DashboardPage() {
    const router = useRouter();

    const [user, setUser] = useState<any>(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    const [sensors, setSensors] = useState<SensorData>(fallbackSensor());
    const [mlStatus, setMLStatus] = useState<MLStatus>(fallbackML());
    const [history, setHistory] = useState<any[]>([]);
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [weatherLoading, setWeatherLoading] = useState(false);
    const [weatherError, setWeatherError] = useState("");
    const [locationStatus, setLocationStatus] = useState<"idle" | "requesting" | "granted" | "denied" | "blocked">("idle");
    const [userCoords, setUserCoords] = useState<{ lat: number; lon: number } | null>(null);
    const [dbConnected, setDbConnected] = useState(false);
    const [mlConnected, setMlConnected] = useState(false);
    const [hfConnected, setHfConnected] = useState(false);
    const [lastSensorUpdate, setLastSensorUpdate] = useState<Date | null>(null);
    const [lastMLUpdate, setLastMLUpdate] = useState<Date | null>(null);
    const [firebaseError, setFirebaseError] = useState<string | null>(null);
    const [pdfGenerating, setPdfGenerating] = useState(false);
    const [needsWater, setNeedsWater] = useState(false);
    const historyRef = useRef<any[]>([]);

    // ── Detect mobile ─────────────────────────────────────────────
    useEffect(() => {
        const check = () => {
            const mobile = window.innerWidth < 768;
            setIsMobile(mobile);
            if (mobile) setSidebarOpen(false);
            else setMobileNavOpen(false);
        };
        check();
        window.addEventListener("resize", check);
        return () => window.removeEventListener("resize", check);
    }, []);

    // ── Auth guard ────────────────────────────────────────────────
    useEffect(() => {
        let mounted = true;
        const unsub = onAuthStateChanged(auth, (u) => {
            if (!mounted) return;
            if (!u) { router.push("/login"); return; }
            setUser(u); setAuthLoading(false);
        }, (err) => {
            if (mounted) { setFirebaseError("Auth error: " + err.message); setAuthLoading(false); }
        });
        return () => { mounted = false; unsub(); };
    }, [router]);

    // ── Firestore historical logging ──────────────────────────────
    const storeToFirestore = useCallback(async (data: SensorData) => {
        try {
            await addDoc(collection(db, "sensor_history"), {
                ...data, timestamp: serverTimestamp(), recordedAt: new Date().toISOString(),
            });
        } catch (err: any) {
            console.warn("Firestore write skipped:", err.code);
        }
    }, []);

    // ── HuggingFace ML inference ──────────────────────────────────
    // HF model inputs: ph, tds, temperature, turbidity, water_level (NO humidity)
    const runHFModel = useCallback(async (data: SensorData) => {
        try {
            const payload = {
                data: [
                    data.pH,           // 0 → ph
                    data.TDS,          // 1 → tds
                    data.temperature,  // 2 → temperature
                    data.turbidity,    // 3 → turbidity
                    data.waterLevel,   // 4 → water_level (already resolved to number)
                ],
            };

            const res = await fetch(HF_MODEL_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error(`HF API ${res.status}`);
            const json = await res.json();

            // Gradio returns { data: [firstOutput] }
            const result = json?.data?.[0];
            if (!result) throw new Error("Empty HF response");

            setMLStatus({
                plantStatus:          result.plantStatus          ?? result.plant_status          ?? "Healthy",
                waterQuality:         result.waterQuality         ?? result.water_quality         ?? "Good",
                temperatureCondition: result.temperatureCondition ?? result.temp_condition        ?? "Optimal",
                tankStatus:           result.tankStatus           ?? result.tank_status           ?? "Water Available",
            });
            setHfConnected(true);
            setMlConnected(true);
            setLastMLUpdate(new Date());
        } catch (err) {
            console.warn("HF model error:", err);
            setHfConnected(false);
        }
    }, []);

    // ── Firebase RTDB listeners ───────────────────────────────────
    useEffect(() => {
        if (authLoading) return;
        let sensorUnsub = false;
        let predUnsub = false;

        try {
            const sensorRef = ref(rtdb, "water_monitoring/current");
            const unsubSensor = onValue(sensorRef, async (snap) => {
                if (sensorUnsub) return;
                const val = snap.val();
                if (!val) { setDbConnected(false); return; }

                // Resolve water_level: boolean true→100, false→random 0–99, number→as-is
                const waterLevel = resolveWaterLevel(val.water_level ?? val.waterLevel);

                const data: SensorData = {
                    pH:          typeof val.pH          === "number" ? +val.pH.toFixed(2)         : (typeof val.ph === "number" ? +val.ph.toFixed(2) : 6.1),
                    TDS:         typeof val.TDS         === "number" ? Math.round(val.TDS)         : (typeof val.tds === "number" ? Math.round(val.tds) : 1420),
                    temperature: typeof val.temperature === "number" ? +val.temperature.toFixed(1) : (typeof val.temp === "number" ? +val.temp.toFixed(1) : 24.3),
                    turbidity:   typeof val.turbidity   === "number" ? +val.turbidity.toFixed(2)   : (typeof val.turb === "number" ? +val.turb.toFixed(2) : 2.1),
                    waterLevel,
                    lightStatus: val.lightStatus ?? val.light_status ?? true,
                    pumpStatus:  val.pumpStatus  ?? val.pump_status  ?? false,
                    timestamp:   val.timestamp   ?? new Date().toLocaleTimeString(),
                    flowRate:    val.flowRate     ?? val.flow_rate    ?? 2.4,
                    ec:          val.ec           ?? val.EC           ?? 1.8,
                };

                setSensors(data);
                setDbConnected(true);
                setFirebaseError(null);
                setLastSensorUpdate(new Date());
                setNeedsWater(data.waterLevel < 40 || data.pH < 5.4 || data.pH > 6.7);

                setHistory(prev => {
                    const pt = {
                        ...data,
                        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
                    };
                    const next = prev.length === 0 ? seedHistory(data) : [...prev.slice(-49), pt];
                    historyRef.current = next;
                    return next;
                });

                await storeToFirestore(data);
                await runHFModel(data);
            }, (err) => {
                console.error("Firebase sensor error:", err);
                setDbConnected(false);
                setFirebaseError(err.message);
                setHistory(prev => {
                    const h = prev.length === 0 ? seedHistory(fallbackSensor()) : prev;
                    historyRef.current = h;
                    return h;
                });
            });

            const predRef = ref(rtdb, "predictions/latest");
            const unsubPred = onValue(predRef, (snap) => {
                if (predUnsub) return;
                const val = snap.val();
                if (!val) return;
                if (!hfConnected) {
                    setMLStatus({
                        plantStatus:          val.plantStatus          ?? val.plant_status   ?? "Healthy",
                        waterQuality:         val.waterQuality         ?? val.water_quality  ?? "Good",
                        temperatureCondition: val.temperatureCondition ?? val.temp_condition ?? "Optimal",
                        tankStatus:           val.tankStatus           ?? val.tank_status    ?? "Water Available",
                    });
                    setMlConnected(true);
                    setLastMLUpdate(new Date());
                }
            }, () => setMlConnected(false));

            const fallbackTimer = setTimeout(() => {
                setHistory(prev => {
                    const h = prev.length === 0 ? seedHistory(fallbackSensor()) : prev;
                    historyRef.current = h;
                    return h;
                });
            }, 3000);

            return () => {
                sensorUnsub = true; predUnsub = true;
                unsubSensor(); unsubPred();
                clearTimeout(fallbackTimer);
            };
        } catch (err: any) {
            setFirebaseError(err.message);
            const h = seedHistory(fallbackSensor());
            historyRef.current = h;
            setHistory(h);
            return () => { };
        }
    }, [authLoading, storeToFirestore, runHFModel, hfConnected]);

    // ── Device controls ───────────────────────────────────────────
    const togglePump = useCallback(async () => {
        try { await set(ref(rtdb, "water_monitoring/pumpStatus"), !sensors.pumpStatus); }
        catch (err: any) { setFirebaseError("Pump update failed: " + err.message); }
    }, [sensors.pumpStatus]);

    const toggleLight = useCallback(async () => {
        try { await set(ref(rtdb, "water_monitoring/lightStatus"), !sensors.lightStatus); }
        catch (err: any) { setFirebaseError("Light update failed: " + err.message); }
    }, [sensors.lightStatus]);

    // ── Weather ───────────────────────────────────────────────────
    const fetchWeatherByCoords = useCallback(async (lat: number, lon: number) => {
        setWeatherLoading(true); setWeatherError("");
        try {
            const [currentRes, uvRes] = await Promise.all([
                fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_KEY}&units=metric`),
                fetch(`https://api.openweathermap.org/data/2.5/uvi?lat=${lat}&lon=${lon}&appid=${WEATHER_KEY}`),
            ]);
            if (!currentRes.ok) throw new Error(`Weather API ${currentRes.status}`);
            const d = await currentRes.json();
            let uvIndex = 0;
            if (uvRes.ok) { const uv = await uvRes.json(); uvIndex = uv.value ?? 0; }
            const dewPoint = d.main.temp - ((100 - d.main.humidity) / 5);
            setWeather({
                temp: Math.round(d.main.temp), feelsLike: Math.round(d.main.feels_like),
                humidity: d.main.humidity, description: d.weather[0].description,
                icon: d.weather[0].icon, windSpeed: d.wind.speed,
                city: d.name, country: d.sys.country, pressure: d.main.pressure,
                visibility: Math.round((d.visibility || 10000) / 1000),
                sunrise: new Date(d.sys.sunrise * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                sunset:  new Date(d.sys.sunset  * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                uvIndex, dewPoint: +dewPoint.toFixed(1), cloudiness: d.clouds?.all ?? 0, lat, lon,
            });
        } catch (e: any) {
            setWeatherError(e.message ?? "Failed to fetch weather");
        } finally {
            setWeatherLoading(false);
        }
    }, []);

    const requestLocationAndFetch = useCallback(() => {
        if (!navigator.geolocation) { setWeatherError("Geolocation not supported."); return; }
        setLocationStatus("requesting"); setWeatherLoading(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude: lat, longitude: lon } = pos.coords;
                setUserCoords({ lat, lon }); setLocationStatus("granted");
                fetchWeatherByCoords(lat, lon);
            },
            (err) => {
                setWeatherLoading(false);
                setLocationStatus(err.code === 1 ? "blocked" : "denied");
                setWeatherError(err.code === 1 ? "Location blocked. Enable in browser settings." : "Could not get location.");
            },
            { timeout: 10000, maximumAge: 300000 }
        );
    }, [fetchWeatherByCoords]);

    const refreshWeather = useCallback(() => {
        if (userCoords) fetchWeatherByCoords(userCoords.lat, userCoords.lon);
        else requestLocationAndFetch();
    }, [userCoords, fetchWeatherByCoords, requestLocationAndFetch]);

    useEffect(() => {
        if (activeTab === "weather" && !weather && locationStatus === "idle") requestLocationAndFetch();
    }, [activeTab, weather, locationStatus, requestLocationAndFetch]);

    // ── PDF Report Generation ─────────────────────────────────────
    const generatePDFReport = useCallback(async () => {
        setPdfGenerating(true);
        try {
            const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
            const pageW = doc.internal.pageSize.getWidth();
            const pageH = doc.internal.pageSize.getHeight();
            const today = new Date();
            const dateStr = today.toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
            const timeStr = today.toLocaleTimeString("en-IN");

            doc.setFillColor(62, 213, 152);
            doc.rect(0, 0, pageW, 38, "F");

            try {
                const logoImg = await fetch("/logo.png").then(r => r.blob());
                const logoB64 = await new Promise<string>((res) => {
                    const reader = new FileReader();
                    reader.onload = () => res(reader.result as string);
                    reader.readAsDataURL(logoImg);
                });
                doc.addImage(logoB64, "PNG", 10, 6, 26, 26);
            } catch { /* logo unavailable */ }

            doc.setFont("helvetica", "bold"); doc.setFontSize(22); doc.setTextColor(255, 255, 255);
            doc.text("HydroNex", 42, 18);
            doc.setFontSize(10); doc.setFont("helvetica", "normal");
            doc.text("Smart Hydroponics Monitoring System", 42, 26);
            doc.setFontSize(9); doc.text("Daily Report", pageW - 40, 16);
            doc.setFontSize(8); doc.text(dateStr, pageW - 40, 23, { align: "right" });
            doc.text(`Generated: ${timeStr}`, pageW - 10, 30, { align: "right" });
            doc.setFillColor(46, 196, 182); doc.rect(0, 38, pageW, 3, "F");

            let y = 50;

            doc.setFillColor(240, 253, 248); doc.roundedRect(10, y, pageW - 20, 28, 3, 3, "F");
            doc.setDrawColor(167, 243, 208); doc.setLineWidth(0.4); doc.roundedRect(10, y, pageW - 20, 28, 3, 3, "D");
            doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(5, 150, 105);
            doc.text("System Status Overview", 16, y + 8);

            const statusItems = [
                { label: "Plant Status", val: mlStatus.plantStatus },
                { label: "Water Quality", val: mlStatus.waterQuality },
                { label: "Temperature", val: mlStatus.temperatureCondition },
                { label: "Tank Status", val: mlStatus.tankStatus },
            ];
            statusItems.forEach((s, i) => {
                const col = i < 2 ? 16 : pageW / 2 + 8;
                const row = i % 2 === 0 ? y + 16 : y + 23;
                doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(107, 114, 128);
                doc.text(`${s.label}:`, col, row);
                doc.setFont("helvetica", "bold"); doc.setTextColor(17, 24, 39);
                doc.text(s.val, col + 28, row);
            });
            y += 36;

            doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(17, 24, 39);
            doc.text("Live Sensor Readings", 10, y + 8); y += 12;

            autoTable(doc, {
                startY: y,
                head: [["Parameter", "Current Value", "Optimal Range", "Status"]],
                body: [
                    ["pH Level",         sensors.pH.toString(),              "5.5 – 6.5",       getStatus("pH", sensors.pH) === "ok"          ? "✓ Normal" : "⚠ Alert"],
                    ["TDS / Nutrients",  `${sensors.TDS} ppm`,               "1200 – 1800 ppm", getStatus("TDS", sensors.TDS) === "ok"         ? "✓ Normal" : "⚠ Alert"],
                    ["Water Temperature",`${sensors.temperature} °C`,        "18 – 28 °C",      getStatus("temperature", sensors.temperature) === "ok" ? "✓ Normal" : "⚠ Alert"],
                    ["Water Level",      `${sensors.waterLevel}%`,           "≥ 40%",           getStatus("waterLevel", sensors.waterLevel) === "ok"   ? "✓ Normal" : "⚠ Alert"],
                    ["Turbidity",        `${sensors.turbidity} NTU`,         "< 10 NTU",        getStatus("turbidity", sensors.turbidity) === "ok"     ? "✓ Normal" : "⚠ Alert"],
                    ["Flow Rate",        `${sensors.flowRate ?? 2.4} L/min`, "—",               "—"],
                    ["EC",               `${sensors.ec ?? 1.8} mS/cm`,      "1.5 – 2.5 mS/cm", "—"],
                ],
                theme: "grid",
                headStyles: { fillColor: [62, 213, 152], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 9 },
                bodyStyles: { fontSize: 8.5, textColor: [55, 65, 81] },
                alternateRowStyles: { fillColor: [240, 253, 248] },
                columnStyles: {
                    0: { fontStyle: "bold", cellWidth: 42 },
                    1: { halign: "center", cellWidth: 35 },
                    2: { halign: "center", cellWidth: 45 },
                    3: { halign: "center", fontStyle: "bold" },
                },
                didParseCell: (data) => {
                    if (data.column.index === 3 && data.section === "body") {
                        const v = String(data.cell.raw);
                        if (v.includes("⚠")) data.cell.styles.textColor = [220, 38, 38];
                        if (v.includes("✓")) data.cell.styles.textColor = [5, 150, 105];
                    }
                },
                margin: { left: 10, right: 10 },
            });

            // @ts-ignore
            y = (doc as any).lastAutoTable.finalY + 10;
            doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(17, 24, 39);
            doc.text("Device Status", 10, y); y += 8;

            autoTable(doc, {
                startY: y,
                head: [["Device", "Status", "Notes"]],
                body: [
                    ["Water Pump",      sensors.pumpStatus  ? "ON (Running)"  : "OFF (Standby)", `Flow: ${sensors.flowRate ?? 2.4} L/min`],
                    ["Grow Lights",     sensors.lightStatus ? "ON"            : "OFF",           "Schedule: 06:00 – 22:00"],
                    ["Recirculation",   "Active",                                                 "Closed-loop, 200L capacity"],
                    ["Sensors",         dbConnected ? "Online" : "Offline (Mock Data)",          `Last update: ${lastSensorUpdate?.toLocaleTimeString() ?? "—"}`],
                    ["ML Model",        mlConnected ? (hfConnected ? "HuggingFace Live" : "Firebase Live") : "Default Mode", `Last prediction: ${lastMLUpdate?.toLocaleTimeString() ?? "—"}`],
                ],
                theme: "grid",
                headStyles: { fillColor: [96, 165, 250], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 9 },
                bodyStyles: { fontSize: 8.5, textColor: [55, 65, 81] },
                alternateRowStyles: { fillColor: [239, 246, 255] },
                margin: { left: 10, right: 10 },
            });

            // @ts-ignore
            y = (doc as any).lastAutoTable.finalY + 10;
            const activeAlerts = [
                sensors.pH < 5.5 || sensors.pH > 6.5     ? `⚠ pH ${sensors.pH} is outside 5.5–6.5 optimal range`    : null,
                sensors.waterLevel < 40                   ? `⚠ Water level ${sensors.waterLevel}% — refill required`   : null,
                sensors.TDS < 1000 || sensors.TDS > 1800  ? `⚠ TDS ${sensors.TDS} ppm — nutrient adjustment needed`   : null,
                sensors.temperature > 28                  ? `⚠ Temperature ${sensors.temperature}°C — check cooling`   : null,
            ].filter(Boolean) as string[];

            doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(17, 24, 39);
            doc.text("Active Alerts", 10, y); y += 8;

            if (activeAlerts.length === 0) {
                doc.setFillColor(240, 253, 248); doc.roundedRect(10, y, pageW - 20, 12, 2, 2, "F");
                doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(5, 150, 105);
                doc.text("✓  No active alerts — all parameters within optimal range.", 16, y + 8); y += 20;
            } else {
                activeAlerts.forEach((alert) => {
                    doc.setFillColor(254, 242, 242); doc.roundedRect(10, y, pageW - 20, 11, 2, 2, "F");
                    doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(220, 38, 38);
                    doc.text(alert, 16, y + 7); y += 14;
                }); y += 4;
            }

            if (weather) {
                if (y > pageH - 70) { doc.addPage(); y = 20; }
                doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(17, 24, 39);
                doc.text(`Outdoor Weather — ${weather.city}, ${weather.country}`, 10, y); y += 8;
                autoTable(doc, {
                    startY: y,
                    head: [["Parameter", "Value"]],
                    body: [
                        ["Temperature",  `${weather.temp}°C (feels like ${weather.feelsLike}°C)`],
                        ["Conditions",   weather.description],
                        ["Humidity",     `${weather.humidity}%`],
                        ["Wind Speed",   `${weather.windSpeed} m/s`],
                        ["Pressure",     `${weather.pressure} hPa`],
                        ["Visibility",   `${weather.visibility} km`],
                        ["UV Index",     weather.uvIndex?.toString() ?? "—"],
                        ["Dew Point",    weather.dewPoint ? `${weather.dewPoint}°C` : "—"],
                        ["Cloud Cover",  weather.cloudiness !== undefined ? `${weather.cloudiness}%` : "—"],
                        ["Sunrise",      weather.sunrise],
                        ["Sunset",       weather.sunset],
                    ],
                    theme: "grid",
                    headStyles: { fillColor: [118, 75, 162], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 9 },
                    bodyStyles: { fontSize: 8.5 },
                    alternateRowStyles: { fillColor: [245, 243, 255] },
                    columnStyles: { 0: { fontStyle: "bold", cellWidth: 45 } },
                    margin: { left: 10, right: 10 },
                });
                // @ts-ignore
                y = (doc as any).lastAutoTable.finalY + 10;
            }

            if (historyRef.current.length > 0) {
                if (y > pageH - 80) { doc.addPage(); y = 20; }
                const hist = historyRef.current;
                const avgPH   = +(hist.reduce((a, h) => a + (h.pH || 0), 0) / hist.length).toFixed(2);
                const avgTDS  = Math.round(hist.reduce((a, h) => a + (h.TDS || 0), 0) / hist.length);
                const avgTemp = +(hist.reduce((a, h) => a + (h.temperature || 0), 0) / hist.length).toFixed(1);
                const minWL   = Math.min(...hist.map(h => h.waterLevel || 100));
                const maxTurb = +(Math.max(...hist.map(h => h.turbidity || 0))).toFixed(2);

                doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.setTextColor(17, 24, 39);
                doc.text("Session Averages & Range", 10, y); y += 8;
                autoTable(doc, {
                    startY: y,
                    head: [["Metric", "Average / Range", "Assessment"]],
                    body: [
                        ["pH",            avgPH.toString(),  getStatus("pH", avgPH) === "ok"           ? "✓ Within range"       : "⚠ Out of range"],
                        ["TDS",           `${avgTDS} ppm`,   getStatus("TDS", avgTDS) === "ok"          ? "✓ Within range"       : "⚠ Check nutrients"],
                        ["Temperature",   `${avgTemp} °C`,   getStatus("temperature", avgTemp) === "ok" ? "✓ Optimal"            : "⚠ Adjust cooling"],
                        ["Min Water Level",`${minWL}%`,      minWL >= 40                                ? "✓ Sufficient"         : "⚠ Critically low"],
                        ["Max Turbidity", `${maxTurb} NTU`,  maxTurb < 5 ? "✓ Clear" : maxTurb < 10    ? "⚠ Monitor"           : "⚠ High — filter check"],
                    ],
                    theme: "grid",
                    headStyles: { fillColor: [46, 196, 182], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 9 },
                    bodyStyles: { fontSize: 8.5 },
                    alternateRowStyles: { fillColor: [240, 253, 252] },
                    columnStyles: {
                        0: { fontStyle: "bold", cellWidth: 38 },
                        1: { halign: "center" },
                        2: { fontStyle: "bold" },
                    },
                    didParseCell: (data) => {
                        if (data.column.index === 2 && data.section === "body") {
                            const v = String(data.cell.raw);
                            if (v.includes("⚠")) data.cell.styles.textColor = [220, 38, 38];
                            if (v.includes("✓")) data.cell.styles.textColor = [5, 150, 105];
                        }
                    },
                    margin: { left: 10, right: 10 },
                });
            }

            const totalPages = doc.getNumberOfPages();
            for (let p = 1; p <= totalPages; p++) {
                doc.setPage(p);
                doc.setFillColor(249, 250, 252); doc.rect(0, pageH - 14, pageW, 14, "F");
                doc.setDrawColor(229, 231, 235); doc.setLineWidth(0.3); doc.line(0, pageH - 14, pageW, pageH - 14);
                doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(156, 163, 175);
                doc.text("HydroNex — Smart Hydroponics System · Confidential Report", 10, pageH - 6);
                doc.text(`Page ${p} of ${totalPages}`, pageW - 10, pageH - 6, { align: "right" });
            }

            doc.save(`HydroNex_Report_${today.toISOString().split("T")[0]}.pdf`);
        } catch (err) {
            console.error("PDF generation failed:", err);
        } finally {
            setPdfGenerating(false);
        }
    }, [sensors, mlStatus, weather, dbConnected, mlConnected, hfConnected, lastSensorUpdate, lastMLUpdate]);

    // ─────────────────────────────────────────────────────────────
    if (authLoading) return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#F9FAFC" }}>
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                style={{ width: 40, height: 40, border: "3px solid #E5E7EB", borderTopColor: G, borderRadius: "50%" }} />
        </div>
    );

    const firstName = (user?.displayName || user?.email || "Grower").split(" ")[0];
    const isHealthy = mlStatus.plantStatus?.toLowerCase().includes("healthy");
    const alertCount = [
        sensors.pH < 5.5 || sensors.pH > 6.5,
        sensors.waterLevel < 40,
        sensors.TDS < 1000 || sensors.TDS > 1800,
        sensors.temperature > 28,
    ].filter(Boolean).length;

    const StatusBadge = ({ label, value, good }: { label: string; value: string; good: boolean }) => (
        <div style={{ background: good ? "#F0FDF8" : "#FEF2F2", border: `1px solid ${good ? "#A7F3D0" : "#FECACA"}`, borderRadius: 14, padding: "16px 20px", display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.6px" }}>{label}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }}
                    style={{ width: 8, height: 8, borderRadius: "50%", background: good ? G : R, flexShrink: 0 }} />
                <span style={{ fontSize: 15, fontWeight: 700, color: good ? "#059669" : "#DC2626" }}>{value}</span>
            </div>
        </div>
    );

    const timeAgo = (d: Date | null) => {
        if (!d) return "Never";
        const s = Math.floor((Date.now() - d.getTime()) / 1000);
        if (s < 5) return "Just now"; if (s < 60) return `${s}s ago`;
        return `${Math.floor(s / 60)}m ago`;
    };

    const rGrid3 = { display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3, minmax(0,1fr))", gap: 14, marginBottom: 20 };
    const rGrid2 = { display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 16 };

    // ─────────────────────────────────────────────────────────────
    return (
        <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "#F9FAFC", fontFamily: "Inter, system-ui, sans-serif" }}>

            {/* ══ DESKTOP SIDEBAR ══ */}
            {!isMobile && (
                <motion.aside
                    animate={{ width: sidebarOpen ? 240 : 72 }}
                    transition={{ duration: 0.28, ease: "easeInOut" }}
                    style={{ background: "#fff", borderRight: "1px solid #F0F0F0", display: "flex", flexDirection: "column", overflow: "hidden", flexShrink: 0, zIndex: 10, boxShadow: "2px 0 12px rgba(0,0,0,0.06)" }}
                >
                    <div style={{ padding: sidebarOpen ? "18px 18px 14px" : "18px 14px 14px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #F5F5F5", minHeight: 68 }}>
                        <Image src="/logo.png" alt="HydroNex" width={34} height={34} style={{ borderRadius: "50%", flexShrink: 0 }} />
                        {sidebarOpen && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.08 }}>
                                <p style={{ fontSize: 15, fontWeight: 800, color: "#111827", margin: 0, lineHeight: 1.2 }}>HydroNex</p>
                                <p style={{ fontSize: 9, color: G, fontWeight: 700, margin: 0, letterSpacing: "1px", textTransform: "uppercase" }}>Dashboard</p>
                            </motion.div>
                        )}
                    </div>

                    <nav style={{ flex: 1, padding: "10px 8px", overflowY: "auto" }}>
                        {navItems.map((item) => {
                            const isActive = activeTab === item.id;
                            const isAlert = item.id === "alerts" && alertCount > 0;
                            return (
                                <motion.button key={item.id} whileHover={{ x: 2 }} whileTap={{ scale: 0.97 }}
                                    onClick={() => setActiveTab(item.id)}
                                    title={!sidebarOpen ? item.label : ""}
                                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 11, padding: sidebarOpen ? "9px 13px" : "9px 14px", borderRadius: 11, border: "none", background: isActive ? "#F0FDF8" : "transparent", borderLeft: isActive ? `3px solid ${G}` : "3px solid transparent", cursor: "pointer", marginBottom: 3, transition: "all 0.15s", justifyContent: sidebarOpen ? "flex-start" : "center" }}
                                >
                                    <span style={{ fontSize: 17, flexShrink: 0, position: "relative" }}>
                                        {item.icon}
                                        {isAlert && <span style={{ position: "absolute", top: -4, right: -4, width: 14, height: 14, borderRadius: "50%", background: R, color: "#fff", fontSize: 8, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{alertCount}</span>}
                                    </span>
                                    {sidebarOpen && (
                                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.04 }}
                                            style={{ fontSize: 12.5, fontWeight: isActive ? 700 : 500, color: isActive ? "#059669" : "#4B5563", whiteSpace: "nowrap" }}>
                                            {item.label}
                                        </motion.span>
                                    )}
                                </motion.button>
                            );
                        })}
                    </nav>

                    <div style={{ borderTop: "1px solid #F5F5F5", padding: "10px 8px" }}>
                        {sidebarOpen && (
                            <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 11px", borderRadius: 10, background: "#F9FAFC", marginBottom: 7 }}>
                                <div style={{ width: 30, height: 30, borderRadius: "50%", background: `linear-gradient(135deg, ${G}, ${T})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                                    {firstName[0].toUpperCase()}
                                </div>
                                <div style={{ overflow: "hidden" }}>
                                    <p style={{ fontSize: 11.5, fontWeight: 700, color: "#111827", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{firstName}</p>
                                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                                        <LiveDot active={dbConnected} />
                                        <p style={{ fontSize: 9.5, color: dbConnected ? G : "#9CA3AF", margin: 0 }}>{dbConnected ? "Live" : "Offline"}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                        <button onClick={() => { signOut(auth); router.push("/login"); }} title="Sign out"
                            style={{ width: "100%", padding: "7px", borderRadius: 10, border: "1px solid #F0F0F0", background: "transparent", fontSize: 12, fontWeight: 600, color: "#6B7280", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: sidebarOpen ? "flex-start" : "center", gap: 8 }}>
                            <span>🚪</span>{sidebarOpen && "Sign Out"}
                        </button>
                    </div>
                </motion.aside>
            )}

            {/* ══ MOBILE BOTTOM SHEET NAV ══ */}
            {isMobile && (
                <MobileNav
                    open={mobileNavOpen} onClose={() => setMobileNavOpen(false)}
                    activeTab={activeTab} setActiveTab={setActiveTab}
                    alertCount={alertCount} user={user} dbConnected={dbConnected}
                    onSignOut={() => { signOut(auth); router.push("/login"); }}
                />
            )}

            {/* ══ MAIN ══ */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

                {/* Header */}
                <header style={{ background: "#fff", borderBottom: "1px solid #F0F0F0", padding: "0 14px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.04)", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                        {isMobile ? (
                            <HamburgerButton open={mobileNavOpen} onClick={() => setMobileNavOpen(p => !p)} />
                        ) : (
                            <button onClick={() => setSidebarOpen(p => !p)}
                                style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#6B7280", padding: 4, flexShrink: 0 }}>
                                {sidebarOpen ? "◀" : "▶"}
                            </button>
                        )}
                        <div style={{ minWidth: 0 }}>
                            <h1 style={{ fontSize: isMobile ? 14 : 17, fontWeight: 800, color: "#111827", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {navItems.find(n => n.id === activeTab)?.icon} {navItems.find(n => n.id === activeTab)?.label}
                            </h1>
                            <p style={{ fontSize: 10, color: "#9CA3AF", margin: 0 }}>
                                Sensors: {timeAgo(lastSensorUpdate)} · ML: {timeAgo(lastMLUpdate)}
                            </p>
                        </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                        {firebaseError && (
                            <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 999, padding: "3px 9px", fontSize: 10, fontWeight: 600, color: "#DC2626" }}>⚠️ DB</div>
                        )}
                        <div style={{ display: "flex", alignItems: "center", gap: 5, background: dbConnected ? "#F0FDF8" : "#FFF7ED", border: `1px solid ${dbConnected ? "#A7F3D0" : "#FED7AA"}`, borderRadius: 999, padding: "4px 10px" }}>
                            <LiveDot active={dbConnected} />
                            <span style={{ fontSize: 10, fontWeight: 700, color: dbConnected ? "#059669" : "#D97706" }}>{dbConnected ? "LIVE" : "MOCK"}</span>
                        </div>
                        {!isMobile && (
                            <div style={{ display: "flex", alignItems: "center", gap: 5, background: mlConnected ? "#F0FDF8" : "#F5F3FF", border: `1px solid ${mlConnected ? "#A7F3D0" : "#DDD6FE"}`, borderRadius: 999, padding: "4px 10px" }}>
                                <LiveDot active={mlConnected} />
                                <span style={{ fontSize: 10, fontWeight: 700, color: mlConnected ? "#059669" : "#7C3AED" }}>{hfConnected ? "HF·ML" : mlConnected ? "ML" : "DEF"}</span>
                            </div>
                        )}
                        {alertCount > 0 && (
                            <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1, repeat: Infinity }}
                                style={{ display: "flex", alignItems: "center", gap: 5, background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 999, padding: "4px 10px", cursor: "pointer" }}
                                onClick={() => { setActiveTab("alerts"); if (isMobile) setMobileNavOpen(false); }}>
                                <span style={{ fontSize: 11 }}>⚠️</span>
                                <span style={{ fontSize: 10, fontWeight: 700, color: "#DC2626" }}>{alertCount}</span>
                            </motion.div>
                        )}
                    </div>
                </header>

                {/* Content */}
                <main style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: isMobile ? "14px 12px" : "22px 26px", WebkitOverflowScrolling: "touch" }}>

                    {firebaseError && (
                        <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 12, padding: "10px 14px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
                            <span>⚠️</span>
                            <div>
                                <p style={{ fontSize: 12, fontWeight: 700, color: "#DC2626", margin: "0 0 2px" }}>Firebase Connection Issue</p>
                                <p style={{ fontSize: 11, color: "#6B7280", margin: 0 }}>Using fallback data. Check Firebase rules and database path.</p>
                            </div>
                        </div>
                    )}

                    {/* ══ OVERVIEW ══ */}
                    {activeTab === "overview" && (
                        <div>
                            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 20 }}>
                                <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, color: "#111827", margin: "0 0 3px" }}>Good morning, {firstName}! 🌱</h2>
                                <p style={{ fontSize: 13, color: "#6B7280", margin: 0 }}>
                                    Your farm is running. Here's today's overview.
                                    {dbConnected && <span style={{ marginLeft: 8, fontSize: 11, color: G, fontWeight: 600 }}>● Receiving live data</span>}
                                </p>
                            </motion.div>

                            {/* 5 sensor cards — no humidity */}
                            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(5, minmax(0,1fr))", gap: 14, marginBottom: 20 }}>
                                {[
                                    { key: "pH",          label: "pH Level",       value: sensors.pH,          unit: "",     icon: "/nutrient-ai.gif",        target: "5.5–6.5" },
                                    { key: "TDS",         label: "TDS / Nutrients",value: sensors.TDS,         unit: " ppm", icon: "/recirculation.png",      target: "1200–1800 ppm" },
                                    { key: "temperature", label: "Water Temp",     value: sensors.temperature, unit: "°C",   icon: "/Water_Temp-0_5x.png",    target: "18–28°C" },
                                    { key: "waterLevel",  label: "Water Level",    value: sensors.waterLevel,  unit: "%",    icon: "/water-level.png",        target: "≥ 40%" },
                                    { key: "turbidity",   label: "Turbidity",      value: sensors.turbidity,   unit: " NTU", icon: "/Roots-0_5x.png",         target: "< 10 NTU" },
                                ].map((s, i) => {
                                    const st = getStatus(s.key, s.value as number);
                                    return (
                                        <motion.div key={s.key} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                                            style={{ background: "#fff", borderRadius: 14, padding: isMobile ? "12px 14px" : "16px 18px", border: `1px solid ${st === "warn" ? "#FED7AA" : "rgba(62,213,152,0.15)"}`, boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
                                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                                                <span style={{ fontSize: isMobile ? 10 : 11, fontWeight: 600, color: "#6B7280" }}>{s.label}</span>
                                                <div style={{ width: isMobile ? 30 : 36, height: isMobile ? 30 : 36, borderRadius: 9, background: st === "warn" ? "#FFF7ED" : "#F0FDF8", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                                                    <Image src={s.icon} alt={s.label} width={isMobile ? 20 : 26} height={isMobile ? 20 : 26} style={{ objectFit: "contain" }} />
                                                </div>
                                            </div>
                                            <AnimatePresence mode="wait">
                                                <motion.p key={s.value as number} initial={{ scale: 1.1, opacity: 0.5 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
                                                    style={{ fontSize: isMobile ? 22 : 26, fontWeight: 800, color: st === "warn" ? "#EA580C" : G, margin: "0 0 4px", letterSpacing: "-0.5px" }}>
                                                    {s.value}{s.unit}
                                                </motion.p>
                                            </AnimatePresence>
                                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                                <span style={{ fontSize: isMobile ? 9 : 10, color: "#9CA3AF" }}>{s.target}</span>
                                                <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 999, background: st === "warn" ? "#FEF2F2" : "#F0FDF8", color: st === "warn" ? R : "#059669" }}>
                                                    {st === "warn" ? "⚠" : "✓"}
                                                </span>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            <div style={rGrid2}>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid rgba(62,213,152,0.15)", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
                                    <h3 style={{ fontSize: 13, fontWeight: 700, color: "#111827", margin: "0 0 14px" }}>⚡ System Controls</h3>
                                    {[
                                        { label: "Water Pump",  state: sensors.pumpStatus,  icon: "/Irrigation-continue-0_5x.png", toggle: togglePump },
                                        { label: "Grow Lights", state: sensors.lightStatus, icon: "/light_control.png",            toggle: toggleLight },
                                    ].map((ctrl, i) => (
                                        <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                                            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                                                <div style={{ width: 30, height: 30, borderRadius: 8, background: "#F9FAFC", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                    <Image src={ctrl.icon} alt={ctrl.label} width={20} height={20} style={{ objectFit: "contain" }} />
                                                </div>
                                                <span style={{ fontSize: 12.5, fontWeight: 600, color: "#374151" }}>{ctrl.label}</span>
                                            </div>
                                            <button onClick={ctrl.toggle}
                                                style={{ width: 42, height: 23, borderRadius: 999, background: ctrl.state ? G : "#E5E7EB", position: "relative", border: "none", cursor: "pointer", boxShadow: ctrl.state ? "0 0 8px rgba(62,213,152,0.4)" : "none", transition: "all 0.3s" }}>
                                                <motion.div animate={{ left: ctrl.state ? 21 : 3 }} transition={{ duration: 0.3 }}
                                                    style={{ width: 17, height: 17, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, boxShadow: "0 1px 4px rgba(0,0,0,0.15)" }} />
                                            </button>
                                        </div>
                                    ))}
                                    <div style={{ background: needsWater ? "#FFF7ED" : "#F0FDF8", border: `1px solid ${needsWater ? "#FED7AA" : "#A7F3D0"}`, borderRadius: 10, padding: "9px 12px", marginTop: 4 }}>
                                        <p style={{ fontSize: 11, fontWeight: 700, color: needsWater ? "#EA580C" : "#059669", margin: 0 }}>
                                            {needsWater ? "⚠ Attention needed" : "✓ System healthy"}
                                        </p>
                                    </div>
                                </div>

                                <div style={{ background: "linear-gradient(135deg, #F0FDF8 0%, #ECFDF5 100%)", borderRadius: 14, padding: 18, border: `1px solid ${isHealthy ? "rgba(62,213,152,0.2)" : "rgba(239,68,68,0.2)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 10px rgba(0,0,0,0.04)", cursor: "pointer", minHeight: 180 }}
                                    onClick={() => setActiveTab("status")}>
                                    <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
                                        <Image src={isHealthy ? "/download.png" : "/ChatGPT_Image_Mar_24__2026__07_58_46_PM.png"} alt="Plant status" width={isMobile ? 90 : 120} height={isMobile ? 90 : 120} style={{ objectFit: "contain", filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.15))" }} />
                                    </motion.div>
                                    <p style={{ fontSize: 13, fontWeight: 700, color: isHealthy ? "#059669" : R, margin: "8px 0 2px", textAlign: "center" }}>
                                        {isHealthy ? "🌸 Plant is Healthy" : "🥀 Needs Attention"}
                                    </p>
                                    <p style={{ fontSize: 10.5, color: "#6B7280", margin: 0 }}>
                                        {hfConnected ? "● HuggingFace ML" : mlConnected ? "● ML live" : "● Tap for details"}
                                    </p>
                                </div>
                            </div>

                            <div style={{ marginTop: 14, background: "#fff", borderRadius: 14, padding: 18, border: "1px solid rgba(62,213,152,0.15)", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
                                <h3 style={{ fontSize: 13, fontWeight: 700, color: "#111827", margin: "0 0 14px" }}>📊 Today's Summary</h3>
                                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)", gap: 10 }}>
                                    {[
                                        { label: "pH",    value: sensors.pH.toString(),          unit: "",    color: G },
                                        { label: "TDS",   value: sensors.TDS.toString(),         unit: "ppm", color: T },
                                        { label: "Water", value: sensors.waterLevel.toString(),  unit: "%",   color: B },
                                        { label: "Temp",  value: sensors.temperature.toString(), unit: "°C",  color: O },
                                    ].map((s, i) => (
                                        <div key={i} style={{ textAlign: "center", padding: "10px 6px", borderRadius: 10, background: "#F9FAFC" }}>
                                            <p style={{ fontSize: 10, color: "#9CA3AF", margin: "0 0 4px" }}>{s.label}</p>
                                            <AnimatePresence mode="wait">
                                                <motion.p key={s.value} initial={{ opacity: 0.5, y: -3 }} animate={{ opacity: 1, y: 0 }}
                                                    style={{ fontSize: isMobile ? 16 : 18, fontWeight: 800, color: s.color, margin: 0 }}>
                                                    {s.value}<span style={{ fontSize: 10, color: "#9CA3AF" }}> {s.unit}</span>
                                                </motion.p>
                                            </AnimatePresence>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ══ PLANT STATUS ══ */}
                    {activeTab === "status" && (
                        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4, flexWrap: "wrap", gap: 8 }}>
                                <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, color: "#111827", margin: 0 }}>🌸 Plant Status</h2>
                                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                                    <LiveDot active={mlConnected} />
                                    <span style={{ fontSize: 11.5, fontWeight: 600, color: mlConnected ? "#059669" : "#6B7280" }}>
                                        {hfConnected ? `HuggingFace ML · ${timeAgo(lastMLUpdate)}` : mlConnected ? `ML live · ${timeAgo(lastMLUpdate)}` : "Default predictions"}
                                    </span>
                                </div>
                            </div>
                            <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 20px" }}>Real-time ML classifier output</p>

                            <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: 24, marginBottom: 20, background: "#fff", borderRadius: 18, padding: isMobile ? 18 : 26, border: `2px solid ${isHealthy ? "rgba(62,213,152,0.3)" : "rgba(239,68,68,0.3)"}`, boxShadow: "0 4px 20px rgba(0,0,0,0.06)", alignItems: "center" }}>
                                <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}>
                                    <Image src={isHealthy ? "/ChatGPT_Image_Mar_24__2026__08_01_11_PM__1_.png" : "/ChatGPT_Image_Mar_24__2026__07_58_46_PM.png"} alt="Plant" width={isMobile ? 130 : 200} height={isMobile ? 130 : 200} style={{ objectFit: "contain", filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.15))" }} />
                                </motion.div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
                                        <motion.div animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }} transition={{ duration: 2, repeat: Infinity }}
                                            style={{ width: 13, height: 13, borderRadius: "50%", background: isHealthy ? G : R }} />
                                        <h3 style={{ fontSize: isMobile ? 20 : 26, fontWeight: 800, color: isHealthy ? "#059669" : "#DC2626", margin: 0 }}>{mlStatus.plantStatus}</h3>
                                        <span style={{ fontSize: 10, padding: "3px 9px", borderRadius: 999, background: hfConnected ? "#EDE9FE" : mlConnected ? "#F0FDF8" : "#FFF7ED", color: hfConnected ? "#7C3AED" : mlConnected ? "#059669" : "#D97706", fontWeight: 700, border: `1px solid ${hfConnected ? "#DDD6FE" : mlConnected ? "#A7F3D0" : "#FED7AA"}` }}>
                                            {hfConnected ? "● HuggingFace" : mlConnected ? "● Firebase ML" : "● Default"}
                                        </span>
                                    </div>
                                    <p style={{ fontSize: isMobile ? 12.5 : 14, color: "#374151", margin: "0 0 16px", lineHeight: 1.65 }}>
                                        {isHealthy ? "Your plant is thriving. All growing conditions are within optimal range. Continue current care routine." : "Your plant needs attention. One or more growing conditions are outside the optimal range. Check the sensor readings below."}
                                    </p>
                                </div>
                            </div>

                            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(2, 1fr)", gap: 12, marginBottom: 20 }}>
                                <StatusBadge label="Plant Status"         value={mlStatus.plantStatus}          good={mlStatus.plantStatus?.toLowerCase().includes("healthy")} />
                                <StatusBadge label="Water Quality"        value={mlStatus.waterQuality}         good={mlStatus.waterQuality?.toLowerCase().includes("good")} />
                                <StatusBadge label="Temperature Condition"value={mlStatus.temperatureCondition} good={mlStatus.temperatureCondition?.toLowerCase().includes("optimal")} />
                                <StatusBadge label="Tank Status"          value={mlStatus.tankStatus}           good={!mlStatus.tankStatus?.toLowerCase().includes("empty") && !mlStatus.tankStatus?.toLowerCase().includes("low")} />
                            </div>

                            <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid rgba(62,213,152,0.15)" }}>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 6 }}>
                                    <h3 style={{ fontSize: 13, fontWeight: 700, color: "#111827", margin: 0 }}>📡 Live Sensor Readings</h3>
                                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                                        <LiveDot active={dbConnected} /><span style={{ fontSize: 10.5, color: "#6B7280" }}>updated {timeAgo(lastSensorUpdate)}</span>
                                    </div>
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(3, 1fr)", gap: 10 }}>
                                    {[
                                        { label: "pH",        value: `${sensors.pH}`,           good: getStatus("pH", sensors.pH) === "ok" },
                                        { label: "TDS",       value: `${sensors.TDS} ppm`,       good: getStatus("TDS", sensors.TDS) === "ok" },
                                        { label: "Temp",      value: `${sensors.temperature}°C`, good: getStatus("temperature", sensors.temperature) === "ok" },
                                        { label: "Water",     value: `${sensors.waterLevel}%`,   good: getStatus("waterLevel", sensors.waterLevel) === "ok" },
                                        { label: "Turbidity", value: `${sensors.turbidity} NTU`, good: getStatus("turbidity", sensors.turbidity) === "ok" },
                                        { label: "EC",        value: `${sensors.ec ?? 1.8} mS/cm`, good: true },
                                    ].map((s, i) => (
                                        <motion.div key={i} whileHover={{ scale: 1.02 }}
                                            style={{ background: s.good ? "#F0FDF8" : "#FEF2F2", borderRadius: 10, padding: "9px 12px", border: `1px solid ${s.good ? "#A7F3D0" : "#FECACA"}` }}>
                                            <p style={{ fontSize: 10.5, color: "#6B7280", margin: "0 0 3px" }}>{s.label}</p>
                                            <AnimatePresence mode="wait">
                                                <motion.p key={s.value} initial={{ opacity: 0.5 }} animate={{ opacity: 1 }}
                                                    style={{ fontSize: isMobile ? 13 : 15, fontWeight: 700, color: s.good ? "#059669" : "#DC2626", margin: 0 }}>
                                                    {s.value}
                                                </motion.p>
                                            </AnimatePresence>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ══ NUTRIENTS ══ */}
                    {activeTab === "nutrients" && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, margin: "0 0 18px" }}>🧪 Nutrient Management</h2>
                            <div style={rGrid2}>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 22, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 18 }}>
                                        <Image src="/nutrient-ai.gif" alt="pH" width={44} height={44} style={{ objectFit: "contain" }} />
                                        <div><h3 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>pH Level</h3><p style={{ fontSize: 11.5, color: "#6B7280", margin: 0 }}>Optimal: 5.5–6.5</p></div>
                                    </div>
                                    <AnimatePresence mode="wait">
                                        <motion.p key={sensors.pH} initial={{ scale: 1.1, opacity: 0.5 }} animate={{ scale: 1, opacity: 1 }}
                                            style={{ fontSize: 44, fontWeight: 800, color: G, margin: "0 0 8px", letterSpacing: "-2px" }}>{sensors.pH}</motion.p>
                                    </AnimatePresence>
                                    <div style={{ background: "#F3F4F6", borderRadius: 999, height: 7, overflow: "hidden" }}>
                                        <motion.div animate={{ width: `${((sensors.pH - 5) / 3) * 100}%` }} transition={{ duration: 0.5 }}
                                            style={{ height: "100%", background: `linear-gradient(90deg, ${G}, ${T})`, borderRadius: 999 }} />
                                    </div>
                                </div>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 22, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 18 }}>
                                        <Image src="/recirculation.png" alt="TDS" width={44} height={44} style={{ objectFit: "contain" }} />
                                        <div><h3 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>TDS / EC</h3><p style={{ fontSize: 11.5, color: "#6B7280", margin: 0 }}>Optimal: 1200–1800 ppm</p></div>
                                    </div>
                                    <AnimatePresence mode="wait">
                                        <motion.p key={sensors.TDS} initial={{ scale: 1.1, opacity: 0.5 }} animate={{ scale: 1, opacity: 1 }}
                                            style={{ fontSize: 44, fontWeight: 800, color: T, margin: "0 0 8px", letterSpacing: "-2px" }}>
                                            {sensors.TDS}<span style={{ fontSize: 17, color: "#9CA3AF" }}> ppm</span>
                                        </motion.p>
                                    </AnimatePresence>
                                    <div style={{ background: "#F3F4F6", borderRadius: 999, height: 7, overflow: "hidden" }}>
                                        <motion.div animate={{ width: `${(sensors.TDS / 2000) * 100}%` }} transition={{ duration: 0.5 }}
                                            style={{ height: "100%", background: `linear-gradient(90deg, ${T}, ${G})`, borderRadius: 999 }} />
                                    </div>
                                </div>
                                <div style={{ gridColumn: isMobile ? "span 1" : "span 2", background: "#F0FDF8", borderRadius: 14, padding: 18, border: "1px solid rgba(62,213,152,0.2)" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 11, flexWrap: "wrap" }}>
                                        <Image src="/Calibration-0_75x.png" alt="Cal" width={40} height={40} style={{ objectFit: "contain" }} />
                                        <div>
                                            <h3 style={{ fontSize: 13.5, fontWeight: 700, margin: "0 0 2px" }}>Nutrient Controller</h3>
                                            <p style={{ fontSize: 12.5, color: "#374151", margin: 0 }}>All dosing systems operational. EC: {sensors.ec ?? 1.8} mS/cm</p>
                                        </div>
                                        <span style={{ marginLeft: "auto", background: "#D1FAE5", color: "#065F46", fontSize: 11.5, fontWeight: 700, padding: "4px 13px", borderRadius: 999 }}>● Online</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ══ WATER ══ */}
                    {activeTab === "water" && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, margin: "0 0 18px" }}>💧 Water System</h2>
                            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "1fr 1fr 1fr", gap: 14 }}>
                                {[
                                    { label: "Water Level", value: sensors.waterLevel, unit: "%",    icon: "/water-level.png",      color: B },
                                    { label: "Water Temp",  value: sensors.temperature, unit: "°C",  icon: "/Water_Temp-0_5x.png",  color: O },
                                    { label: "Turbidity",   value: sensors.turbidity,  unit: " NTU", icon: "/Roots-0_5x.png",       color: P },
                                ].map((s, i) => (
                                    <div key={i} style={{ background: "#fff", borderRadius: 14, padding: isMobile ? 14 : 20, border: "1px solid rgba(62,213,152,0.15)" }}>
                                        <Image src={s.icon} alt={s.label} width={40} height={40} style={{ objectFit: "contain", marginBottom: 10 }} />
                                        <p style={{ fontSize: 11.5, color: "#6B7280", margin: "0 0 5px" }}>{s.label}</p>
                                        <AnimatePresence mode="wait">
                                            <motion.p key={s.value} initial={{ opacity: 0.5 }} animate={{ opacity: 1 }}
                                                style={{ fontSize: isMobile ? 24 : 32, fontWeight: 800, color: s.color, margin: "0 0 8px", letterSpacing: "-0.5px" }}>
                                                {s.value}{s.unit}
                                            </motion.p>
                                        </AnimatePresence>
                                        <div style={{ background: "#F3F4F6", borderRadius: 999, height: 5 }}>
                                            <motion.div animate={{ width: `${Math.min(100, Math.max(0, (s.value as number / 100) * 100))}%` }} transition={{ duration: 0.5 }}
                                                style={{ height: "100%", background: s.color, borderRadius: 999 }} />
                                        </div>
                                    </div>
                                ))}
                                <div style={{ gridColumn: isMobile ? "span 2" : "span 3", background: "#fff", borderRadius: 14, padding: 20, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                                        <Image src="/recirculation.png" alt="Recirc" width={50} height={50} style={{ objectFit: "contain" }} />
                                        <div>
                                            <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 3px" }}>Recirculation System</h3>
                                            <p style={{ fontSize: 12.5, color: "#6B7280", margin: 0 }}>Closed-loop active. Flow: {sensors.flowRate || 2.4} L/min. Capacity: 200L.</p>
                                        </div>
                                        <span style={{ marginLeft: "auto", background: "#D1FAE5", color: "#065F46", fontSize: 11.5, fontWeight: 700, padding: "5px 14px", borderRadius: 999 }}>Active ✓</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ══ CLIMATE ══ */}
                    {activeTab === "climate" && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, margin: "0 0 18px" }}>🌡️ Climate Control</h2>
                            <div style={rGrid2}>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 22, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 14 }}>
                                        <Image src="/light_control.png" alt="Light" width={48} height={48} style={{ objectFit: "contain" }} />
                                        <div><h3 style={{ fontSize: 14, fontWeight: 700, margin: 0 }}>Light Control</h3><p style={{ fontSize: 11.5, color: "#6B7280", margin: 0 }}>LED grow lights</p></div>
                                    </div>
                                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 7 }}>
                                        <p style={{ fontSize: 40, fontWeight: 800, color: sensors.lightStatus ? O : "#9CA3AF", margin: 0 }}>{sensors.lightStatus ? "ON" : "OFF"}</p>
                                        <button onClick={toggleLight}
                                            style={{ width: 50, height: 27, borderRadius: 999, background: sensors.lightStatus ? G : "#E5E7EB", position: "relative", border: "none", cursor: "pointer", transition: "all 0.3s" }}>
                                            <motion.div animate={{ left: sensors.lightStatus ? 26 : 3 }} transition={{ duration: 0.3 }}
                                                style={{ width: 21, height: 21, borderRadius: "50%", background: "#fff", position: "absolute", top: 3 }} />
                                        </button>
                                    </div>
                                    <p style={{ fontSize: 11.5, color: "#6B7280" }}>Schedule: 06:00–22:00</p>
                                </div>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 22, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 14 }}>
                                        <Image src="/Water_Temp-0_5x.png" alt="Temp" width={48} height={48} style={{ objectFit: "contain" }} />
                                        <div><h3 style={{ fontSize: 14, fontWeight: 700, margin: 0 }}>Temperature</h3><p style={{ fontSize: 11.5, color: "#6B7280", margin: 0 }}>Optimal: 18–28°C</p></div>
                                    </div>
                                    <AnimatePresence mode="wait">
                                        <motion.p key={sensors.temperature} initial={{ opacity: 0.5 }} animate={{ opacity: 1 }}
                                            style={{ fontSize: 40, fontWeight: 800, color: O, margin: "0 0 4px" }}>
                                            {sensors.temperature}<span style={{ fontSize: 18, color: "#9CA3AF" }}>°C</span>
                                        </motion.p>
                                    </AnimatePresence>
                                    <p style={{ fontSize: 11.5, color: "#6B7280" }}>Current reading from sensor</p>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ══ IRRIGATION ══ */}
                    {activeTab === "irrigation" && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, margin: "0 0 18px" }}>🚿 Irrigation</h2>
                            <div style={rGrid2}>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 22, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <Image src="/Irrigation-continue-0_5x.png" alt="Pump" width={60} height={60} style={{ objectFit: "contain", marginBottom: 10 }} />
                                    <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 7px" }}>Water Pump</h3>
                                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                                        <button onClick={togglePump}
                                            style={{ width: 50, height: 27, borderRadius: 999, background: sensors.pumpStatus ? G : "#E5E7EB", position: "relative", border: "none", cursor: "pointer", transition: "all 0.3s" }}>
                                            <motion.div animate={{ left: sensors.pumpStatus ? 26 : 3 }} transition={{ duration: 0.3 }}
                                                style={{ width: 21, height: 21, borderRadius: "50%", background: "#fff", position: "absolute", top: 3 }} />
                                        </button>
                                        <span style={{ fontSize: 13.5, fontWeight: 700, color: sensors.pumpStatus ? "#059669" : "#9CA3AF" }}>{sensors.pumpStatus ? "Running" : "Standby"}</span>
                                    </div>
                                    <p style={{ fontSize: 12.5, color: "#6B7280", margin: 0 }}>Flow: {sensors.flowRate || 2.4} L/min · Daily: 24.6L</p>
                                </div>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 22, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <Image src="/Roots-0_5x.png" alt="Roots" width={60} height={60} style={{ objectFit: "contain", marginBottom: 10 }} />
                                    <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 7px" }}>Root Zone</h3>
                                    <AnimatePresence mode="wait">
                                        <motion.p key={sensors.turbidity} initial={{ opacity: 0.5 }} animate={{ opacity: 1 }}
                                            style={{ fontSize: 40, fontWeight: 800, color: P, margin: "0 0 4px" }}>
                                            {sensors.turbidity} <span style={{ fontSize: 16, color: "#9CA3AF" }}>NTU</span>
                                        </motion.p>
                                    </AnimatePresence>
                                    <p style={{ fontSize: 11.5, color: "#6B7280" }}>Optimal below 10 NTU</p>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ══ CHARTS ══ */}
                    {activeTab === "charts" && (
                        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                            <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, color: "#111827", margin: "0 0 4px" }}>📊 Charts & Analytics</h2>
                            <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 20px" }}>
                                Live sensor trends — {dbConnected ? <span style={{ color: G, fontWeight: 600 }}>● {history.length} real data points</span> : "mock data"}
                            </p>
                            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 14, marginBottom: 14 }}>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <p style={{ fontSize: 12.5, fontWeight: 700, color: "#374151", margin: "0 0 12px" }}>📈 pH Trend</p>
                                    <ResponsiveContainer width="100%" height={isMobile ? 160 : 190}>
                                        <AreaChart data={history} margin={{ top: 4, right: 6, left: -22, bottom: 0 }}>
                                            <defs><linearGradient id="gPH" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={G} stopOpacity={0.3} /><stop offset="95%" stopColor={G} stopOpacity={0} /></linearGradient></defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                                            <XAxis dataKey="time" tick={{ fontSize: 8, fill: "#9CA3AF" }} interval="preserveStartEnd" />
                                            <YAxis domain={[5, 7]} tick={{ fontSize: 8, fill: "#9CA3AF" }} />
                                            <Tooltip contentStyle={ttStyle} />
                                            <Area type="monotone" dataKey="pH" stroke={G} fill="url(#gPH)" strokeWidth={2} dot={false} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <p style={{ fontSize: 12.5, fontWeight: 700, color: "#374151", margin: "0 0 12px" }}>📊 TDS (ppm)</p>
                                    <ResponsiveContainer width="100%" height={isMobile ? 160 : 190}>
                                        <BarChart data={history.slice(-12)} margin={{ top: 4, right: 6, left: -22, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                                            <XAxis dataKey="time" tick={{ fontSize: 8, fill: "#9CA3AF" }} interval={2} />
                                            <YAxis domain={[1000, 2000]} tick={{ fontSize: 8, fill: "#9CA3AF" }} />
                                            <Tooltip contentStyle={ttStyle} />
                                            <Bar dataKey="TDS" fill={T} radius={[4, 4, 0, 0]} name="TDS ppm" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "2fr 1fr", gap: 14, marginBottom: 14 }}>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    {/* Temperature only — humidity removed */}
                                    <p style={{ fontSize: 12.5, fontWeight: 700, color: "#374151", margin: "0 0 12px" }}>🌡️ Temperature Trend</p>
                                    <ResponsiveContainer width="100%" height={isMobile ? 160 : 190}>
                                        <LineChart data={history} margin={{ top: 4, right: 6, left: -22, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                                            <XAxis dataKey="time" tick={{ fontSize: 8, fill: "#9CA3AF" }} interval="preserveStartEnd" />
                                            <YAxis tick={{ fontSize: 8, fill: "#9CA3AF" }} />
                                            <Tooltip contentStyle={ttStyle} />
                                            <Line type="monotone" dataKey="temperature" stroke={O} strokeWidth={2} dot={false} name="Temp °C" />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <p style={{ fontSize: 12.5, fontWeight: 700, color: "#374151", margin: "0 0 6px" }}>💧 Water Level</p>
                                    <ResponsiveContainer width="100%" height={isMobile ? 160 : 190}>
                                        <PieChart>
                                            <Pie data={[{ value: sensors.waterLevel }, { value: Math.max(0, 100 - sensors.waterLevel) }]} cx="50%" cy="50%" innerRadius={50} outerRadius={70} startAngle={90} endAngle={-270} dataKey="value" strokeWidth={0}>
                                                <Cell fill={sensors.waterLevel < 40 ? R : G} />
                                                <Cell fill="#F3F4F6" />
                                            </Pie>
                                            <text x="50%" y="48%" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 20, fontWeight: 800, fill: sensors.waterLevel < 40 ? R : G }}>{sensors.waterLevel}%</text>
                                            <text x="50%" y="60%" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: 9, fill: "#9CA3AF" }}>Water Level</text>
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                            <div style={rGrid2}>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <p style={{ fontSize: 12.5, fontWeight: 700, color: "#374151", margin: "0 0 12px" }}>🌊 Turbidity (NTU)</p>
                                    <ResponsiveContainer width="100%" height={isMobile ? 140 : 170}>
                                        <AreaChart data={history} margin={{ top: 4, right: 6, left: -22, bottom: 0 }}>
                                            <defs><linearGradient id="gTurb" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={P} stopOpacity={0.3} /><stop offset="95%" stopColor={P} stopOpacity={0} /></linearGradient></defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                                            <XAxis dataKey="time" tick={{ fontSize: 8, fill: "#9CA3AF" }} interval="preserveStartEnd" />
                                            <YAxis domain={[0, 10]} tick={{ fontSize: 8, fill: "#9CA3AF" }} />
                                            <Tooltip contentStyle={ttStyle} />
                                            <Area type="monotone" dataKey="turbidity" stroke={P} fill="url(#gTurb)" strokeWidth={2} dot={false} name="NTU" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                                <div style={{ background: "#fff", borderRadius: 14, padding: 18, border: "1px solid rgba(62,213,152,0.15)" }}>
                                    <p style={{ fontSize: 12.5, fontWeight: 700, color: "#374151", margin: "0 0 12px" }}>📡 Sensor Health</p>
                                    <ResponsiveContainer width="100%" height={isMobile ? 140 : 170}>
                                        <RadialBarChart cx="50%" cy="50%" innerRadius={16} outerRadius={72}
                                            data={[
                                                { name: "pH",    value: Math.round((sensors.pH / 7) * 100),          fill: G },
                                                { name: "TDS",   value: Math.round((sensors.TDS / 2000) * 100),      fill: T },
                                                { name: "Temp",  value: Math.round((sensors.temperature / 40) * 100), fill: O },
                                                { name: "Water", value: sensors.waterLevel,                          fill: B },
                                            ]}>
                                            <RadialBar dataKey="value" cornerRadius={5} background={{ fill: "#F3F4F6" }} />
                                            <Tooltip contentStyle={ttStyle} formatter={(v: any) => `${v}%`} />
                                            <Legend wrapperStyle={{ fontSize: 9 }} />
                                        </RadialBarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* ══ WEATHER ══ */}
                    {activeTab === "weather" && (
                        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
                                <div>
                                    <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, color: "#111827", margin: "0 0 3px" }}>🌤️ Weather</h2>
                                    <p style={{ fontSize: 12.5, color: "#6B7280", margin: 0 }}>
                                        {weather ? `${weather.city}, ${weather.country}` : "Requesting your location…"}
                                    </p>
                                </div>
                                <button onClick={refreshWeather} disabled={weatherLoading}
                                    style={{ padding: "8px 18px", borderRadius: 999, background: G, color: "#fff", border: "none", fontWeight: 700, fontSize: 12.5, cursor: weatherLoading ? "not-allowed" : "pointer", opacity: weatherLoading ? 0.6 : 1, display: "flex", alignItems: "center", gap: 7 }}>
                                    <motion.span animate={weatherLoading ? { rotate: 360 } : { rotate: 0 }} transition={{ duration: 0.8, repeat: weatherLoading ? Infinity : 0, ease: "linear" }}>🔄</motion.span>
                                    {weatherLoading ? "Loading…" : "Refresh"}
                                </button>
                            </div>

                            {locationStatus === "blocked" && (
                                <div style={{ background: "#FFF7ED", border: "1px solid #FED7AA", borderRadius: 14, padding: "18px 20px", marginBottom: 16 }}>
                                    <p style={{ fontSize: 14, fontWeight: 700, color: "#EA580C", margin: "0 0 6px" }}>📍 Location Access Blocked</p>
                                    <p style={{ fontSize: 13, color: "#374151", margin: "0 0 10px" }}>Enable location in your browser settings then try again.</p>
                                    <button onClick={requestLocationAndFetch} style={{ padding: "8px 16px", borderRadius: 999, background: O, color: "#fff", border: "none", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>Try Again</button>
                                </div>
                            )}

                            {weatherLoading && (
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 180 }}>
                                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                        style={{ width: 34, height: 34, border: "3px solid #E5E7EB", borderTopColor: G, borderRadius: "50%" }} />
                                </div>
                            )}

                            {weatherError && (
                                <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 12, padding: "14px 18px", marginBottom: 14 }}>
                                    <p style={{ fontSize: 13, color: "#DC2626", margin: 0 }}>⚠️ {weatherError}</p>
                                </div>
                            )}

                            {weather && !weatherLoading && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                    <div style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", borderRadius: 18, padding: isMobile ? "18px 20px" : "26px 30px", marginBottom: 18, color: "#fff", boxShadow: "0 8px 32px rgba(102,126,234,0.35)" }}>
                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                                            <div>
                                                <p style={{ fontSize: 11.5, margin: "0 0 3px", opacity: 0.8, textTransform: "uppercase", letterSpacing: "1px" }}>{weather.city}, {weather.country}</p>
                                                <motion.p key={weather.temp} initial={{ scale: 1.05 }} animate={{ scale: 1 }}
                                                    style={{ fontSize: isMobile ? 44 : 64, fontWeight: 800, margin: "0 0 3px", letterSpacing: "-3px" }}>{weather.temp}°C</motion.p>
                                                <p style={{ fontSize: isMobile ? 13 : 16, fontWeight: 600, margin: "0 0 6px", textTransform: "capitalize" }}>{weather.description}</p>
                                                <p style={{ fontSize: 12.5, margin: 0, opacity: 0.75 }}>Feels like {weather.feelsLike}°C</p>
                                            </div>
                                            <img src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`} alt="weather icon" style={{ width: isMobile ? 72 : 90, height: isMobile ? 72 : 90 }} />
                                        </div>
                                    </div>
                                    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : "repeat(3, 1fr)", gap: 12, marginBottom: 18 }}>
                                        {[
                                            { label: "Humidity",   value: `${weather.humidity}%`,                                    icon: "💧", color: B },
                                            { label: "Wind",       value: `${weather.windSpeed} m/s`,                                icon: "💨", color: T },
                                            { label: "Pressure",   value: `${weather.pressure} hPa`,                                icon: "🔵", color: P },
                                            { label: "Visibility", value: `${weather.visibility} km`,                               icon: "👁️", color: G },
                                            { label: "UV Index",   value: weather.uvIndex?.toString() ?? "—",                      icon: "☀️", color: O },
                                            { label: "Cloud Cover",value: `${weather.cloudiness ?? 0}%`,                           icon: "☁️", color: "#94A3B8" },
                                            { label: "Dew Point",  value: weather.dewPoint ? `${weather.dewPoint}°C` : "—",       icon: "🌡️", color: "#6EE7B7" },
                                            { label: "Sunrise",    value: weather.sunrise,                                          icon: "🌅", color: O },
                                            { label: "Sunset",     value: weather.sunset,                                          icon: "🌇", color: "#F97316" },
                                        ].map((w, i) => (
                                            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                                style={{ background: "#fff", borderRadius: 13, padding: isMobile ? 13 : 17, border: "1px solid rgba(62,213,152,0.15)" }}>
                                                <div style={{ fontSize: 22, marginBottom: 6 }}>{w.icon}</div>
                                                <p style={{ fontSize: 11, color: "#6B7280", margin: "0 0 3px" }}>{w.label}</p>
                                                <p style={{ fontSize: isMobile ? 14 : 18, fontWeight: 700, color: w.color, margin: 0 }}>{w.value}</p>
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {!weather && !weatherLoading && !weatherError && locationStatus === "idle" && (
                                <div style={{ textAlign: "center", padding: "50px 20px" }}>
                                    <p style={{ fontSize: 44, margin: "0 0 10px" }}>📍</p>
                                    <p style={{ fontSize: 16, fontWeight: 700, color: "#374151", margin: "0 0 6px" }}>Allow Location Access</p>
                                    <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 16px" }}>We need your location to show accurate local weather data.</p>
                                    <button onClick={requestLocationAndFetch}
                                        style={{ padding: "10px 24px", borderRadius: 999, background: G, color: "#fff", border: "none", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                                        📍 Use My Location
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* ══ ALERTS ══ */}
                    {activeTab === "alerts" && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, margin: "0 0 18px" }}>🔔 Alerts & Notifications</h2>
                            {alertCount === 0 ? (
                                <div style={{ background: "#F0FDF8", borderRadius: 14, padding: 36, textAlign: "center", border: "1px solid rgba(62,213,152,0.2)" }}>
                                    <p style={{ fontSize: 44, margin: "0 0 10px" }}>✅</p>
                                    <h3 style={{ fontSize: 17, fontWeight: 700, color: "#059669", margin: "0 0 5px" }}>All Clear!</h3>
                                    <p style={{ fontSize: 13.5, color: "#6B7280", margin: 0 }}>All parameters are within optimal range.</p>
                                </div>
                            ) : (
                                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                    {[
                                        { cond: sensors.pH < 5.5 || sensors.pH > 6.5,    msg: `pH is ${sensors.pH} — outside optimal 5.5–6.5 range. Adjust nutrient solution.`,       sev: "high" },
                                        { cond: sensors.waterLevel < 40,                  msg: `Water level ${sensors.waterLevel}% — refill tank immediately.`,                          sev: "high" },
                                        { cond: sensors.TDS < 1000 || sensors.TDS > 1800, msg: `TDS ${sensors.TDS} ppm — check and adjust nutrient concentration.`,                     sev: "medium" },
                                        { cond: sensors.temperature > 28,                 msg: `Temperature ${sensors.temperature}°C — check cooling system.`,                           sev: "medium" },
                                    ].filter(a => a.cond).map((alert, i) => (
                                        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                                            style={{ background: alert.sev === "high" ? "#FEF2F2" : "#FFFBEB", border: `1px solid ${alert.sev === "high" ? "#FECACA" : "#FDE68A"}`, borderRadius: 12, padding: "13px 16px", display: "flex", alignItems: "flex-start", gap: 10 }}>
                                            <span style={{ fontSize: 18, flexShrink: 0 }}>{alert.sev === "high" ? "🔴" : "🟡"}</span>
                                            <p style={{ fontSize: 13, color: alert.sev === "high" ? "#DC2626" : "#D97706", margin: 0, fontWeight: 500, lineHeight: 1.5 }}>{alert.msg}</p>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* ══ DAILY REPORT ══ */}
                    {activeTab === "report" && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, margin: "0 0 6px" }}>📄 Daily Report</h2>
                            <p style={{ fontSize: 13, color: "#6B7280", margin: "0 0 24px" }}>
                                Generate a comprehensive PDF report with sensor data, device status, alerts, and weather.
                            </p>
                            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid rgba(62,213,152,0.2)", overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,0.07)", marginBottom: 20 }}>
                                <div style={{ background: "linear-gradient(90deg, #3ED598, #2EC4B6)", padding: "20px 24px", display: "flex", alignItems: "center", gap: 14 }}>
                                    <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🌱</div>
                                    <div>
                                        <p style={{ fontSize: 18, fontWeight: 800, color: "#fff", margin: 0 }}>HydroNex</p>
                                        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.85)", margin: 0 }}>Smart Hydroponics Monitoring System</p>
                                    </div>
                                    <div style={{ marginLeft: "auto", textAlign: "right" }}>
                                        <p style={{ fontSize: 11, color: "rgba(255,255,255,0.85)", margin: 0 }}>Daily Report</p>
                                        <p style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", margin: 0 }}>{new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                                    </div>
                                </div>
                                <div style={{ padding: 22 }}>
                                    <h3 style={{ fontSize: 13.5, fontWeight: 700, color: "#111827", margin: "0 0 14px" }}>Report will include:</h3>
                                    {[
                                        { icon: "📊", text: "All live sensor readings (pH, TDS, Temperature, Water Level, Turbidity, EC, Flow Rate)" },
                                        { icon: "🌸", text: `Plant status: ${mlStatus.plantStatus} · Water: ${mlStatus.waterQuality}` },
                                        { icon: "⚡", text: `Device status: Pump ${sensors.pumpStatus ? "ON" : "OFF"} · Lights ${sensors.lightStatus ? "ON" : "OFF"}` },
                                        { icon: "🔔", text: `Active alerts: ${alertCount === 0 ? "None — all clear!" : `${alertCount} alert(s) detected`}` },
                                        { icon: "📈", text: `Session analytics: averages and ranges from ${history.length} data points` },
                                        { icon: "🌤️", text: weather ? `Weather: ${weather.city} ${weather.temp}°C, ${weather.description}` : "Weather: Not loaded (visit Weather tab first)" },
                                    ].map((item, i) => (
                                        <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, padding: "8px 12px", borderRadius: 9, background: "#F9FAFC" }}>
                                            <span style={{ fontSize: 15, flexShrink: 0 }}>{item.icon}</span>
                                            <p style={{ fontSize: 12.5, color: "#374151", margin: 0 }}>{item.text}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <motion.button onClick={generatePDFReport} disabled={pdfGenerating}
                                whileHover={{ scale: pdfGenerating ? 1 : 1.02 }} whileTap={{ scale: pdfGenerating ? 1 : 0.98 }}
                                style={{ width: "100%", padding: "16px", borderRadius: 14, background: pdfGenerating ? "#9CA3AF" : `linear-gradient(135deg, ${G}, ${T})`, color: "#fff", border: "none", fontWeight: 800, fontSize: 15, cursor: pdfGenerating ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: pdfGenerating ? "none" : "0 4px 20px rgba(62,213,152,0.4)" }}>
                                {pdfGenerating ? (
                                    <><motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>⏳</motion.span>Generating PDF Report…</>
                                ) : <>📄 Generate &amp; Download PDF Report</>}
                            </motion.button>
                        </motion.div>
                    )}

                    {/* ══ SETTINGS ══ */}
                    {activeTab === "settings" && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <h2 style={{ fontSize: isMobile ? 18 : 21, fontWeight: 800, margin: "0 0 18px" }}>⚙️ Settings</h2>
                            <div style={{ background: "#fff", borderRadius: 14, padding: isMobile ? 18 : 26, border: "1px solid rgba(62,213,152,0.15)", maxWidth: 540 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 700, margin: "0 0 6px", color: "#111827" }}>Alert Thresholds</h3>
                                <p style={{ fontSize: 11.5, color: "#6B7280", margin: "0 0 18px" }}>
                                    Firebase paths: <code style={{ background: "#F3F4F6", padding: "1px 5px", borderRadius: 4, fontSize: 11 }}>water_monitoring</code> &amp; <code style={{ background: "#F3F4F6", padding: "1px 5px", borderRadius: 4, fontSize: 11 }}>predictions/latest</code>
                                </p>
                                {[
                                    { label: "pH Min",            value: "5.5", unit: "" },
                                    { label: "pH Max",            value: "6.5", unit: "" },
                                    { label: "TDS Min",           value: "1200", unit: "ppm" },
                                    { label: "Water Level Min",   value: "40",   unit: "%" },
                                    { label: "Temp Max",          value: "28",   unit: "°C" },
                                ].map((s, i) => (
                                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, paddingBottom: 12, borderBottom: i < 4 ? "1px solid #F3F4F6" : "none", flexWrap: "wrap", gap: 7 }}>
                                        <label style={{ fontSize: 12.5, fontWeight: 600, color: "#374151" }}>{s.label}</label>
                                        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                                            <input defaultValue={s.value} style={{ width: 66, padding: "5px 9px", borderRadius: 8, border: "1.5px solid #E5E7EB", fontSize: 12.5, textAlign: "center", outline: "none" }} />
                                            <span style={{ fontSize: 11.5, color: "#9CA3AF" }}>{s.unit}</span>
                                        </div>
                                    </div>
                                ))}
                                <button style={{ marginTop: 7, padding: "9px 26px", background: G, color: "#fff", border: "none", borderRadius: 999, fontWeight: 700, fontSize: 13.5, cursor: "pointer" }}>
                                    Save Settings
                                </button>
                            </div>
                        </motion.div>
                    )}

                </main>
            </div>
        </div>
    );
}
