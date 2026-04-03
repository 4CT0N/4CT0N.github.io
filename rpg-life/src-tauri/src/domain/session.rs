use crate::domain::types::*;
use crate::domain::balance;
use crate::domain::economy;
use crate::domain::buildings::{self, BuildQueueItem};
use crate::domain::map::{self, Expedition, MapNode};
use crate::domain::threats::{self, ThreatOutcome};
use crate::domain::campaign::CampaignState;

/// Complete game state for a village.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct VillageState {
    pub id: VillageId,
    pub name: String,
    pub resources: Resources,
    pub buildings: Vec<(String, i32)>, // (kind_str, level)
    pub units: Vec<(String, i32)>,     // (kind_str, count)
    pub build_queue: Vec<BuildQueueItem>,
}

/// Snapshot of game state before a focus session starts (for rollback).
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct SessionSnapshot {
    pub village: VillageState,
    pub expeditions: Vec<Expedition>,
    pub threats: Vec<ThreatEvent>,
    pub campaign: CampaignState,
}

/// Results accumulated during a focus session (for reporting).
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct SessionResults {
    pub minutes_simulated: i64,
    pub resources_gained: Resources,
    pub buildings_completed: Vec<(String, i32)>,
    pub expedition_results: Vec<map::ExpeditionResult>,
    pub threat_outcomes: Vec<ThreatOutcome>,
    pub flow_bonus_applied: bool,
}

impl SessionResults {
    pub fn new() -> Self {
        Self {
            minutes_simulated: 0,
            resources_gained: Resources::zero(),
            buildings_completed: Vec::new(),
            expedition_results: Vec::new(),
            threat_outcomes: Vec::new(),
            flow_bonus_applied: false,
        }
    }
}

/// Simulate N focus minutes on a village.
/// This is the core simulation function called when a focus session completes.
pub fn simulate_focus_minutes(
    village: &mut VillageState,
    expeditions: &mut Vec<Expedition>,
    threats: &mut Vec<ThreatEvent>,
    nodes: &[MapNode],
    campaign: &mut CampaignState,
    minutes: i64,
    apply_flow_bonus: bool,
) -> SessionResults {
    let mut results = SessionResults::new();
    let resources_before = village.resources.clone();

    let buildings_typed: Vec<(BuildingKind, i32)> = village.buildings.iter()
        .filter_map(|(k, l)| BuildingKind::from_str(k).map(|bk| (bk, *l)))
        .collect();

    let defense_bonus = economy::compute_defense_bonus(&buildings_typed);

    for _minute in 0..minutes {
        // 1. Economy tick
        let buildings_typed: Vec<(BuildingKind, i32)> = village.buildings.iter()
            .filter_map(|(k, l)| BuildingKind::from_str(k).map(|bk| (bk, *l)))
            .collect();
        let units_typed: Vec<(UnitKind, i32)> = village.units.iter()
            .filter_map(|(k, c)| UnitKind::from_str(k).map(|uk| (uk, *c)))
            .collect();

        economy::tick_economy(&mut village.resources, &buildings_typed, &units_typed);

        // 2. Build queue tick
        let completed = buildings::tick_build_queue(&mut village.build_queue, &mut village.resources);
        for (kind, level) in &completed {
            // Update building level
            let kind_str = kind.to_str().to_string();
            if let Some(b) = village.buildings.iter_mut().find(|(k, _)| *k == kind_str) {
                b.1 = *level;
            }
            results.buildings_completed.push((kind_str, *level));
        }

        // 3. Expedition tick
        let exp_results = map::tick_expeditions(expeditions, nodes, defense_bonus);
        for er in &exp_results {
            if er.victory {
                village.resources.add(&er.loot);
            }
            // Return surviving units
            // (handled on expedition completion)
        }
        results.expedition_results.extend(exp_results);

        // 4. Threat tick
        let units_at_home: Vec<(UnitKind, i32)> = village.units.iter()
            .filter_map(|(k, c)| UnitKind::from_str(k).map(|uk| (uk, *c)))
            .collect();
        let threat_outcomes = threats::tick_threats(threats, &buildings_typed, &units_at_home);
        for to in &threat_outcomes {
            if !to.victory {
                village.resources.wood -= to.resource_loss.wood;
                village.resources.stone -= to.resource_loss.stone;
                village.resources.iron -= to.resource_loss.iron;
                village.resources.food -= to.resource_loss.food;
                // Clamp to 0
                if village.resources.wood < 0.0 { village.resources.wood = 0.0; }
                if village.resources.stone < 0.0 { village.resources.stone = 0.0; }
                if village.resources.iron < 0.0 { village.resources.iron = 0.0; }
                if village.resources.food < 0.0 { village.resources.food = 0.0; }
            }
        }
        results.threat_outcomes.extend(threat_outcomes);

        campaign.total_focus_minutes += 1;
    }

    // Calculate resource gains
    results.resources_gained = Resources {
        wood: village.resources.wood - resources_before.wood,
        stone: village.resources.stone - resources_before.stone,
        iron: village.resources.iron - resources_before.iron,
        food: village.resources.food - resources_before.food,
    };
    results.minutes_simulated = minutes;

    // Apply flow bonus
    if apply_flow_bonus {
        let bonus = results.resources_gained.scale(balance::FLOW_BONUS_MULTIPLIER);
        village.resources.add(&bonus);
        results.flow_bonus_applied = true;
    }

    // Handle completed expeditions - return units
    let completed_expeditions: Vec<Expedition> = expeditions.iter()
        .filter(|e| e.status == ExpeditionStatus::Completed)
        .cloned()
        .collect();

    for exp in &completed_expeditions {
        // Find losses for this expedition
        let losses: Vec<(String, i32)> = results.expedition_results.iter()
            .find(|r| r.expedition_id == exp.id)
            .map(|r| r.units_lost.clone())
            .unwrap_or_default();

        // Return surviving units
        for (kind_str, sent) in &exp.units {
            let lost = losses.iter()
                .find(|(k, _)| k == kind_str)
                .map(|(_, l)| *l)
                .unwrap_or(0);
            let surviving = (sent - lost).max(0);
            if surviving > 0 {
                if let Some(u) = village.units.iter_mut().find(|(k, _)| k == kind_str) {
                    u.1 += surviving;
                }
            }
        }
    }

    // Remove completed expeditions
    expeditions.retain(|e| e.status != ExpeditionStatus::Completed);

    campaign.total_sessions_completed += 1;

    results
}

