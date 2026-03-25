import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-charcoal border-t border-gold/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
          {/* Brand */}
          <div>
            <a
              href="#"
              className="font-serif text-2xl font-semibold tracking-wide text-white"
            >
              Atelier <span className="text-gold">Sukien</span>
            </a>
            <p className="mt-4 text-sm text-white/50 font-sans leading-relaxed max-w-xs">
              Ekskluzywna pracownia sukien ślubnych szytych na miarę. Tworzymy
              kreacje, które zachwycają od pierwszego spojrzenia.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-gold mb-6 font-sans">
              Nawigacja
            </h4>
            <ul className="space-y-3">
              {[
                { href: "#proces", label: "Proces" },
                { href: "#portfolio", label: "Portfolio" },
                { href: "#opinie", label: "Opinie" },
                { href: "#kontakt", label: "Kontakt" },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-white/50 hover:text-gold transition-colors duration-300 font-sans"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social / Hours */}
          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-gold mb-6 font-sans">
              Godziny Otwarcia
            </h4>
            <div className="space-y-2 text-sm text-white/50 font-sans">
              <p>Poniedziałek — Piątek: 10:00–18:00</p>
              <p>Sobota: Tylko umówione wizyty</p>
              <p>Niedziela: Zamknięte</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30 font-sans">
            &copy; {new Date().getFullYear()} Atelier Sukien. Wszelkie prawa
            zastrzeżone.
          </p>
          <p className="text-xs text-white/30 font-sans flex items-center gap-1">
            Stworzone z{" "}
            <Heart size={12} className="text-gold" fill="currentColor" /> w
            Warszawie
          </p>
        </div>
      </div>
    </footer>
  );
}
