"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import PwaInstallPrompt from "./components/PwaInstallPrompt"; // 👈 import

// PWA install prompt event type
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function SplashPage() {
  const router = useRouter();

  // PWA install prompt state
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const ios =
      /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
    setIsIOS(ios);

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator &&
        (window.navigator as { standalone?: boolean }).standalone === true);
    setIsStandalone(standalone);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowInstallBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    if (ios && !standalone) {
      setShowInstallBanner(true);
    }

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setShowInstallBanner(false);
        setDeferredPrompt(null);
      }
    }
  };

  const dismissBanner = () => setShowInstallBanner(false);

  return (
    <div className="relative min-h-screen min-h-[100dvh] flex flex-col items-center justify-center bg-gradient-to-br from-[#F5F6F2] to-[#EDEFE8] overflow-hidden px-5 py-safe">

      {/* PWA Install Banner */}
      {showInstallBanner && !isStandalone && (
        <motion.div
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ delay: 1.8, duration: 0.45, ease: "easeOut" }}
          className="fixed top-0 left-0 right-0 z-50 mx-3 mt-3 rounded-2xl bg-white/90 backdrop-blur-md shadow-xl border border-[#A4B465]/30 px-4 py-3 flex items-center gap-3"
          style={{ WebkitBackdropFilter: "blur(12px)" }}
        >
          <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 shadow-md">
            <Image
              src="/logo.png"
              alt="HydroNex"
              width={44}
              height={44}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#1D1D1D] leading-tight">
              Install HydroNex
            </p>
            {isIOS ? (
              <p className="text-xs text-[#6B6F63] mt-0.5 leading-snug">
                Tap <span className="font-bold">Share</span> then{" "}
                <span className="font-bold">Add to Home Screen</span>
              </p>
            ) : (
              <p className="text-xs text-[#6B6F63] mt-0.5 leading-snug">
                Add to home screen for the best experience
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isIOS && deferredPrompt && (
              <button
                onClick={handleInstallClick}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#A4B465] text-black active:scale-95 transition-transform"
              >
                Install
              </button>
            )}
            <button
              onClick={dismissBanner}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-[#E8EAE3] text-[#6B6F63] text-base font-bold active:scale-95 transition-transform"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </motion.div>
      )}

      {/* iOS Share Hint Arrow */}
      {showInstallBanner && isIOS && !isStandalone && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.4, duration: 0.4 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center pointer-events-none"
        >
          <p className="text-xs text-[#6B6F63] bg-white/80 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-md border border-[#A4B465]/20">
            Tap ⬆ Share → Add to Home Screen
          </p>
        </motion.div>
      )}

      {/* ✅ PwaInstallPrompt renders its own bottom banner independently */}
      <PwaInstallPrompt />

      {/* Main Content */}
      <div className="flex flex-col items-center w-full max-w-sm">

        {/* Animated Logo Ring */}
        <div className="relative flex items-center justify-center w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] md:w-[320px] md:h-[320px]">
          <svg className="absolute w-full h-full" viewBox="0 0 300 300">
            <motion.circle
              cx="150"
              cy="150"
              r="145"
              fill="transparent"
              stroke="#A4B465"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
          </svg>

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              delay: 0.3,
              duration: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 w-[185px] h-[185px] sm:w-[220px] sm:h-[220px] md:w-[260px] md:h-[260px] overflow-hidden rounded-full shadow-2xl"
          >
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-full h-full"
            >
              <Image
                src="/logo.png"
                alt="HydroNex Logo"
                width={260}
                height={260}
                className="h-full w-full object-cover"
                priority
              />
            </motion.div>
          </motion.div>
        </div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="mt-7 text-4xl sm:text-5xl md:text-6xl font-bold text-[#1D1D1D] tracking-tight text-center"
        >
          HydroNex
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mt-2.5 text-sm sm:text-base md:text-lg text-[#6B6F63] text-center max-w-xs px-4"
        >
          Smart Hydroponics Monitoring System
        </motion.p>

        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          whileHover={{
            scale: 1.05,
            boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)",
          }}
          whileTap={{ scale: 0.96 }}
          onClick={() => router.push("/home")}
          className="mt-10 w-full max-w-[260px] py-4 text-lg sm:text-xl font-semibold bg-[#A4B465] text-black rounded-full shadow-lg active:shadow-md transition-all duration-300 select-none touch-manipulation"
        >
          Get Started
        </motion.button>
      </div>
    </div>
  );
}