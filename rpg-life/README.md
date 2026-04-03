# RPG Your Life: Kingdom of Focus

Gra produktywnosciowa typu strategy, w ktorej swiat postepuje tylko podczas sesji skupienia (Focus Session).
Gracz zarzadza sredniowieczna wioska/imperium i wysyla armie na ekspedycje PvE.

## Stack technologiczny

- **Tauri 2** - desktop shell (offline-first)
- **Rust** - silnik symulacji, logika domenowa, persystencja SQLite
- **React + TypeScript + Vite** - UI
- **Tailwind CSS** - stylowanie
- **Zustand** - stan frontendowy
- **Framer Motion** - animacje
- **SQLite (rusqlite)** - lokalna baza danych

## Wymagania

- Rust 1.77+ z `cargo`
- Node.js 18+ z `npm`
- Zaleznosci systemowe Tauri 2 (Linux):
  ```
  sudo apt install libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev libsoup-3.0-dev libjavascriptcoregtk-4.1-dev libgtk-3-dev
  ```

## Uruchomienie (development)

```bash
cd rpg-life
npm install
cargo tauri dev
```

Aplikacja uruchomi Vite dev server i otworzy okno Tauri.

## Budowanie

```bash
cargo tauri build
```

## Tryb deweloperski

W ustawieniach gry mozna wlaczyc **Tryb deweloperski** - wtedy 1 sekunda realna = 1 minuta skupienia.
Pozwala to szybko testowac pelna petle gry.

## Architektura

```
rpg-life/
├── src/                    # Frontend React + TS
│   ├── components/         # Wspoldzielone komponenty UI
│   ├── screens/            # Ekrany gry (Dashboard, Focus, Break, Map, etc.)
│   ├── stores/             # Zustand store
│   ├── i18n/               # Tlumaczenia (polski)
│   └── App.tsx             # Router ekranow
├── src-tauri/
│   └── src/
│       ├── domain/         # Logika domenowa (czyste Rust, testowalne)
│       │   ├── balance.rs  # Stale balansowe
│       │   ├── economy.rs  # Produkcja, magazyny, upkeep
│       │   ├── buildings.rs# Kolejka budowy
│       │   ├── units.rs    # Rekrutacja
│       │   ├── combat.rs   # Deterministyczna rozgrywka bitew
│       │   ├── map.rs      # Mapa, ekspedycje
│       │   ├── threats.rs  # System zagrozen
│       │   ├── campaign.rs # Ery, postep kampanii
│       │   ├── session.rs  # Symulacja sesji, snapshot/rollback
│       │   └── types.rs    # Typy domenowe
│       ├── commands/       # Komendy Tauri (API miedzy Rust a JS)
│       │   ├── game.rs     # Odczyt stanu gry
│       │   ├── session.rs  # Start/complete/cancel sesji
│       │   └── management.rs # Budowa, rekrutacja, ekspedycje
│       ├── db/             # Warstwa persystencji SQLite
│       │   ├── migrations.rs
│       │   └── repository.rs
│       └── lib.rs          # Punkt wejscia Tauri
```

## Glowna petla gry

1. **Faza Przerwy (Break)**: gracz zarzadza wioska, kolejkuje budynki, rekrutuje jednostki, planuje ekspedycje
2. **Faza Skupienia (Focus)**: timer Pomodoro, wioska pracuje w tle, gracz skupia sie na pracy
3. Po zakonczeniu sesji: zasoby naliczone, budynki ukonczone, bitwy rozstrzygniete, raporty dostarczone
4. **Flow Bonus**: +10% do zysku zasobow za nieprzerwaną sesje
5. **Rollback**: anulowanie sesji cofa wszystkie zmiany

## Systemy gry

- **Ekonomia**: drewno, kamien, zelazo, zywnosc (produkcja/min skupienia)
- **Budynki**: 9 typow, kolejka do 5 pozycji, auto-budowa podczas skupienia
- **Armia**: 5 typow jednostek, limit armii, koszty rekrutacji
- **Mapa**: 9 sektorow, wezly PvE, mgla wojny, ekspedycje
- **Zagrozenia**: proaktywne ataki na wioske (odliczanie w minutach skupienia)
- **Walka**: deterministyczna, raporty po rozstrzygnieciu
- **Kampania**: 3 ery (Braz, Zelazo, Stal), postep mierzony w minutach skupienia

## Testy

```bash
cd src-tauri
cargo test
```

19 testow jednostkowych pokrywajacych:
- ekonomie (produkcja, magazyny, upkeep, army cap)
- kolejke budowy (progresja, blokada, limit)
- walke (determinizm, przytlaczajaca sila, brak jednostek, limit ladownosci)
- zagrozenia (odliczanie, rozstrzygniecie)
- kampanie (awans ery, brak awansu, finalna era)
- sesje (symulacja zasobow, flow bonus, rollback)

## TODO (post-MVP)

- [ ] Long break po N sesjach
- [ ] Drzewko technologiczne z pasywnymi bonusami
- [ ] Artefakty z ekspedycji
- [ ] Import/eksport save'ow
- [ ] Powiadomienia systemowe (focus/break complete)
- [ ] Dzwieki i muzyka ambientowa
- [ ] Szczegolowe animacje wioski w trybie focus
- [ ] Wiecej wezlow mapy dla ery Zelaza i Stali
- [ ] System tutoriala
- [ ] Statystyki i wykresy produktywnosci
- [ ] Wielowioskowe zarzadzanie
- [ ] Balansowanie na podstawie playtestow
- [ ] Lokalizacja na inne jezyki
