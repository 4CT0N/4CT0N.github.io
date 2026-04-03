use crate::domain::types::*;
use crate::domain::balance;
use crate::domain::combat;

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct MapSector {
    pub id: SectorId,
    pub name: String,
    pub era: Era,
    pub order: i32,
    pub cleared: bool,
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct MapNode {
    pub id: NodeId,
    pub sector_id: SectorId,
    pub kind: NodeKind,
    pub name: String,
    pub discovered: bool,
    pub cleared: bool,
    pub x: f64,
    pub y: f64,
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct Expedition {
    pub id: ExpeditionId,
    pub node_id: NodeId,
    pub units: Vec<(String, i32)>, // (unit_kind_str, count)
    pub travel_time: i64,         // focus minutes to arrive
    pub travel_progress: i64,     // focus minutes traveled
    pub status: ExpeditionStatus,
    pub return_progress: i64,
    pub village_id: VillageId,
}

impl Expedition {
    pub fn arrival_eta(&self) -> i64 {
        self.travel_time - self.travel_progress
    }

    pub fn is_arrived(&self) -> bool {
        self.travel_progress >= self.travel_time
    }

    pub fn is_returned(&self) -> bool {
        self.status == ExpeditionStatus::Returning
            && self.return_progress >= self.travel_time
    }
}

/// Calculate travel time based on slowest unit and distance.
pub fn calculate_travel_time(units: &[(UnitKind, i32)], distance: f64) -> i64 {
    let slowest_speed = units.iter()
        .map(|(kind, _)| balance::get_unit_def(kind).speed)
        .fold(f64::MAX, f64::min);

    if slowest_speed <= 0.0 {
        return 999;
    }

    (distance / slowest_speed).ceil() as i64
}

/// Tick expeditions by one focus minute.
/// Returns completed expedition resolutions.
pub fn tick_expeditions(
    expeditions: &mut Vec<Expedition>,
    nodes: &[MapNode],
    defense_bonus: f64,
) -> Vec<ExpeditionResult> {
    let mut results = Vec::new();

    for exp in expeditions.iter_mut() {
        match exp.status {
            ExpeditionStatus::Traveling => {
                exp.travel_progress += 1;
                if exp.is_arrived() {
                    exp.status = ExpeditionStatus::InCombat;
                    // Resolve combat immediately
                    let node = nodes.iter().find(|n| n.id == exp.node_id);
                    if let Some(node) = node {
                        let node_def = balance::get_node_def(&node.kind);
                        let units: Vec<(UnitKind, i32)> = exp.units.iter()
                            .filter_map(|(k, c)| UnitKind::from_str(k).map(|uk| (uk, *c)))
                            .collect();

                        let combat_result = combat::resolve_combat(
                            &units,
                            node_def.enemy_attack,
                            node_def.enemy_defense,
                            node_def.enemy_hp,
                            defense_bonus,
                        );

                        let losses = combat::calculate_losses(&units, combat_result.casualty_ratio);
                        let loot = combat::calculate_loot(
                            &units, &losses, &node_def.base_loot, combat_result.victory,
                        );

                        results.push(ExpeditionResult {
                            expedition_id: exp.id.clone(),
                            node_id: exp.node_id.clone(),
                            node_kind: node.kind.to_str().to_string(),
                            victory: combat_result.victory,
                            units_sent: exp.units.clone(),
                            units_lost: losses.iter()
                                .map(|(k, c)| (k.to_str().to_string(), *c))
                                .collect(),
                            loot: loot.clone(),
                        });

                        exp.status = ExpeditionStatus::Returning;
                        exp.return_progress = 0;
                    }
                }
            }
            ExpeditionStatus::Returning => {
                exp.return_progress += 1;
                if exp.is_returned() {
                    exp.status = ExpeditionStatus::Completed;
                }
            }
            _ => {}
        }
    }

    results
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct ExpeditionResult {
    pub expedition_id: ExpeditionId,
    pub node_id: NodeId,
    pub node_kind: String,
    pub victory: bool,
    pub units_sent: Vec<(String, i32)>,
    pub units_lost: Vec<(String, i32)>,
    pub loot: Resources,
}
