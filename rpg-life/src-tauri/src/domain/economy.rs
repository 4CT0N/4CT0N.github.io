use crate::domain::types::*;
use crate::domain::balance;

/// Compute total production per focus minute for a village.
pub fn compute_production(buildings: &[(BuildingKind, i32)]) -> Resources {
    let mut prod = Resources::zero();
    for (kind, level) in buildings {
        if *level <= 0 { continue; }
        let def = balance::get_building_def(kind);
        prod.add(&def.production_per_minute.scale(*level as f64));
    }
    prod
}

/// Compute total storage caps from base + building bonuses.
pub fn compute_storage_caps(buildings: &[(BuildingKind, i32)]) -> StorageCaps {
    let base = balance::starting_storage_caps();
    let mut caps = StorageCaps {
        wood: base.wood,
        stone: base.stone,
        iron: base.iron,
        food: base.food,
    };
    for (kind, level) in buildings {
        if *level <= 0 { continue; }
        let def = balance::get_building_def(kind);
        caps.wood += def.storage_bonus.wood * *level as f64;
        caps.stone += def.storage_bonus.stone * *level as f64;
        caps.iron += def.storage_bonus.iron * *level as f64;
        caps.food += def.storage_bonus.food * *level as f64;
    }
    caps
}

/// Compute army cap from base + barracks levels.
pub fn compute_army_cap(buildings: &[(BuildingKind, i32)]) -> i32 {
    let mut cap = balance::BASE_ARMY_CAP;
    for (kind, level) in buildings {
        if *level <= 0 { continue; }
        let def = balance::get_building_def(kind);
        cap += def.army_cap_bonus * level;
    }
    cap
}

/// Compute defense bonus from walls.
pub fn compute_defense_bonus(buildings: &[(BuildingKind, i32)]) -> f64 {
    let mut defense = 0.0;
    for (kind, level) in buildings {
        if *level <= 0 { continue; }
        let def = balance::get_building_def(kind);
        defense += def.defense_bonus * *level as f64;
    }
    defense
}

/// Compute food upkeep from all units per minute.
pub fn compute_food_upkeep(units: &[(UnitKind, i32)]) -> f64 {
    let mut upkeep = 0.0;
    for (kind, count) in units {
        let def = balance::get_unit_def(kind);
        upkeep += def.food_upkeep * *count as f64;
    }
    upkeep
}

/// Simulate one focus minute of economy.
/// Returns the updated resources (clamped to storage caps).
pub fn tick_economy(
    resources: &mut Resources,
    buildings: &[(BuildingKind, i32)],
    units: &[(UnitKind, i32)],
) {
    let production = compute_production(buildings);
    let upkeep = compute_food_upkeep(units);
    let caps = compute_storage_caps(buildings);

    resources.add(&production);
    resources.food -= upkeep;
    if resources.food < 0.0 {
        resources.food = 0.0;
    }
    resources.clamp_to(&caps.as_resources());
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_production_calculation() {
        let buildings = vec![
            (BuildingKind::LumberMill, 2),
            (BuildingKind::Farm, 1),
        ];
        let prod = compute_production(&buildings);
        assert_eq!(prod.wood, 4.0); // 2.0 * 2
        assert_eq!(prod.food, 3.0); // 3.0 * 1
        assert_eq!(prod.stone, 0.0);
        assert_eq!(prod.iron, 0.0);
    }

    #[test]
    fn test_storage_caps() {
        let buildings = vec![(BuildingKind::Warehouse, 2)];
        let caps = compute_storage_caps(&buildings);
        assert_eq!(caps.wood, 500.0 + 200.0 * 2.0);
        assert_eq!(caps.stone, 500.0 + 200.0 * 2.0);
    }

    #[test]
    fn test_tick_clamps_to_cap() {
        let buildings = vec![(BuildingKind::LumberMill, 1)];
        let mut resources = Resources { wood: 499.0, stone: 0.0, iron: 0.0, food: 100.0 };
        tick_economy(&mut resources, &buildings, &[]);
        // wood production is 2.0, but cap is 500.0
        assert_eq!(resources.wood, 500.0);
    }

    #[test]
    fn test_food_upkeep() {
        let units = vec![(UnitKind::Infantry, 10)];
        let upkeep = compute_food_upkeep(&units);
        assert!((upkeep - 5.0).abs() < 0.001); // 0.5 * 10
    }

    #[test]
    fn test_army_cap() {
        let buildings = vec![(BuildingKind::Barracks, 3)];
        let cap = compute_army_cap(&buildings);
        assert_eq!(cap, balance::BASE_ARMY_CAP + 30); // 10 * 3
    }
}