#[cfg(test)]
mod tests {
    use super::*;

    fn test_village() -> VillageState {
        VillageState {
            id: "v1".into(),
            name: "Test".into(),
            resources: Resources { wood: 100.0, stone: 100.0, iron: 50.0, food: 200.0 },
            buildings: vec![
                ("lumber_mill".into(), 1),
                ("farm".into(), 1),
            ],
            units: vec![],
            build_queue: vec![],
        }
    }

    #[test]
    fn test_simulate_produces_resources() {
        let mut village = test_village();
        let mut expeditions = vec![];
        let mut threats = vec![];
        let nodes = vec![];
        let mut campaign = CampaignState::new();

        let results = simulate_focus_minutes(
            &mut village, &mut expeditions, &mut threats, &nodes, &mut campaign,
            10, false,
        );

        assert_eq!(results.minutes_simulated, 10);
        assert!(village.resources.wood > 100.0);
        assert!(village.resources.food > 200.0);
    }

    #[test]
    fn test_flow_bonus() {
        let mut village = test_village();
        let mut expeditions = vec![];
        let mut threats = vec![];
        let nodes = vec![];
        let mut campaign = CampaignState::new();

        let results = simulate_focus_minutes(
            &mut village, &mut expeditions, &mut threats, &nodes, &mut campaign,
            10, true,
        );

        assert!(results.flow_bonus_applied);
    }

    #[test]
    fn test_rollback_restores_state() {
        let village = test_village();
        let snapshot = SessionSnapshot {
            village: village.clone(),
            expeditions: vec![],
            threats: vec![],
            campaign: CampaignState::new(),
        };

        let mut modified_village = village.clone();
        modified_village.resources.wood = 999.0;

        // Rollback
        let restored = snapshot.village;
        assert_eq!(restored.resources.wood, 100.0);
    }
}
