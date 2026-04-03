use crate::domain::types::*;
use crate::domain::balance;

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct CampaignState {
    pub current_era: Era,
    pub total_focus_minutes: i64,
    pub total_sessions_completed: i64,
    pub sectors_conquered: i32,
    pub villages_owned: i32,
}

impl CampaignState {
    pub fn new() -> Self {
        Self {
            current_era: Era::Bronze,
            total_focus_minutes: 0,
            total_sessions_completed: 0,
            sectors_conquered: 0,
            villages_owned: 1,
        }
    }
}

/// Check if player can advance to next era.
pub fn can_advance_era(state: &CampaignState) -> Option<Era> {
    let next = state.current_era.next()?;
    let required_minutes = balance::ERA_UNLOCK_FOCUS_MINUTES[next.index() as usize];
    let required_sectors = balance::SECTORS_PER_ERA * state.current_era.index();

    if state.total_focus_minutes >= required_minutes
        && state.sectors_conquered >= required_sectors
    {
        Some(next)
    } else {
        None
    }
}

/// Check if a sector is fully cleared.
pub fn is_sector_cleared(cleared_nodes: i32) -> bool {
    cleared_nodes >= balance::NODES_PER_SECTOR
}

/// Generate campaign progress summary.
pub fn progress_summary(state: &CampaignState) -> CampaignSummary {
    let next_era = state.current_era.next();
    let next_era_minutes = next_era.as_ref()
        .map(|e| balance::ERA_UNLOCK_FOCUS_MINUTES[e.index() as usize])
        .unwrap_or(0);
    let next_era_sectors = next_era.as_ref()
        .map(|_| balance::SECTORS_PER_ERA * state.current_era.index())
        .unwrap_or(0);

    CampaignSummary {
        era: state.current_era.clone(),
        total_focus_minutes: state.total_focus_minutes,
        total_sessions: state.total_sessions_completed,
        sectors_conquered: state.sectors_conquered,
        villages_owned: state.villages_owned,
        next_era: next_era.clone(),
        minutes_to_next_era: next_era_minutes,
        sectors_to_next_era: next_era_sectors,
    }
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct CampaignSummary {
    pub era: Era,
    pub total_focus_minutes: i64,
    pub total_sessions: i64,
    pub sectors_conquered: i32,
    pub villages_owned: i32,
    pub next_era: Option<Era>,
    pub minutes_to_next_era: i64,
    pub sectors_to_next_era: i32,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_era_progression() {
        let state = CampaignState {
            current_era: Era::Bronze,
            total_focus_minutes: 150,
            total_sessions_completed: 6,
            sectors_conquered: 0,
            villages_owned: 1,
        };
        // Bronze -> Iron needs 120 min + 0 sectors (SECTORS_PER_ERA * 0)
        let next = can_advance_era(&state);
        assert_eq!(next, Some(Era::Iron));
    }

    #[test]
    fn test_cannot_advance_insufficient_minutes() {
        let state = CampaignState {
            current_era: Era::Bronze,
            total_focus_minutes: 50,
            total_sessions_completed: 2,
            sectors_conquered: 0,
            villages_owned: 1,
        };
        let next = can_advance_era(&state);
        assert_eq!(next, None);
    }

    #[test]
    fn test_steel_is_final() {
        let state = CampaignState {
            current_era: Era::Steel,
            total_focus_minutes: 1000,
            total_sessions_completed: 40,
            sectors_conquered: 20,
            villages_owned: 5,
        };
        assert_eq!(can_advance_era(&state), None);
    }
}
