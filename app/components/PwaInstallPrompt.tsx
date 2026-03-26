"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

declare global {
  interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  }
}

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    setIsIOS(ios);

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    if (standalone) return;

    const handler = (e: Event) => {
      const evt = e as BeforeInstallPromptEvent;
      evt.preventDefault();
      setDeferredPrompt(evt);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handler);

    if (ios) setVisible(true);

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const onInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log("PWA install choice:", outcome);
    } catch (err) {
      console.error("PWA install error:", err);
    } finally {
      setVisible(false);
      setDeferredPrompt(null);
    }
  };

  const onClose = () => setVisible(false);

  if (isStandalone) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="pwa-banner"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 30 }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[9999] w-[92%] max-w-sm"
        >
          <div className="bg-white/95 backdrop-blur-lg border border-[#A4B465]/30 shadow-2xl rounded-2xl px-4 py-3 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 shadow-md border border-[#A4B465]/20">
              <Image
                src="/logo.png"
                alt="HydroNex"
                width={44}
                height={44}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#4a5e1a]">
                Install HydroNex
              </p>
              {isIOS ? (
                <p className="text-[11px] text-[#6B6F63] mt-0.5 leading-snug">
                  Tap <span className="font-bold text-[#1D1D1D]">Share ⬆</span>{" "}
                  then{" "}
                  <span className="font-bold text-[#1D1D1D]">
                    Add to Home Screen
                  </span>
                </p>
              ) : (
                <p className="text-[11px] text-[#6B6F63] mt-0.5 leading-snug">
                  Full-screen, quick access, works offline.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1 items-end shrink-0">
              {!isIOS && deferredPrompt && (
                <button
                  onClick={onInstallClick}
                  className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-[#A4B465] text-black active:scale-95 transition-transform"
                >
                  Install
                </button>
              )}
              <button
                onClick={onClose}
                className="text-[10px] text-[#6B6F63] hover:text-[#1D1D1D] transition-colors"
              >
                Not now
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}