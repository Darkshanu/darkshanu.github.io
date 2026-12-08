"use client";

import { motion } from "framer-motion";
import AnimatedText from "@/components/ui/AnimatedText";
import { HiOutlineCamera } from "react-icons/hi2";

const galleryItems = [
  { id: 1, span: "col-span-2 row-span-2", gradient: "from-primary-500/20 to-blue-600/20" },
  { id: 2, span: "col-span-1 row-span-1", gradient: "from-purple-500/20 to-pink-500/20" },
  { id: 3, span: "col-span-1 row-span-1", gradient: "from-teal-500/20 to-emerald-500/20" },
  { id: 4, span: "col-span-1 row-span-2", gradient: "from-amber-500/20 to-orange-500/20" },
  { id: 5, span: "col-span-1 row-span-1", gradient: "from-rose-500/20 to-red-500/20" },
  { id: 6, span: "col-span-2 row-span-1", gradient: "from-indigo-500/20 to-violet-500/20" },
];

export default function InstagramGallery() {
  return (
    <section className="section-spacing section-padding relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.span
            className="text-sm font-semibold text-primary-400 uppercase tracking-[0.2em]"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            @SoleVault
          </motion.span>
          <AnimatedText
            text="Follow Our Style"
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mt-3 justify-center"
          />
        </div>

        {/* Gallery grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
          {galleryItems.map((item, i) => (
            <motion.div
              key={item.id}
              className={`${item.span} relative glass-card overflow-hidden group cursor-pointer`}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              whileHover={{ scale: 1.03 }}
              data-hoverable
            >
              {/* Gradient placeholder background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient}`} />
              
              {/* Shoe icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-6xl opacity-20 group-hover:opacity-40 transition-opacity duration-500">
                  👟
                </span>
              </div>

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                <motion.div
                  initial={{ scale: 0 }}
                  whileHover={{ scale: 1 }}
                  className="flex flex-col items-center gap-2"
                >
                  <HiOutlineCamera className="w-8 h-8 text-white" />
                  <span className="text-sm text-white font-medium">View Post</span>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          className="text-center mt-10"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <a
            href="#"
            className="inline-flex items-center gap-2 text-primary-400 hover:text-primary-300 font-semibold text-sm transition-colors"
            data-hoverable
          >
            <HiOutlineCamera className="w-4 h-4" />
            Follow @SoleVault on Instagram
          </a>
        </motion.div>
      </div>
    </section>
  );
}
