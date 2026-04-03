use crate::domain::types::*;
use crate::domain::balance;

/// Deterministic combat resolution.
///
/// Model:
/// - Army power = sum(unit_attack * count) for attackers
/// - Army defense = sum(unit_defense * count) + sum(unit_hp * count)
/// - Enemy has fixed attack, defense, hp
/// - Damage dealt = max(attacker_power - enemy_defense, 1)
/// - Damage received = max(enemy_attack - army_avg_defense, 1)
/// - Rounds continue until one side's HP reaches 0
/// - Casualty ratio determines units lost
///
/// Returns (victory, units_lost as fraction, remaining enemy hp fraction)
pub fn resolve_combat(
    units: &[(UnitKind, i32)],
    enemy_attack: f64,
    enemy_defense: f64,
    enemy_hp: f64,
    defense_bonus: f64,
) -> CombatResult {
    if units.is_empty() {
        return CombatResult {
            victory: false,
            casualty_ratio: 1.0,
            enemy_hp_remaining_ratio: 1.0,
        };
    }

    let mut army_attack = 0.0;
    let mut army_defense = 0.0;
    let mut army_hp = 0.0;
    let mut total_units = 0;

    for (kind, count) in units {
        let def = balance::get_unit_def(kind);
        army_attack += def.attack * *count as f64;
        army_defense += def.defense * *count as f64;
        army_hp += def.hp * *count as f64;
        total_units += count;
    }

    army_defense += defense_bonus;

    if total_units == 0 {
        return CombatResult {
            victory: false,
            casualty_ratio: 1.0,
            enemy_hp_remaining_ratio: 1.0,
        };
    }

    let avg_army_defense = army_defense / total_units as f64;

    // Damage per round
    let dmg_to_enemy = (army_attack - enemy_defense).max(1.0);
    let dmg_to_army = (enemy_attack - avg_army_defense).max(1.0);

    // Rounds to kill enemy
    let rounds_to_kill_enemy = (enemy_hp / dmg_to_enemy).ceil();
    // Rounds enemy can survive = damage army takes
    let total_army_damage = dmg_to_army * rounds_to_kill_enemy;

    let casualty_ratio = (total_army_damage / army_hp).min(1.0).max(0.0);
    let victory = rounds_to_kill_enemy * dmg_to_army < army_hp;

    let enemy_hp_remaining = if victory {
        0.0
    } else {
        let rounds_army_survives = (army_hp / dmg_to_army).ceil();
        let enemy_damage_taken = dmg_to_enemy * rounds_army_survives;
        ((enemy_hp - enemy_damage_taken) / enemy_hp).max(0.0)
    };

    CombatResult {
        victory,
        casualty_ratio,
        enemy_hp_remaining_ratio: enemy_hp_remaining,
    }
}

#[derive(Debug, Clone)]
pub struct CombatResult {
    pub victory: bool,
    pub casualty_ratio: f64,
    pub enemy_hp_remaining_ratio: f64,
}

/// Calculate units lost from a casualty ratio.
/// Distributes losses proportionally among unit types.
pub fn calculate_losses(units: &[(UnitKind, i32)], casualty_ratio: f64) -> Vec<(UnitKind, i32)> {
    units.iter().map(|(kind, count)| {
        let lost = (*count as f64 * casualty_ratio).ceil() as i32;
        (kind.clone(), lost.min(*count))
    }).collect()
}

/// Calculate loot based on victory and carrying capacity.
pub fn calculate_loot(
    units: &[(UnitKind, i32)],
    losses: &[(UnitKind, i32)],
    base_loot: &Resources,
    victory: bool,
) -> Resources {
    if !victory {
        return Resources::zero();
    }

    // Surviving units' carry capacity
    let mut total_carry = 0.0;
    for (kind, count) in units {
        let lost = losses.iter()
            .find(|(k, _)| k == kind)
            .map(|(_, l)| *l)
            .unwrap_or(0);
        let surviving = (*count - lost).max(0);
        let def = balance::get_unit_def(kind);
        total_carry += def.carry * surviving as f64;
    }

    // Loot is capped by carry capacity
    let total_loot_value = base_loot.wood + base_loot.stone + base_loot.iron + base_loot.food;
    if total_loot_value <= 0.0 {
        return Resources::zero();
    }

    let carry_factor = (total_carry / total_loot_value).min(1.0);
    base_loot.scale(carry_factor)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_deterministic_combat() {
        let units = vec![(UnitKind::Infantry, 5)];
        let r1 = resolve_combat(&units, 15.0, 10.0, 50.0, 0.0);
        let r2 = resolve_combat(&units, 15.0, 10.0, 50.0, 0.0);
        assert_eq!(r1.victory, r2.victory);
        assert!((r1.casualty_ratio - r2.casualty_ratio).abs() < f64::EPSILON);
    }

    #[test]
    fn test_overwhelming_force() {
        let units = vec![(UnitKind::Infantry, 50)];
        let result = resolve_combat(&units, 10.0, 5.0, 30.0, 0.0);
        assert!(result.victory);
        assert!(result.casualty_ratio < 0.1);
    }

    #[test]
    fn test_no_units_loses() {
        let result = resolve_combat(&[], 10.0, 5.0, 30.0, 0.0);
        assert!(!result.victory);
    }

    #[test]
    fn test_loot_limited_by_carry() {
        let units = vec![(UnitKind::Hauler, 1)]; // carry=30
        let losses = vec![(UnitKind::Hauler, 0)];
        let loot = Resources { wood: 100.0, stone: 100.0, iron: 100.0, food: 100.0 };
        let result = calculate_loot(&units, &losses, &loot, true);
        // total loot = 400, carry = 30, factor = 30/400
        let expected_each = 100.0 * 30.0 / 400.0;
        assert!((result.wood - expected_each).abs() < 0.01);
    }
}
