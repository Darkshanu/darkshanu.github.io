"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { HiOutlineHeart, HiHeart, HiOutlineShoppingBag, HiOutlineEye } from "react-icons/hi2";
import { HiStar } from "react-icons/hi";
import type { Product } from "@/data/products";

interface FlipCardProps {
  product: Product;
  index: number;
}

export default function FlipCard({ product, index }: FlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rotateX = ((e.clientY - centerY) / (rect.height / 2)) * -8;
    const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * 8;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsFlipped(false);
  };

  return (
    <motion.div
      ref={cardRef}
      className="perspective-1000 w-full"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration: 0.6,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transformStyle: "preserve-3d" }}
    >
      <motion.div
        className="relative w-full preserve-3d"
        animate={{
          rotateX: isFlipped ? 0 : tilt.x,
          rotateY: isFlipped ? 180 : tilt.y,
        }}
        transition={{
          type: "spring",
          stiffness: isFlipped ? 200 : 400,
          damping: isFlipped ? 25 : 30,
        }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* ===== FRONT SIDE ===== */}
        <div
          className="relative glass-card p-5 group backface-hidden"
          style={{ backfaceVisibility: "hidden" }}
        >
          {/* Badge */}
          {product.badge && (
            <div className="absolute top-4 left-4 z-10">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                product.badge === "Limited Edition"
                  ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                  : product.badge === "Trending"
                  ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white"
                  : "bg-gradient-to-r from-emerald-500 to-teal-500 text-white"
              }`}>
                {product.badge}
              </span>
            </div>
          )}

          {/* Action buttons */}
          <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
            <motion.button
              className="w-9 h-9 rounded-xl glass flex items-center justify-center text-white/70 hover:text-rose-400 transition-colors"
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                setIsWishlisted(!isWishlisted);
              }}
              data-hoverable
            >
              {isWishlisted ? (
                <HiHeart className="w-4 h-4 text-rose-400" />
              ) : (
                <HiOutlineHeart className="w-4 h-4" />
              )}
            </motion.button>
            <motion.button
              className="w-9 h-9 rounded-xl glass flex items-center justify-center text-white/70 hover:text-primary-400 transition-colors"
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(true);
              }}
              data-hoverable
            >
              <HiOutlineEye className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Image */}
          <div className="relative w-full aspect-square mb-4 overflow-hidden rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02]">
            <motion.div
              className="w-full h-full relative"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-contain p-4 drop-shadow-2xl"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              />
            </motion.div>
            {/* Glow underneath */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-4 bg-primary-500/20 blur-xl rounded-full" />
          </div>

          {/* Info */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-semibold text-primary-400 uppercase tracking-wider">
              {product.brand}
            </span>
            <h3 className="text-base font-bold text-white leading-tight line-clamp-1">
              {product.name}
            </h3>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <HiStar
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.floor(product.rating) ? "text-amber-400" : "text-white/20"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-white/40">({product.reviews.toLocaleString()})</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xl font-bold text-white">${product.price}</span>
              {product.originalPrice && (
                <span className="text-sm text-white/30 line-through">
                  ${product.originalPrice}
                </span>
              )}
            </div>

            {/* Add to cart */}
            <motion.button
              className="mt-3 w-full py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white text-sm font-semibold flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              data-hoverable
            >
              <HiOutlineShoppingBag className="w-4 h-4" />
              Add to Cart
            </motion.button>
          </div>
        </div>

        {/* ===== BACK SIDE ===== */}
        <div
          className="absolute inset-0 glass-card p-5 backface-hidden overflow-y-auto"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div className="flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-primary-400 uppercase tracking-wider">
                  {product.brand}
                </span>
                <h3 className="text-base font-bold text-white">{product.name}</h3>
              </div>
              <button
                onClick={() => setIsFlipped(false)}
                className="w-8 h-8 rounded-lg glass flex items-center justify-center text-white/60 hover:text-white"
                data-hoverable
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-white/50 leading-relaxed line-clamp-3">
              {product.description}
            </p>

            {/* Sizes */}
            <div>
              <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                Select Size
              </span>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                      selectedSize === size
                        ? "bg-primary-500 text-white shadow-neon"
                        : "glass text-white/60 hover:text-white hover:border-primary-500/30"
                    }`}
                    onClick={() => setSelectedSize(size)}
                    data-hoverable
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div>
              <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                Color
              </span>
              <div className="flex gap-2 mt-2">
                {product.colors.map((color, i) => (
                  <button
                    key={color.name}
                    className={`w-7 h-7 rounded-full transition-all duration-200 ${
                      selectedColor === i
                        ? "ring-2 ring-primary-400 ring-offset-2 ring-offset-surface-900 scale-110"
                        : "hover:scale-110"
                    }`}
                    style={{ backgroundColor: color.hex }}
                    onClick={() => setSelectedColor(i)}
                    title={color.name}
                    data-hoverable
                  />
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 mt-auto">
              <motion.button
                className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white text-sm font-semibold flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                data-hoverable
              >
                <HiOutlineShoppingBag className="w-4 h-4" />
                Add to Cart — ${product.price}
              </motion.button>
              <div className="flex gap-2">
                <motion.button
                  className="flex-1 py-2.5 rounded-xl glass text-white/60 text-xs font-semibold hover:text-white transition-colors"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  data-hoverable
                >
                  {isWishlisted ? "♥ Wishlisted" : "♡ Wishlist"}
                </motion.button>
                <motion.button
                  className="flex-1 py-2.5 rounded-xl bg-white text-surface-900 text-xs font-bold"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  data-hoverable
                >
                  Buy Now
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
