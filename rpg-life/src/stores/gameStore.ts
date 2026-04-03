import { create } from 'zustand';
import { invoke } from '@tauri-apps/api/core';

// Types matching Rust structs
export interface Resources {
  wood: number;
  stone: number;
  iron: number;
  food: number;
}

export interface StorageCaps {
  wood: number;
  stone: number;
  iron: number;
  food: number;
}

export interface BuildingInfo {
  kind: string;
  level: number;
  max_level: number;
}

export interface UnitInfo {
  kind: string;
  count: number;
}

export interface BuildQueueInfo {
  id: string;
  building_kind: string;
  target_level: number;
  progress: number;
  build_time: number;
  status: string;
}

export interface ThreatEvent {
  id: string;
  name: string;
  description: string;
  strength: number;
  countdown_minutes: number;
  remaining_minutes: number;
  resolved: boolean;
  outcome: string | null;
}

export interface ExpeditionInfo {
  id: string;
  node_name: string;
  travel_time: number;
  travel_progress: number;
  status: string;
}

export interface CampaignSummary {
  era: string;
  total_focus_minutes: number;
  total_sessions: number;
  sectors_conquered: number;
  villages_owned: number;
  next_era: string | null;
  minutes_to_next_era: number;
  sectors_to_next_era: number;
}

export interface GameOverview {
  village_id: string;
  village_name: string;
  resources: Resources;
  storage_caps: StorageCaps;
  production_per_minute: Resources;
  buildings: BuildingInfo[];
  units: UnitInfo[];
  army_cap: number;
  build_queue: BuildQueueInfo[];
  threats: ThreatEvent[];
  expeditions: ExpeditionInfo[];
  campaign: CampaignSummary;
  unread_reports: number;
}

export interface CombatReport {
  id: string;
  expedition_id: string;
  node_id: string;
  node_kind: string;
  units_sent: [string, number][];
  units_lost: [string, number][];
  victory: boolean;
  loot: Resources;
  focus_minute: number;
  read: boolean;
}

export interface MapSector {
  id: string;
  name: string;
  era: string;
  order: number;
  cleared: boolean;
}

export interface MapNode {
  id: string;
  sector_id: string;
  kind: string;
  name: string;
  discovered: boolean;
  cleared: boolean;
  x: number;
  y: number;
}

export interface MapData {
  sectors: MapSector[];
  nodes: MapNode[];
  expeditions: string[];
}

export interface SessionResults {
  minutes_simulated: number;
  resources_gained: Resources;
  buildings_completed: [string, number][];
  expedition_results: any[];
  threat_outcomes: any[];
  flow_bonus_applied: boolean;
}

export interface GameSettings {
  focus_minutes: number;
  short_break_minutes: number;
  dev_mode: boolean;
  sound_enabled: boolean;
}

export interface UnitCostInfo {
  kind: string;
  cost: Resources;
  can_afford: boolean;
  can_recruit: boolean;
  error: string | null;
}

type Screen = 'dashboard' | 'focus' | 'break' | 'map' | 'barracks' | 'reports' | 'tech' | 'settings';

interface GameState {
  screen: Screen;
  overview: GameOverview | null;
  mapData: MapData | null;
  reports: CombatReport[];
  settings: GameSettings;
  sessionResults: SessionResults | null;
  unitCosts: UnitCostInfo[];

  // Focus session state
  focusActive: boolean;
  focusSessionId: string | null;
  focusMinutes: number;
  focusDevMode: boolean;
  focusElapsedMs: number;

  // Break state
  breakActive: boolean;
  breakElapsedMs: number;

