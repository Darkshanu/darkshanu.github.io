"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { Cpu, Terminal, Users, Database } from "lucide-react";

interface CounterProps {
  value: string;
  duration?: number;
}

function Counter({ value, duration = 1.5 }: CounterProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const [count, setCount] = useState(0);

  // Extract the numeric part and any suffix (like +, K+, %)
  const numericPart = parseInt(value.replace(/[^0-9]/g, ""));
  const suffix = value.replace(/[0-9]/g, "");

  useEffect(() => {
    if (!isInView || isNaN(numericPart)) return;

    let start = 0;
    const end = numericPart;
    const totalFrames = Math.round(duration * 60);
    let frame = 0;

    const counter = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentCount = Math.round(start + (end - start) * easeProgress);
      
      setCount(currentCount);

      if (frame >= totalFrames) {
        clearInterval(counter);
        setCount(end);
      }
    }, 1000 / 60);

    return () => clearInterval(counter);
  }, [isInView, numericPart, duration]);

  return (
    <span ref={ref} className="font-mono">
      {count}
      {suffix}
    </span>
  );
}

const stats = [
  {
    id: 1,
    icon: Terminal,
    value: "100+",
    label: "Free Tools",
    color: "text-blue-500"
  },
  {
    id: 2,
    icon: Database,
    value: "500+",
    label: "AI Tools",
    color: "text-indigo-500"
  },
  {
    id: 3,
    icon: Users,
    value: "20K+",
    label: "Monthly Users",
    color: "text-cyan-500"
  },
  {
    id: 4,
    icon: Cpu,
    value: "99%",
    label: "Satisfaction",
    color: "text-teal-500"
  }
];

export default function StatsBanner() {
  return (
    <section id="about" className="py-16 relative border-y border-blue-500/10 bg-slate-50/5 dark:bg-black/5">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.id}
              className="flex flex-col items-center text-center p-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50/5 border border-blue-500/10 flex items-center justify-center mb-3">
                <Icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                <Counter value={stat.value} />
              </span>
              <span className="text-xs opacity-50 mt-1.5 font-bold uppercase tracking-wider">
                {stat.label}
              </span>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
