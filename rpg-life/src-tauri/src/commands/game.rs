use tauri::State;
use crate::db::Database;
use crate::domain::campaign::{self, CampaignSummary};
use crate::domain::types::*;
use crate::domain::map::{MapSector, MapNode};
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize)]
pub struct GameOverview {
    pub village_id: String,
    pub village_name: String,
    pub resources: Resources,
    pub storage_caps: StorageCaps,
    pub production_per_minute: Resources,
    pub buildings: Vec<BuildingInfo>,
    pub units: Vec<UnitInfo>,
    pub army_cap: i32,
    pub build_queue: Vec<BuildQueueInfo>,
    pub threats: Vec<ThreatEvent>,
    pub expeditions: Vec<ExpeditionInfo>,
    pub campaign: CampaignSummary,
    pub unread_reports: i32,
}

#[derive(Serialize, Deserialize)]
pub struct BuildingInfo {
    pub kind: String,
    pub level: i32,
    pub max_level: i32,
}

#[derive(Serialize, Deserialize)]
pub struct UnitInfo {
    pub kind: String,
    pub count: i32,
}

#[derive(Serialize, Deserialize)]
pub struct BuildQueueInfo {
    pub id: String,
    pub building_kind: String,
    pub target_level: i32,
    pub progress: i64,
    pub build_time: i64,
    pub status: String,
}

#[derive(Serialize, Deserialize)]
pub struct ExpeditionInfo {
    pub id: String,
    pub node_name: String,
    pub travel_time: i64,
    pub travel_progress: i64,
    pub status: String,
}

#[tauri::command]
pub fn get_game_overview(db: State<Database>) -> Result<GameOverview, String> {
    let village = db.load_village("v1").ok_or("Nie znaleziono wioski")?;
    let campaign_state = db.load_campaign();
    let threats = db.load_threats();
    let expeditions = db.load_expeditions();
    let nodes = db.load_nodes();
    let reports = db.load_combat_reports();

    let buildings_typed: Vec<(BuildingKind, i32)> = village.buildings.iter()
        .filter_map(|(k, l)| BuildingKind::from_str(k).map(|bk| (bk, *l)))
        .collect();

    let production = crate::domain::economy::compute_production(&buildings_typed);
    let caps = crate::domain::economy::compute_storage_caps(&buildings_typed);
    let army_cap = crate::domain::economy::compute_army_cap(&buildings_typed);

    let building_infos: Vec<BuildingInfo> = village.buildings.iter().map(|(kind, level)| {
        let max_level = BuildingKind::from_str(kind)
            .map(|bk| crate::domain::balance::get_building_def(&bk).max_level)
            .unwrap_or(10);
        BuildingInfo { kind: kind.clone(), level: *level, max_level }
    }).collect();

    let unit_infos: Vec<UnitInfo> = village.units.iter()
        .map(|(kind, count)| UnitInfo { kind: kind.clone(), count: *count })
        .collect();

    let queue_infos: Vec<BuildQueueInfo> = village.build_queue.iter().map(|q| {
        let status_str = match q.status {
            crate::domain::types::QueueItemStatus::Pending => "pending",
            crate::domain::types::QueueItemStatus::Active => "active",
            crate::domain::types::QueueItemStatus::Completed => "completed",
            crate::domain::types::QueueItemStatus::Blocked => "blocked",
        };
        BuildQueueInfo {
            id: q.id.clone(),
            building_kind: q.building_kind.to_str().to_string(),
            target_level: q.target_level,
            progress: q.progress,
            build_time: q.build_time,
            status: status_str.to_string(),
        }
    }).collect();

    let expedition_infos: Vec<ExpeditionInfo> = expeditions.iter().map(|e| {
        let node_name = nodes.iter()
            .find(|n| n.id == e.node_id)
            .map(|n| n.name.clone())
            .unwrap_or_else(|| "Nieznany".into());
        let status_str = match e.status {
            crate::domain::types::ExpeditionStatus::Traveling => "traveling",
            crate::domain::types::ExpeditionStatus::InCombat => "in_combat",
            crate::domain::types::ExpeditionStatus::Returning => "returning",
            crate::domain::types::ExpeditionStatus::Completed => "completed",
        };
        ExpeditionInfo {
            id: e.id.clone(),
            node_name,
            travel_time: e.travel_time,
            travel_progress: e.travel_progress,
            status: status_str.to_string(),
        }
    }).collect();

    let unread_reports = reports.iter().filter(|r| !r.read).count() as i32;

    Ok(GameOverview {
        village_id: village.id,
        village_name: village.name,
        resources: village.resources,
        storage_caps: caps,
        production_per_minute: production,
        buildings: building_infos,
        units: unit_infos,
        army_cap,
        build_queue: queue_infos,
        threats,
        expeditions: expedition_infos,
        campaign: campaign::progress_summary(&campaign_state),
        unread_reports,
    })
}

#[tauri::command]
pub fn get_map_data(db: State<Database>) -> Result<MapData, String> {
    let sectors = db.load_sectors();
    let nodes = db.load_nodes();
    let expeditions = db.load_expeditions();

    Ok(MapData { sectors, nodes, expeditions: expeditions.iter().map(|e| e.node_id.clone()).collect() })
}

#[derive(Serialize, Deserialize)]
pub struct MapData {
    pub sectors: Vec<MapSector>,
    pub nodes: Vec<MapNode>,
    pub expeditions: Vec<String>, // node_ids with active expeditions
}

#[tauri::command]
pub fn get_reports(db: State<Database>) -> Result<Vec<CombatReport>, String> {
    Ok(db.load_combat_reports())
}

#[tauri::command]
pub fn mark_report_read(db: State<Database>, report_id: String) -> Result<(), String> {
    db.mark_report_read(&report_id);
    Ok(())
}

#[tauri::command]
pub fn get_settings(db: State<Database>) -> Result<GameSettings, String> {
    let focus = db.get_setting("focus_minutes").unwrap_or("25".into());
    let short_break = db.get_setting("short_break_minutes").unwrap_or("5".into());
    let dev_mode = db.get_setting("dev_mode").unwrap_or("false".into());
    let sound = db.get_setting("sound_enabled").unwrap_or("true".into());

    Ok(GameSettings {
        focus_minutes: focus.parse().unwrap_or(25),
        short_break_minutes: short_break.parse().unwrap_or(5),
        dev_mode: dev_mode == "true",
        sound_enabled: sound == "true",
    })
}

#[derive(Serialize, Deserialize)]
pub struct GameSettings {
    pub focus_minutes: i64,
    pub short_break_minutes: i64,
    pub dev_mode: bool,
    pub sound_enabled: bool,
}

#[tauri::command]
pub fn save_settings(db: State<Database>, settings: GameSettings) -> Result<(), String> {
    db.set_setting("focus_minutes", &settings.focus_minutes.to_string());
    db.set_setting("short_break_minutes", &settings.short_break_minutes.to_string());
    db.set_setting("dev_mode", if settings.dev_mode { "true" } else { "false" });
    db.set_setting("sound_enabled", if settings.sound_enabled { "true" } else { "false" });
    Ok(())
}
