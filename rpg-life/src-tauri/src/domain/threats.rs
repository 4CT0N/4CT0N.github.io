use crate::domain::types::*;
use crate::domain::economy;

/// Tick all active threats by one focus minute.
/// Returns resolved threats.
pub fn tick_threats(
    threats: &mut Vec<ThreatEvent>,
    buildings: &[(BuildingKind, i32)],
    units_at_home: &[(UnitKind, i32)],
) -> Vec<ThreatOutcome> {
    let mut outcomes = Vec::new();
    let defense_bonus = economy::compute_defense_bonus(buildings);

    for threat in threats.iter_mut() {
        if threat.resolved {
            continue;
        }

        threat.remaining_minutes -= 1;

        if threat.remaining_minutes <= 0 {
            // Threat arrives - resolve it
            let army_power = compute_home_defense(units_at_home, defense_bonus);
            let victory = army_power >= threat.strength;

            let resource_loss = if victory {
                Resources::zero()
            } else {
                let severity = (threat.strength - army_power) / threat.strength;
                Resources {
                    wood: 50.0 * severity,
                    stone: 30.0 * severity,
                    iron: 20.0 * severity,
                    food: 60.0 * severity,
                }
            };

            let outcome_text = if victory {
                "Obrona zakończona sukcesem!".to_string()
            } else {
                format!("Wróg przełamał obronę. Stracono zasoby.")
            };

            threat.resolved = true;
            threat.outcome = Some(outcome_text.clone());
            threat.resource_loss = Some(resource_loss.clone());

            outcomes.push(ThreatOutcome {
                threat_id: threat.id.clone(),
                threat_name: threat.name.clone(),
                victory,
                resource_loss,
                outcome_text,
            });
        }
    }

    outcomes
}

fn compute_home_defense(units: &[(UnitKind, i32)], defense_bonus: f64) -> f64 {
    let mut power = defense_bonus;
    for (kind, count) in units {
        let def = crate::domain::balance::get_unit_def(kind);
        power += (def.attack + def.defense) * 0.5 * *count as f64;
    }
    power
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct ThreatOutcome {
    pub threat_id: ThreatId,
    pub threat_name: String,
    pub victory: bool,
    pub resource_loss: Resources,
    pub outcome_text: String,
}

/// Generate a new threat based on era and total focus minutes.
pub fn generate_threat(era: &Era, total_focus_minutes: i64) -> ThreatEvent {
    use crate::domain::balance::*;

    let era_factor = match era {
        Era::Bronze => 1.0,
        Era::Iron => 1.5,
        Era::Steel => 2.0,
    };

    // Deterministic "random" based on total focus minutes
    let seed = total_focus_minutes;
    let countdown = THREAT_MIN_COUNTDOWN + (seed % (THREAT_MAX_COUNTDOWN - THREAT_MIN_COUNTDOWN));
    let strength = THREAT_BASE_STRENGTH + THREAT_STRENGTH_PER_ERA * era_factor
        + (total_focus_minutes as f64 * 0.05);

    let (name, description) = match (seed / 7) % 4 {
        0 => ("Wataha wilków", "Głodna wataha wilków zmierza w stronę wioski!"),
        1 => ("Najazd bandytów", "Banda rabusiów planuje napad na twoje magazyny!"),
        2 => ("Orkowy zwiad", "Orkowy oddział zwiadowczy został zauważony w pobliżu!"),
        _ => ("Dziki atak", "Dzikie bestie zbliżają się do wioski!"),
    };

    ThreatEvent {
        id: uuid::Uuid::new_v4().to_string(),
        name: name.to_string(),
        description: description.to_string(),
        strength,
        countdown_minutes: countdown,
        remaining_minutes: countdown,
        resolved: false,
        outcome: None,
        resource_loss: None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_threat_countdown() {
        let mut threats = vec![ThreatEvent {
            id: "t1".into(),
            name: "Test".into(),
            description: "Test threat".into(),
            strength: 10.0,
            countdown_minutes: 3,
            remaining_minutes: 3,
            resolved: false,
            outcome: None,
            resource_loss: None,
        }];

        let buildings = vec![(BuildingKind::Wall, 2)];
        let units = vec![(UnitKind::Infantry, 5)];

        // Tick 1
        let outcomes = tick_threats(&mut threats, &buildings, &units);
        assert!(outcomes.is_empty());
        assert_eq!(threats[0].remaining_minutes, 2);

        // Tick 2
        let outcomes = tick_threats(&mut threats, &buildings, &units);
        assert!(outcomes.is_empty());

        // Tick 3: resolves
        let outcomes = tick_threats(&mut threats, &buildings, &units);
        assert_eq!(outcomes.len(), 1);
        assert!(threats[0].resolved);
    }
}
