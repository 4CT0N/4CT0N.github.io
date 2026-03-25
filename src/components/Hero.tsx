"use client";

import { motion } from "framer-motion";
import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative h-screen w-full overflow-hidden">
      {/* Background Image */}
      <Image
        src="https://images.unsplash.com/photo-1594552072238-b8a33785b261?w=1920&q=80"
        alt="Elegancka suknia ślubna"
        fill
        className="object-cover"
        priority
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-charcoal/40" />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          <p className="mb-6 text-xs md:text-sm uppercase tracking-[0.4em] text-gold-light font-sans">
            Ekskluzywna Pracownia Sukien Ślubnych
          </p>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
          className="font-serif text-5xl md:text-7xl lg:text-8xl font-light text-white leading-tight max-w-4xl"
        >
          Zaprojektuj Suknię
          <br />
          <span className="italic font-light text-gold-light">
            Swoich Marzeń
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.7, ease: "easeOut" }}
          className="mt-8 max-w-xl text-base md:text-lg text-white/80 font-sans leading-relaxed"
        >
          Od pierwszego szkicu po ostatni ścieg — tworzymy suknie, które
          opowiadają Twoją historię miłosną.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.1, ease: "easeOut" }}
          className="mt-12 flex flex-col sm:flex-row gap-4"
        >
          <a
            href="#kontakt"
            className="px-10 py-4 text-xs uppercase tracking-[0.25em] bg-gold text-white hover:bg-gold-dark transition-colors duration-300 font-sans"
          >
            Umów Konsultację
          </a>
          <a
            href="#portfolio"
            className="px-10 py-4 text-xs uppercase tracking-[0.25em] border border-white/40 text-white hover:bg-white/10 transition-colors duration-300 font-sans"
          >
            Zobacz Portfolio
          </a>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="absolute bottom-10"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="w-px h-16 bg-gradient-to-b from-transparent via-gold-light to-transparent"
          />
        </motion.div>
      </div>
    </section>
  );
}
