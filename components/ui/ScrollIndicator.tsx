"use client";

import { motion } from "framer-motion";

export default function ScrollIndicator() {
  return (
    <motion.div
      className="flex flex-col items-center gap-3"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 2, duration: 0.8 }}
    >
      <span className="text-xs font-medium text-primary-300 tracking-[0.2em] uppercase">
        Scroll to explore
      </span>
      <motion.div
        className="w-6 h-10 rounded-full border-2 border-primary-400/40 flex justify-center pt-2"
        animate={{ borderColor: ["rgba(96, 165, 250, 0.4)", "rgba(96, 165, 250, 0.8)", "rgba(96, 165, 250, 0.4)"] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <motion.div
          className="w-1.5 h-1.5 bg-primary-400 rounded-full"
          animate={{ y: [0, 16, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </motion.div>
  );
}
