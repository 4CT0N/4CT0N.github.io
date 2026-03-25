"use client";

import AnimateOnScroll from "./AnimateOnScroll";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import Image from "next/image";

export default function Contact() {
  return (
    <section id="kontakt" className="py-28 md:py-36 bg-pearl relative">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <AnimateOnScroll className="text-center mb-20">
          <p className="text-xs uppercase tracking-[0.3em] text-gold mb-4 font-sans">
            Rozpocznij Swoją Podróż
          </p>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-light text-charcoal">
            Umów
            <span className="italic text-gold"> Konsultację</span>
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-taupe font-sans leading-relaxed">
            Pierwszy krok do sukni marzeń. Wypełnij formularz, a odezwiemy się w
            ciągu 24 godzin.
          </p>
        </AnimateOnScroll>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Form */}
          <AnimateOnScroll>
            <form className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-[0.2em] text-taupe mb-2 font-sans">
                    Imię i Nazwisko
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3.5 bg-ivory border border-gold/15 text-charcoal font-sans text-sm focus:outline-none focus:border-gold transition-colors duration-300 placeholder:text-taupe-light"
                    placeholder="Anna Kowalska"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.2em] text-taupe mb-2 font-sans">
                    E-mail
                  </label>
                  <input
                    type="email"
                    className="w-full px-4 py-3.5 bg-ivory border border-gold/15 text-charcoal font-sans text-sm focus:outline-none focus:border-gold transition-colors duration-300 placeholder:text-taupe-light"
                    placeholder="anna@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-[0.2em] text-taupe mb-2 font-sans">
                    Data Ślubu
                  </label>
                  <input
                    type="date"
                    className="w-full px-4 py-3.5 bg-ivory border border-gold/15 text-charcoal font-sans text-sm focus:outline-none focus:border-gold transition-colors duration-300"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.2em] text-taupe mb-2 font-sans">
                    Telefon
                  </label>
                  <input
                    type="tel"
                    className="w-full px-4 py-3.5 bg-ivory border border-gold/15 text-charcoal font-sans text-sm focus:outline-none focus:border-gold transition-colors duration-300 placeholder:text-taupe-light"
                    placeholder="+48 500 000 000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.2em] text-taupe mb-2 font-sans">
                  Opowiedz Nam o Swojej Wizji
                </label>
                <textarea
                  rows={5}
                  className="w-full px-4 py-3.5 bg-ivory border border-gold/15 text-charcoal font-sans text-sm focus:outline-none focus:border-gold transition-colors duration-300 resize-none placeholder:text-taupe-light"
                  placeholder="Opisz swoją wymarzoną suknię, styl ślubu, inspiracje..."
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 text-xs uppercase tracking-[0.25em] bg-gold text-white hover:bg-gold-dark transition-colors duration-300 font-sans"
              >
                Wyślij Zapytanie
              </button>
            </form>
          </AnimateOnScroll>

          {/* Contact Info + Image */}
          <AnimateOnScroll delay={0.2}>
            <div className="space-y-8">
              {/* Image */}
              <div className="relative h-64 lg:h-72 overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&q=80"
                  alt="Wnętrze atelier"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-charcoal/20" />
              </div>

              {/* Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex items-start gap-4">
                  <MapPin size={18} className="text-gold mt-1 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-sans font-medium text-charcoal">
                      Adres
                    </p>
                    <p className="text-sm text-taupe font-sans mt-1">
                      ul. Elegancka 12
                      <br />
                      00-001 Warszawa
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Clock size={18} className="text-gold mt-1 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-sans font-medium text-charcoal">
                      Godziny
                    </p>
                    <p className="text-sm text-taupe font-sans mt-1">
                      Pon–Pt: 10:00–18:00
                      <br />
                      Sob: Tylko umówione wizyty
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Phone size={18} className="text-gold mt-1 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-sans font-medium text-charcoal">
                      Telefon
                    </p>
                    <p className="text-sm text-taupe font-sans mt-1">
                      +48 22 000 00 00
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Mail size={18} className="text-gold mt-1 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-sans font-medium text-charcoal">
                      E-mail
                    </p>
                    <p className="text-sm text-taupe font-sans mt-1">
                      kontakt@ateliersukien.pl
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </section>
  );
}
