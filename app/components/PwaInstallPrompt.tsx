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
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 16, opacity: 0 }}
          transition={{ type: "spring", stiffness: 340, damping: 30 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999]"
        >
          <div className="flex items-center gap-5 px-5 py-5 rounded-2xl w-[320px]"
            style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.08)" }}
          >
            {/* Icon */}
            <div className="w-8 h-8 rounded-[10px] overflow-hidden shrink-0 bg-[#f0f3e8]">
              <Image
                src="/logo.png"
                alt="HydroNex"
                width={40}
                height={40}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-[#1a1a1a] leading-snug">
                Install HydroNex
              </p>
              {isIOS ? (
                <p className="text-[11px] text-[#888] mt-0.5 leading-snug">
                  Tap Share then Add to Home Screen
                </p>
              ) : (
                <p className="text-[11px] text-[#888] mt-0.5 leading-snug">
                  Get a native app-like experience
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {!isIOS && deferredPrompt && (
                <button
                  onClick={onInstallClick}
                  className="text-[12px] font-medium px-5 py-1.5 rounded-full bg-[#A4B465] text-[#1a2400] active:scale-95 transition-transform whitespace-nowrap"
                >
                  Install
                </button>
              )}
              <button
                onClick={onClose}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-[#f5f5f5] text-[#999] text-base active:scale-95 transition-transform hover:bg-[#ececec]"
                aria-label="Dismiss"
              >
                ×
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}