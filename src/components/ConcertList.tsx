"use client";

import { motion } from "motion/react";
import type { ConcertRow } from "@/lib/types";
import { ConcertCard } from "./ConcertCard";

export function ConcertList({ concerts }: { concerts: ConcertRow[] }) {
  return (
    <motion.div
      className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      initial="hidden"
      animate="visible"
      variants={{
        visible: { transition: { staggerChildren: 0.06 } },
      }}
    >
      {concerts.map((concert) => (
        <motion.div
          key={concert.id}
          variants={{
            hidden: { opacity: 0, y: 12 },
            visible: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <ConcertCard concert={concert} />
        </motion.div>
      ))}
    </motion.div>
  );
}