  // Actions
  setScreen: (s: Screen) => void;
  loadOverview: () => Promise<void>;
  loadMapData: () => Promise<void>;
  loadReports: () => Promise<void>;
  loadSettings: () => Promise<void>;
  loadUnitCosts: () => Promise<void>;
  startFocus: () => Promise<void>;
  completeFocus: () => Promise<void>;
  cancelFocus: () => Promise<void>;
  startBreak: () => void;
  endBreak: () => void;
  tickFocus: (deltaMs: number) => void;
  tickBreak: (deltaMs: number) => void;
  queueBuilding: (kind: string) => Promise<void>;
  cancelQueueItem: (id: string) => Promise<void>;
  recruitUnits: (kind: string, count: number) => Promise<void>;
  sendExpedition: (nodeId: string, units: [string, number][]) => Promise<void>;
  saveSettings: (s: GameSettings) => Promise<void>;
  markReportRead: (id: string) => Promise<void>;
  advanceEra: () => Promise<void>;
}

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'dashboard',
  overview: null,
  mapData: null,
  reports: [],
  settings: { focus_minutes: 25, short_break_minutes: 5, dev_mode: false, sound_enabled: true },
  sessionResults: null,
  unitCosts: [],

  focusActive: false,
  focusSessionId: null,
  focusMinutes: 25,
  focusDevMode: false,
  focusElapsedMs: 0,

  breakActive: false,
  breakElapsedMs: 0,

  setScreen: (s) => set({ screen: s }),

  loadOverview: async () => {
    try {
      const overview = await invoke<GameOverview>('get_game_overview');
      set({ overview });
    } catch (e) {
      console.error('Failed to load overview:', e);
    }
  },

  loadMapData: async () => {
    try {
      const mapData = await invoke<MapData>('get_map_data');
      set({ mapData });
    } catch (e) {
      console.error('Failed to load map:', e);
    }
  },

  loadReports: async () => {
    try {
      const reports = await invoke<CombatReport[]>('get_reports');
      set({ reports });
    } catch (e) {
      console.error('Failed to load reports:', e);
    }
  },

  loadSettings: async () => {
    try {
      const settings = await invoke<GameSettings>('get_settings');
      set({ settings });
    } catch (e) {
      console.error('Failed to load settings:', e);
    }
  },

  loadUnitCosts: async () => {
    try {
      const unitCosts = await invoke<UnitCostInfo[]>('get_unit_costs');
      set({ unitCosts });
    } catch (e) {
      console.error('Failed to load unit costs:', e);
    }
  },

  startFocus: async () => {
    try {
      const result = await invoke<{ session_id: string; focus_minutes: number; dev_mode: boolean }>('start_focus_session');
      set({
        focusActive: true,
        focusSessionId: result.session_id,
        focusMinutes: result.focus_minutes,
        focusDevMode: result.dev_mode,
        focusElapsedMs: 0,
        screen: 'focus',
        sessionResults: null,
      });
    } catch (e) {
      console.error('Failed to start focus:', e);
    }
  },

  completeFocus: async () => {
    try {
      const results = await invoke<SessionResults>('complete_focus_session');
      set({
        focusActive: false,
        focusSessionId: null,
        sessionResults: results,
        screen: 'break',
        breakActive: true,
        breakElapsedMs: 0,
      });
      get().loadOverview();
    } catch (e) {
      console.error('Failed to complete focus:', e);
    }
  },

  cancelFocus: async () => {
    try {
      await invoke('cancel_focus_session');
      set({
        focusActive: false,
        focusSessionId: null,
        focusElapsedMs: 0,
        screen: 'dashboard',
      });
      get().loadOverview();
    } catch (e) {
      console.error('Failed to cancel focus:', e);
    }
  },

  startBreak: () => {
    set({ breakActive: true, breakElapsedMs: 0, screen: 'break' });
  },

  endBreak: () => {
    set({ breakActive: false, breakElapsedMs: 0, screen: 'dashboard', sessionResults: null });
    get().loadOverview();
  },

  tickFocus: (deltaMs) => {
    const state = get();
    const newElapsed = state.focusElapsedMs + deltaMs;
    const totalMs = state.focusDevMode
      ? state.focusMinutes * 1000  // 1 second = 1 minute in dev mode
      : state.focusMinutes * 60 * 1000;

    if (newElapsed >= totalMs) {
      state.completeFocus();
    } else {
      set({ focusElapsedMs: newElapsed });
    }
  },

  tickBreak: (deltaMs) => {
    const state = get();
    const newElapsed = state.breakElapsedMs + deltaMs;
    const totalMs = state.settings.short_break_minutes * 60 * 1000;

    if (newElapsed >= totalMs) {
      state.endBreak();
    } else {
      set({ breakElapsedMs: newElapsed });
    }
  },

  queueBuilding: async (kind) => {
    try {
      await invoke('queue_building', { request: { building_kind: kind } });
      get().loadOverview();
    } catch (e) {
      console.error('Failed to queue building:', e);
    }
  },

  cancelQueueItem: async (id) => {
    try {
      await invoke('cancel_build_queue_item', { itemId: id });
      get().loadOverview();
    } catch (e) {
      console.error('Failed to cancel queue item:', e);
    }
  },

  recruitUnits: async (kind, count) => {
    try {
      await invoke('recruit_units', { request: { unit_kind: kind, count } });
      get().loadOverview();
      get().loadUnitCosts();
    } catch (e) {
      console.error('Failed to recruit:', e);
    }
  },

  sendExpedition: async (nodeId, units) => {
    try {
      await invoke('send_expedition', { request: { node_id: nodeId, units } });
      get().loadOverview();
      get().loadMapData();
    } catch (e) {
      console.error('Failed to send expedition:', e);
    }
  },

  saveSettings: async (s) => {
    try {
      await invoke('save_settings', { settings: s });
      set({ settings: s });
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  },

  markReportRead: async (id) => {
    try {
      await invoke('mark_report_read', { reportId: id });
      get().loadReports();
      get().loadOverview();
    } catch (e) {
      console.error('Failed to mark report:', e);
    }
  },

  advanceEra: async () => {
    try {
      await invoke('advance_era');
      get().loadOverview();
    } catch (e) {
      console.error('Failed to advance era:', e);
    }
  },
}));
