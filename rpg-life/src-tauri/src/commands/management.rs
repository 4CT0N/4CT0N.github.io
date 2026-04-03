use tauri::State;
use crate::db::Database;
use crate::domain::types::*;
use crate::domain::buildings::{self, BuildQueueItem};
use crate::domain::units;
use crate::domain::map::{self, Expedition, MapNode};
use crate::domain::balance;
use crate::commands::session::SessionState;
use serde::{Serialize, Deserialize};

fn ensure_break_phase(session_state: &State<SessionState>) -> Result<(), String> {
    let active = session_state.active.lock().map_err(|e| e.to_string())?;
    if active.is_some() {
        return Err("Akcja niedostępna podczas sesji skupienia".into());
    }
    Ok(())
}

#[derive(Serialize, Deserialize)]
pub struct QueueBuildingRequest {
    pub building_kind: String,
}

#[tauri::command]
pub fn queue_building(
    db: State<Database>,
    session_state: State<SessionState>,
    request: QueueBuildingRequest,
) -> Result<(), String> {
    ensure_break_phase(&session_state)?;

    let kind = BuildingKind::from_str(&request.building_kind)
        .ok_or("Nieznany typ budynku")?;

    let mut village = db.load_village("v1").ok_or("Nie znaleziono wioski")?;

    let current_level = village.buildings.iter()
        .find(|(k, _)| *k == request.building_kind)
        .map(|(_, l)| *l)
        .unwrap_or(0);

    let (cost, time) = buildings::can_queue_building(&kind, current_level, &village.build_queue)?;

    let target_level = current_level + 1
        + village.build_queue.iter()
            .filter(|q| q.building_kind == kind)
            .count() as i32;

    let item = BuildQueueItem {
        id: uuid::Uuid::new_v4().to_string(),
        building_kind: kind,
        target_level,
        cost,
        build_time: time,
        progress: 0,
        status: QueueItemStatus::Pending,
    };

    village.build_queue.push(item);
    db.save_village(&village);

    Ok(())
}

#[tauri::command]
pub fn cancel_build_queue_item(
    db: State<Database>,
    session_state: State<SessionState>,
    item_id: String,
) -> Result<(), String> {
    ensure_break_phase(&session_state)?;

    let mut village = db.load_village("v1").ok_or("Nie znaleziono wioski")?;

    let item = village.build_queue.iter()
        .find(|q| q.id == item_id)
        .ok_or("Nie znaleziono elementu kolejki")?;

    // Refund cost if not yet started
    if item.status == QueueItemStatus::Pending || item.status == QueueItemStatus::Blocked {
        village.resources.add(&item.cost);
    }

    village.build_queue.retain(|q| q.id != item_id);
    db.save_village(&village);

    Ok(())
}

#[derive(Serialize, Deserialize)]
pub struct RecruitRequest {
    pub unit_kind: String,
    pub count: i32,
}

#[tauri::command]
pub fn recruit_units(
    db: State<Database>,
    session_state: State<SessionState>,
    request: RecruitRequest,
) -> Result<(), String> {
    ensure_break_phase(&session_state)?;

    let kind = UnitKind::from_str(&request.unit_kind)
        .ok_or("Nieznany typ jednostki")?;

    let mut village = db.load_village("v1").ok_or("Nie znaleziono wioski")?;

    let current_units: Vec<(UnitKind, i32)> = village.units.iter()
        .filter_map(|(k, c)| UnitKind::from_str(k).map(|uk| (uk, *c)))
        .collect();
    let buildings_typed: Vec<(BuildingKind, i32)> = village.buildings.iter()
        .filter_map(|(k, l)| BuildingKind::from_str(k).map(|bk| (bk, *l)))
        .collect();

    let cost = units::can_recruit(&kind, request.count, &village.resources, &current_units, &buildings_typed)?;

    village.resources.subtract(&cost);

    // Add units
    let kind_str = kind.to_str().to_string();
    if let Some(u) = village.units.iter_mut().find(|(k, _)| *k == kind_str) {
        u.1 += request.count;
    } else {
        village.units.push((kind_str, request.count));
    }

    db.save_village(&village);
    Ok(())
}

#[derive(Serialize, Deserialize)]
pub struct SendExpeditionRequest {
    pub node_id: String,
    pub units: Vec<(String, i32)>,
}

