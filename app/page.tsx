"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import PwaInstallPrompt from "./components/PwaInstallPrompt";

export default function SplashPage() {
  const router = useRouter();

  return (
    <div className="relative min-h-screen min-h-[100dvh] flex flex-col items-center justify-center bg-gradient-to-br from-[#F5F6F2] to-[#EDEFE8] overflow-hidden px-5 py-safe">

      {/* Main Content */}
      <div className="flex flex-col items-center w-full max-w-sm">

        {/* Animated Logo Ring */}
        <div className="relative flex items-center justify-center w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] md:w-[320px] md:h-[320px]">
          <svg className="absolute w-full h-full" viewBox="0 0 300 300">
            <motion.circle
              cx="150" cy="150" r="145"
              fill="transparent" stroke="#A4B465" strokeWidth="3" strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
          </svg>

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-[185px] h-[185px] sm:w-[220px] sm:h-[220px] md:w-[260px] md:h-[260px] overflow-hidden rounded-full shadow-2xl"
          >
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-full h-full"
            >
              <Image src="/logo.png" alt="HydroNex Logo" width={260} height={260}
                className="h-full w-full object-cover" priority />
            </motion.div>
          </motion.div>
        </div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="mt-7 text-4xl sm:text-5xl md:text-6xl font-bold text-[#1D1D1D] tracking-tight text-center"
        >
          HydroNex
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="mt-2.5 text-sm sm:text-base md:text-lg text-[#6B6F63] text-center max-w-xs px-4"
        >
          Smart Hydroponics Monitoring System
        </motion.p>

        <motion.button
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          whileHover={{ scale: 1.05, boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}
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