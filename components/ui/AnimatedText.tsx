"use client";

import { motion } from "framer-motion";

interface AnimatedTextProps {
  text: string;
  className?: string;
  delay?: number;
  once?: boolean;
}

export default function AnimatedText({
  text,
  className = "",
  delay = 0,
  once = true,
}: AnimatedTextProps) {
  const words = text.split(" ");

  return (
    <motion.div
      className={`flex flex-wrap ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin: "-50px" }}
    >
      {words.map((word, i) => (
        <motion.span
          key={i}
          className="mr-[0.35em] inline-block"
          variants={{
            hidden: { y: 40, opacity: 0, rotateX: -40 },
            visible: {
              y: 0,
              opacity: 1,
              rotateX: 0,
              transition: {
                type: "spring",
                damping: 20,
                stiffness: 100,
                delay: delay + i * 0.05,
              },
            },
          }}
        >
          {word}
        </motion.span>
      ))}
    </motion.div>
  );
}
