"use client";

import AnimateOnScroll from "./AnimateOnScroll";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "Atelier Sukien stworzyło suknię, o jakiej nawet nie marzyłam. Każdy detal był perfekcyjny — od koronki po ostatni kryształ. Czułam się jak królowa.",
    name: "Aleksandra K.",
    wedding: "Ślub w Krakowie, 2025",
  },
  {
    quote:
      "Proces współtworzenia sukni był magiczny. Moja wizja została zrozumiana od pierwszego spotkania. To nie było szycie — to była sztuka.",
    name: "Magdalena W.",
    wedding: "Ślub w Gdańsku, 2024",
  },
  {
    quote:
      "Nigdy nie myślałam, że przymiarki mogą być tak emocjonujące. Łzy szczęścia przy każdej wizycie. Moja suknia to arcydzieło.",
    name: "Katarzyna M.",
    wedding: "Ślub w Warszawie, 2025",
  },
];

export default function Testimonials() {
  return (
    <section id="opinie" className="py-28 md:py-36 bg-charcoal relative overflow-hidden">
      {/* Subtle background texture */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              "radial-gradient(circle at 25% 50%, rgba(201,169,110,0.3) 0%, transparent 50%)",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-12">
        <AnimateOnScroll className="text-center mb-20">
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4 font-sans">
            Głosy Naszych Panien Młodych
          </p>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-light text-white">
            Co Mówią
            <span className="italic text-gold-light"> Nasze Klientki</span>
          </h2>
        </AnimateOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <AnimateOnScroll key={index} delay={index * 0.2}>
              <div className="p-8 md:p-10 border border-gold/15 bg-white/[0.03] backdrop-blur-sm relative group hover:border-gold/30 transition-colors duration-500">
                <Quote
                  size={32}
                  className="text-gold/30 mb-6"
                  strokeWidth={1}
                />
                <p className="font-serif text-lg md:text-xl text-white/85 leading-relaxed italic mb-8">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>
                <div className="border-t border-gold/15 pt-6">
                  <p className="font-sans text-sm font-medium text-gold tracking-wide">
                    {testimonial.name}
                  </p>
                  <p className="font-sans text-xs text-white/40 mt-1 tracking-wide">
                    {testimonial.wedding}
                  </p>
                </div>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
