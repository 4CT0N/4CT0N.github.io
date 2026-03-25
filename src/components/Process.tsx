"use client";

import AnimateOnScroll from "./AnimateOnScroll";
import { Gem, PenTool, Ruler, Heart } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Gem,
    title: "Spotkanie",
    description:
      "Poznajemy Twoje marzenia, styl i wizję idealnego dnia. Przy kawie omawiamy każdy detal.",
  },
  {
    number: "02",
    icon: PenTool,
    title: "Szkic & Projekt",
    description:
      "Nasi projektanci tworzą unikalne szkice inspirowane Twoją osobowością i historią miłosną.",
  },
  {
    number: "03",
    icon: Ruler,
    title: "Przymiarki",
    description:
      "Seria przymiarek, aby każdy szew, każda fałda i każdy kryształ leżał perfekcyjnie.",
  },
  {
    number: "04",
    icon: Heart,
    title: "Twój Ślub",
    description:
      "Suknia gotowa. Wkraczasz w najpiękniejszy dzień swojego życia w kreacji szytej tylko dla Ciebie.",
  },
];

export default function Process() {
  return (
    <section id="proces" className="py-28 md:py-36 bg-pearl">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <AnimateOnScroll className="text-center mb-20">
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4 font-sans">
            Jak Pracujemy
          </p>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-light text-charcoal">
            Droga do Twojej
            <span className="italic text-gold"> Wymarzonej </span>
            Sukni
          </h2>
        </AnimateOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {steps.map((step, index) => (
            <AnimateOnScroll key={step.number} delay={index * 0.15}>
              <div className="group relative p-8 lg:p-6 xl:p-8 bg-ivory border border-gold/10 hover:border-gold/30 transition-all duration-500">
                {/* Step Number */}
                <span className="font-serif text-6xl font-light text-gold/20 absolute top-4 right-6">
                  {step.number}
                </span>

                {/* Icon */}
                <div className="mb-6 mt-2">
                  <step.icon
                    size={28}
                    className="text-gold"
                    strokeWidth={1.2}
                  />
                </div>

                {/* Content */}
                <h3 className="font-serif text-2xl font-medium text-charcoal mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-taupe leading-relaxed font-sans">
                  {step.description}
                </p>

                {/* Bottom accent line */}
                <div className="absolute bottom-0 left-0 w-0 h-px bg-gold group-hover:w-full transition-all duration-700" />
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
