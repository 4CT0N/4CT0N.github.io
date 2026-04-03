use crate::domain::types::*;
use crate::domain::balance;
use crate::domain::economy;

/// Check if a unit can be recruited.
pub fn can_recruit(
    kind: &UnitKind,
    count: i32,
    resources: &Resources,
    current_units: &[(UnitKind, i32)],
    buildings: &[(BuildingKind, i32)],
) -> Result<Resources, String> {
    let def = balance::get_unit_def(kind);
    let total_cost = def.cost.scale(count as f64);

    if !resources.can_afford(&total_cost) {
        return Err("Niewystarczające zasoby".into());
    }

    let current_total: i32 = current_units.iter().map(|(_, c)| c).sum();
    let army_cap = economy::compute_army_cap(buildings);

    if current_total + count > army_cap {
        return Err(format!("Przekroczono limit armii ({}/{})", current_total + count, army_cap));
    }

    // Check building requirements
    match kind {
        UnitKind::Scout => {
            if !buildings.iter().any(|(k, l)| *k == BuildingKind::ScoutLodge && *l >= 1) {
                return Err("Wymagana Chata Zwiadowców".into());
            }
        }
        UnitKind::Cavalry => {
            if !buildings.iter().any(|(k, l)| *k == BuildingKind::Barracks && *l >= 2) {
                return Err("Wymagane Koszary poziom 2".into());
            }
        }
        UnitKind::Siege => {
            if !buildings.iter().any(|(k, l)| *k == BuildingKind::Workshop && *l >= 1) {
                return Err("Wymagany Warsztat".into());
            }
        }
        _ => {}
    }

    Ok(total_cost)
}
