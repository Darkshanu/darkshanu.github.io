"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Award, ArrowRight, Play, CheckCircle } from "lucide-react";
import { learningData } from "@/data/learning";
import AnimatedText from "@/components/ui/AnimatedText";
import Magnetic from "@/components/ui/Magnetic";

export default function LearningHub() {
  const [activeCourseId, setActiveCourseId] = useState<string | null>(learningData[0].id);

  const activeCourse = learningData.find((c) => c.id === activeCourseId);

  return (
    <section id="tutorials" className="section-spacing section-padding relative bg-surface-950/20">
      <div className="absolute top-1/2 left-0 w-full h-[300px] -translate-y-1/2 bg-blue-600/3 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Block */}
        <div className="text-center mb-16">
          <motion.span
            className="text-xs font-bold text-blue-400 uppercase tracking-[0.25em]"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Learning Hub
          </motion.span>
          <AnimatedText
            text="Interactive Knowledge Base"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold mt-3 justify-center text-white"
          />
        </div>

        {/* Layout: Course select list + Active Steps view */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Courses List */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {learningData.map((course) => (
              <button
                key={course.id}
                onClick={() => setActiveCourseId(course.id)}
                className={`p-6 rounded-2xl border text-left flex flex-col gap-3 transition-all ${
                  activeCourseId === course.id
                    ? "glass-strong border-blue-500/30 text-white shadow-neon"
                    : "glass border-white/5 text-white/50 hover:text-white"
                }`}
                data-hoverable
              >
                <div className="flex justify-between items-center">
                  <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[9px] font-bold uppercase tracking-wider">
                    {course.category}
                  </span>
                  <span className="text-[10px] text-white/30 font-semibold">{course.difficulty}</span>
                </div>
                
                <h3 className="text-sm sm:text-base font-bold text-white leading-snug">{course.title}</h3>
                <p className="text-xs text-white/40 leading-relaxed line-clamp-2">{course.description}</p>
                
                <div className="flex justify-between items-center text-[10px] text-white/35 font-semibold mt-1">
                  <span>{course.readTime}</span>
                  <span className="flex items-center gap-1">Open Modules <ArrowRight className="w-3.5 h-3.5" /></span>
                </div>
              </button>
            ))}
          </div>

          {/* Active Steps viewer */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {activeCourse && (
                <motion.div
                  key={activeCourse.id}
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.25 }}
                  className="glass p-6 md:p-8 rounded-3xl border border-white/10 shadow-glass-lg"
                >
                  <div className="flex justify-between items-start border-b border-white/5 pb-4 mb-6">
                    <div>
                      <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                        {activeCourse.category} Track
                      </span>
                      <h4 className="text-xl font-bold text-white mt-1 leading-snug">{activeCourse.title}</h4>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <BookOpen className="w-5 h-5 animate-pulse" />
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-white/50 leading-relaxed mb-6">
                    {activeCourse.description}
                  </p>

                  <div className="space-y-4">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-white/30 block mb-2">
                      Course Curriculum Modules
                    </span>
                    
                    {activeCourse.steps.map((step, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors"
                      >
                        <div className="w-6 h-6 rounded-lg bg-blue-500/15 flex items-center justify-center text-blue-400 text-xs font-bold flex-shrink-0">
                          {idx + 1}
                        </div>
                        <span className="text-xs sm:text-sm text-white/70 font-semibold leading-relaxed">
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Curriculums completion indicators */}
                  <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/5">
                    <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4" /> Certification ready module
                    </span>
                    <Magnetic>
                      <button className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-neon">
                        Launch Course <Play className="w-3.5 h-3.5 fill-white" />
                      </button>
                    </Magnetic>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>
    </section>
  );
}
