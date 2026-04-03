const pl = {
  // General
  app_title: 'RPG Your Life: Kingdom of Focus',
  loading: 'Ładowanie...',

  // Navigation
  nav_dashboard: 'Panel Główny',
  nav_map: 'Mapa Świata',
  nav_barracks: 'Koszary',
  nav_reports: 'Raporty',
  nav_tech: 'Imperium',
  nav_settings: 'Ustawienia',

  // Dashboard
  dashboard_title: 'Przegląd Wioski',
  start_focus: 'Rozpocznij sesję skupienia',
  resources_title: 'Zasoby',
  buildings_title: 'Budynki',
  build_queue_title: 'Kolejka Budowy',
  threats_title: 'Zagrożenia',
  expeditions_title: 'Ekspedycje',

  // Resources
  wood: 'Drewno',
  stone: 'Kamień',
  iron: 'Żelazo',
  food: 'Żywność',
  per_minute: '/min',
  storage: 'Magazyn',

  // Buildings
  lumber_mill: 'Tartak',
  quarry: 'Kamieniołom',
  iron_mine: 'Kopalnia Żelaza',
  farm: 'Farma',
  warehouse: 'Magazyn',
  barracks: 'Koszary',
  wall: 'Mur',
  scout_lodge: 'Chata Zwiadowców',
  workshop: 'Warsztat',
  level: 'Poziom',
  upgrade: 'Ulepsz',
  build: 'Buduj',
  max_level: 'Max. poziom',
  build_cost: 'Koszt budowy',
  build_time: 'Czas budowy',
  minutes: 'min',
  queue_full: 'Kolejka pełna',
  cancel: 'Anuluj',

  // Units
  units_title: 'Jednostki',
  scout: 'Zwiadowca',
  hauler: 'Tragarz',
  infantry: 'Piechota',
  cavalry: 'Kawaleria',
  siege: 'Oblężnicza',
  recruit: 'Rekrutuj',
  army_cap: 'Limit armii',
  attack: 'Atak',
  defense: 'Obrona',
  hp: 'Zdrowie',
  speed: 'Szybkość',
  carry: 'Ładowność',

  // Focus mode
  focus_title: 'Sesja Skupienia',
  focus_remaining: 'Pozostało',
  focus_cancel: 'Przerwij sesję',
  focus_cancel_warning: 'Anulowanie spowoduje utratę postępu tej sesji!',
  focus_projected: 'Prognozowany zysk',
  focus_complete: 'Sesja zakończona!',
  focus_village_working: 'Twoja wioska pracuje...',

  // Break mode
  break_title: 'Przerwa',
  break_remaining: 'Przerwa kończy się za',
  break_manage: 'Zarządzaj wioską',

  // Map
  map_title: 'Mapa Świata',
  sector: 'Sektor',
  discovered: 'Odkryty',
  undiscovered: 'Nieodkryty',
  cleared: 'Oczyszczony',
  send_expedition: 'Wyślij ekspedycję',
  travel_time: 'Czas podróży',
  node_wolf_den: 'Wilcza Nora',
  node_bandit_outpost: 'Obóz Bandytów',
  node_abandoned_ruins: 'Opuszczone Ruiny',
  node_orc_camp: 'Obóz Orków',
  node_ancient_shrine: 'Starożytna Świątynia',

  // Reports
  reports_title: 'Raporty',
  report_victory: 'Zwycięstwo!',
  report_defeat: 'Porażka',
  report_units_sent: 'Wysłane jednostki',
  report_units_lost: 'Stracone jednostki',
  report_loot: 'Łup',
  report_at_minute: 'W minucie skupienia',
  no_reports: 'Brak raportów',

  // Threats
  threat_approaching: 'Zagrożenie zbliża się!',
  threat_countdown: 'Atak za',
  threat_strength: 'Siła',
  threat_defended: 'Obrona zakończona sukcesem!',
  threat_failed: 'Obrona nieudana',

  // Campaign
  campaign_title: 'Imperium',
  era_bronze: 'Epoka Brązu',
  era_iron: 'Epoka Żelaza',
  era_steel: 'Epoka Stali',
  current_era: 'Obecna era',
  total_focus: 'Łączny czas skupienia',
  total_sessions: 'Ukończone sesje',
  sectors_conquered: 'Zdobyte sektory',
  villages_owned: 'Posiadane wioski',
  advance_era: 'Awansuj do następnej ery',
  era_requirements: 'Wymagania',

  // Settings
  settings_title: 'Ustawienia',
  focus_duration: 'Czas skupienia (minuty)',
  break_duration: 'Czas przerwy (minuty)',
  dev_mode: 'Tryb deweloperski',
  dev_mode_desc: '1 sekunda = 1 minuta skupienia',
  sound: 'Dźwięk',
  save_settings: 'Zapisz ustawienia',
  settings_saved: 'Zapisano!',

  // Session results
  session_results: 'Wyniki sesji',
  resources_gained: 'Zdobyte zasoby',
  flow_bonus: 'Bonus skupienia (+10%)',
  buildings_completed: 'Ukończone budowy',
  battles_resolved: 'Rozstrzygnięte bitwy',
  threats_resolved: 'Rozwiązane zagrożenia',
};

export type I18nKey = keyof typeof pl;
export default pl;
