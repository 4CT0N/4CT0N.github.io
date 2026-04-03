use tauri::State;
use crate::db::Database;
use crate::domain::session::{self, SessionSnapshot, SessionResults, VillageState};
use crate::domain::campaign::CampaignState;
use crate::domain::threats;
use crate::domain::types::*;
use serde::{Serialize, Deserialize};
use std::sync::Mutex;

/// Holds the active focus session state.
pub struct SessionState {
    pub active: Mutex<Option<ActiveSession>>,
}

pub struct ActiveSession {
    pub session_id: String,
    pub snapshot: SessionSnapshot,
    pub focus_minutes: i64,
    pub started_at: String,
}

#[derive(Serialize, Deserialize)]
pub struct StartSessionResult {
    pub session_id: String,
    pub focus_minutes: i64,
    pub dev_mode: bool,
}

#[tauri::command]
pub fn start_focus_session(
    db: State<Database>,
    session_state: State<SessionState>,
) -> Result<StartSessionResult, String> {
    let mut active = session_state.active.lock().map_err(|e| e.to_string())?;
    if active.is_some() {
        return Err("Sesja skupienia jest już aktywna".into());
    }

    let village = db.load_village("v1").ok_or("Nie znaleziono wioski")?;
    let campaign = db.load_campaign();
    let expeditions = db.load_expeditions();
    let threats = db.load_threats();

    let focus_minutes: i64 = db.get_setting("focus_minutes")
        .unwrap_or("25".into())
        .parse().unwrap_or(25);
    let dev_mode = db.get_setting("dev_mode").unwrap_or("false".into()) == "true";

    let session_id = uuid::Uuid::new_v4().to_string();
    let snapshot = SessionSnapshot {
        village,
        expeditions,
        threats,
        campaign,
    };

    *active = Some(ActiveSession {
        session_id: session_id.clone(),
        snapshot,
        focus_minutes,
        started_at: chrono::Utc::now().to_rfc3339(),
    });

    Ok(StartSessionResult {
        session_id,
        focus_minutes,
        dev_mode,
    })
}

#[tauri::command]
pub fn complete_focus_session(
    db: State<Database>,
    session_state: State<SessionState>,
) -> Result<SessionResults, String> {
    let mut active = session_state.active.lock().map_err(|e| e.to_string())?;
    let session = active.take().ok_or("Brak aktywnej sesji skupienia")?;

    // Load current state (snapshot was saved at start)
    let mut village = db.load_village("v1").ok_or("Nie znaleziono wioski")?;
    let mut expeditions = db.load_expeditions();
    let mut threat_list = db.load_threats();
    let nodes = db.load_nodes();
    let mut campaign = db.load_campaign();

    // Simulate the focus session
    let results = session::simulate_focus_minutes(
        &mut village,
        &mut expeditions,
        &mut threat_list,
        &nodes,
        &mut campaign,
        session.focus_minutes,
        true, // flow bonus for completed session
    );

    // Maybe generate a new threat
    if threat_list.iter().filter(|t| !t.resolved).count() < 2 {
        let new_threat = threats::generate_threat(&campaign.current_era, campaign.total_focus_minutes);
        threat_list.push(new_threat);
    }

    // Save combat reports
    for er in &results.expedition_results {
        let report = CombatReport {
            id: uuid::Uuid::new_v4().to_string(),
            expedition_id: er.expedition_id.clone(),
            node_id: er.node_id.clone(),
            node_kind: er.node_kind.clone(),
            units_sent: er.units_sent.clone(),
            units_lost: er.units_lost.clone(),
            victory: er.victory,
            loot: er.loot.clone(),
            focus_minute: campaign.total_focus_minutes,
            read: false,
        };
        db.save_combat_report(&report);

        // Mark node as cleared if victory
        if er.victory {
            let all_nodes = db.load_nodes();
            let node_sector = all_nodes.iter()
                .find(|n| n.id == er.node_id)
                .map(|n| n.sector_id.clone());

            // Mark the conquered node
            if let Some(mut node) = all_nodes.into_iter().find(|n| n.id == er.node_id) {
                node.cleared = true;
                db.save_node(&node);

                let sector_id = node.sector_id.clone();

                // Discover adjacent undiscovered node in the same sector
                let all_nodes2 = db.load_nodes();
                if let Some(mut next_node) = all_nodes2.into_iter()
                    .find(|n| n.sector_id == sector_id && !n.discovered)
                {
                    next_node.discovered = true;
                    db.save_node(&next_node);
                }

                // Check if sector is cleared
                let all_nodes3 = db.load_nodes();
                let sector_cleared_count = all_nodes3.iter()
                    .filter(|n| n.sector_id == sector_id && n.cleared)
                    .count() as i32;
                if crate::domain::campaign::is_sector_cleared(sector_cleared_count) {
                    let sectors = db.load_sectors();
                    if let Some(mut s) = sectors.into_iter().find(|s| s.id == sector_id) {
                        s.cleared = true;
                        db.save_sector(&s);
                        campaign.sectors_conquered += 1;
                    }
                }
            }
        }
    }

    // Check era advancement
    if let Some(next_era) = crate::domain::campaign::can_advance_era(&campaign) {
        campaign.current_era = next_era;
        // Discover first node of new era sectors
        let mut all_nodes = db.load_nodes();
        let sectors = db.load_sectors();
        for sector in sectors.iter().filter(|s| s.era == campaign.current_era) {
            if let Some(node) = all_nodes.iter_mut().find(|n| n.sector_id == sector.id && !n.discovered) {
                node.discovered = true;
                db.save_node(node);
            }
        }
    }

    // Persist everything
    db.save_village(&village);
    db.save_expeditions(&expeditions);
    db.save_threats(&threat_list);
    db.save_campaign(&campaign);

    Ok(results)
}

#[tauri::command]
pub fn cancel_focus_session(
    db: State<Database>,
    session_state: State<SessionState>,
) -> Result<(), String> {
    let mut active = session_state.active.lock().map_err(|e| e.to_string())?;
    let session = active.take().ok_or("Brak aktywnej sesji skupienia")?;

    // Rollback: restore snapshot state
    db.save_village(&session.snapshot.village);
    db.save_expeditions(&session.snapshot.expeditions);
    db.save_threats(&session.snapshot.threats);
    db.save_campaign(&session.snapshot.campaign);

    Ok(())
}

#[tauri::command]
pub fn get_session_status(
    session_state: State<SessionState>,
) -> Result<Option<SessionStatusInfo>, String> {
    let active = session_state.active.lock().map_err(|e| e.to_string())?;
    match &*active {
        Some(session) => Ok(Some(SessionStatusInfo {
            session_id: session.session_id.clone(),
            focus_minutes: session.focus_minutes,
            started_at: session.started_at.clone(),
        })),
        None => Ok(None),
    }
}

#[derive(Serialize, Deserialize)]
pub struct SessionStatusInfo {
    pub session_id: String,
    pub focus_minutes: i64,
    pub started_at: String,
}
