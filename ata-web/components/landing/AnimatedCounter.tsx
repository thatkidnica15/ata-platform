"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

interface AnimatedCounterProps {
  value: string;
  delay?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  delay = 0,
  className = "",
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <span ref={ref} className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: "120%", opacity: 0 }}
        animate={
          isInView
            ? { y: "0%", opacity: 1 }
            : { y: "120%", opacity: 0 }
        }
        transition={{
          duration: 0.8,
          delay,
          ease: [0.13, 0.875, 0.455, 0.97],
        }}
      >
        {value}
      </motion.span>
    </span>
  );
}