#[tauri::command]
pub fn send_expedition(
    db: State<Database>,
    session_state: State<SessionState>,
    request: SendExpeditionRequest,
) -> Result<(), String> {
    ensure_break_phase(&session_state)?;

    let mut village = db.load_village("v1").ok_or("Nie znaleziono wioski")?;
    let nodes = db.load_nodes();
    let node = nodes.iter().find(|n| n.id == request.node_id)
        .ok_or("Nie znaleziono węzła na mapie")?;

    if !node.discovered {
        return Err("Węzeł nie został jeszcze odkryty".into());
    }
    if node.cleared {
        return Err("Węzeł został już oczyszczony".into());
    }

    // Check unit availability
    for (kind_str, count) in &request.units {
        let available = village.units.iter()
            .find(|(k, _)| k == kind_str)
            .map(|(_, c)| *c)
            .unwrap_or(0);
        if available < *count {
            return Err(format!("Niewystarczająca liczba jednostek: {}", kind_str));
        }
    }

    // Deduct units from village
    for (kind_str, count) in &request.units {
        if let Some(u) = village.units.iter_mut().find(|(k, _)| k == kind_str) {
            u.1 -= count;
        }
    }

    // Calculate travel time (simple: based on node distance)
    let units_typed: Vec<(UnitKind, i32)> = request.units.iter()
        .filter_map(|(k, c)| UnitKind::from_str(k).map(|uk| (uk, *c)))
        .collect();

    let distance = ((node.x * node.x + node.y * node.y) as f64).sqrt() / 50.0;
    let travel_time = map::calculate_travel_time(&units_typed, distance).max(3);

    let expedition = Expedition {
        id: uuid::Uuid::new_v4().to_string(),
        village_id: "v1".into(),
        node_id: request.node_id,
        units: request.units,
        travel_time,
        travel_progress: 0,
        status: ExpeditionStatus::Traveling,
        return_progress: 0,
    };

    let mut expeditions = db.load_expeditions();
    expeditions.push(expedition);

    db.save_village(&village);
    db.save_expeditions(&expeditions);
    Ok(())
}

#[derive(Serialize, Deserialize)]
pub struct BuildingCostInfo {
    pub cost: Resources,
    pub build_time: i64,
    pub target_level: i32,
    pub can_afford: bool,
}

#[tauri::command]
pub fn get_building_cost(
    db: State<Database>,
    building_kind: String,
) -> Result<BuildingCostInfo, String> {
    let kind = BuildingKind::from_str(&building_kind)
        .ok_or("Nieznany typ budynku")?;

    let village = db.load_village("v1").ok_or("Nie znaleziono wioski")?;

    let current_level = village.buildings.iter()
        .find(|(k, _)| *k == building_kind)
        .map(|(_, l)| *l)
        .unwrap_or(0);

    let (cost, time) = buildings::can_queue_building(&kind, current_level, &village.build_queue)?;

    let target_level = current_level + 1
        + village.build_queue.iter()
            .filter(|q| q.building_kind == kind)
            .count() as i32;

    let can_afford = village.resources.can_afford(&cost);

    Ok(BuildingCostInfo { cost, build_time: time, target_level, can_afford })
}

#[derive(Serialize, Deserialize)]
pub struct UnitCostInfo {
    pub kind: String,
    pub cost: Resources,
    pub can_afford: bool,
    pub can_recruit: bool,
    pub error: Option<String>,
}

#[tauri::command]
pub fn get_unit_costs(db: State<Database>) -> Result<Vec<UnitCostInfo>, String> {
    let village = db.load_village("v1").ok_or("Nie znaleziono wioski")?;
    let current_units: Vec<(UnitKind, i32)> = village.units.iter()
        .filter_map(|(k, c)| UnitKind::from_str(k).map(|uk| (uk, *c)))
        .collect();
    let buildings_typed: Vec<(BuildingKind, i32)> = village.buildings.iter()
        .filter_map(|(k, l)| BuildingKind::from_str(k).map(|bk| (bk, *l)))
        .collect();

    let defs = balance::unit_defs();
    let mut results = Vec::new();

    for def in &defs {
        let can = units::can_recruit(&def.kind, 1, &village.resources, &current_units, &buildings_typed);
        let cost = def.cost.clone();
        let (can_recruit_flag, error) = match can {
            Ok(_) => (true, None),
            Err(e) => (false, Some(e)),
        };

        results.push(UnitCostInfo {
            kind: def.kind.to_str().to_string(),
            cost: Resources { wood: cost.wood, stone: cost.stone, iron: cost.iron, food: cost.food },
            can_afford: village.resources.can_afford(&cost),
            can_recruit: can_recruit_flag,
            error,
        });
    }

    Ok(results)
}

#[tauri::command]
pub fn advance_era(
    db: State<Database>,
    session_state: State<SessionState>,
) -> Result<(), String> {
    ensure_break_phase(&session_state)?;

    let mut campaign = db.load_campaign();
    if let Some(next) = crate::domain::campaign::can_advance_era(&campaign) {
        campaign.current_era = next;
        db.save_campaign(&campaign);
        Ok(())
    } else {
        Err("Nie można jeszcze awansować do następnej ery".into())
    }
}
