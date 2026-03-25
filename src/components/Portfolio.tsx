"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import AnimateOnScroll from "./AnimateOnScroll";

const portfolioImages = [
  {
    src: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80",
    alt: "Suknia ślubna z koronką",
    title: "Koronkowa Elegancja",
    span: "row-span-2",
  },
  {
    src: "https://images.unsplash.com/photo-1595407753234-0882f1e77954?w=800&q=80",
    alt: "Minimalistyczna suknia ślubna",
    title: "Minimalistyczny Szyк",
  },
  {
    src: "https://images.unsplash.com/photo-1621784166258-30e3c16f1780?w=800&q=80",
    alt: "Suknia ślubna z trenem",
    title: "Królewski Tren",
  },
  {
    src: "https://images.unsplash.com/photo-1585241645927-c7a8e5840c42?w=800&q=80",
    alt: "Romantyczna suknia ślubna",
    title: "Romantyczny Sen",
    span: "row-span-2",
  },
  {
    src: "https://images.unsplash.com/photo-1549416878-b9ca86b1dbde?w=800&q=80",
    alt: "Klasyczna suknia ślubna",
    title: "Ponadczasowa Klasyka",
  },
  {
    src: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800&q=80",
    alt: "Boho suknia ślubna",
    title: "Boho Magia",
  },
];

export default function Portfolio() {
  return (
    <section id="portfolio" className="py-28 md:py-36 bg-ivory">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <AnimateOnScroll className="text-center mb-20">
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4 font-sans">
            Nasze Realizacje
          </p>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-light text-charcoal">
            Portfolio
            <span className="italic text-gold"> Marzeń</span>
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-taupe font-sans leading-relaxed">
            Każda suknia to unikalna historia. Odkryj kreacje, które stworzyliśmy
            wspólnie z naszymi klientkami.
          </p>
        </AnimateOnScroll>

        {/* Masonry Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[280px]">
          {portfolioImages.map((image, index) => (
            <AnimateOnScroll
              key={index}
              delay={index * 0.1}
              className={image.span || ""}
            >
              <motion.div
                className="relative group w-full h-full overflow-hidden cursor-pointer"
                whileHover="hover"
              >
                <motion.div
                  className="w-full h-full"
                  variants={{
                    hover: { scale: 1.08 },
                  }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </motion.div>

                {/* Hover Overlay */}
                <motion.div
                  className="absolute inset-0 bg-charcoal/50 flex items-end p-6"
                  initial={{ opacity: 0 }}
                  variants={{
                    hover: { opacity: 1 },
                  }}
                  transition={{ duration: 0.4 }}
                >
                  <div>
                    <p className="font-serif text-2xl text-white">
                      {image.title}
                    </p>
                    <div className="w-8 h-px bg-gold mt-2" />
                  </div>
                </motion.div>
              </motion.div>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
