use crate::db::Database;
use crate::domain::types::*;
use crate::domain::buildings::BuildQueueItem;
use crate::domain::map::{Expedition, MapNode, MapSector};
use crate::domain::campaign::CampaignState;
use crate::domain::session::VillageState;

impl Database {
    // -- Campaign --
    pub fn load_campaign(&self) -> CampaignState {
        let conn = self.conn.lock().unwrap();
        conn.query_row(
            "SELECT current_era, total_focus_minutes, total_sessions_completed, sectors_conquered, villages_owned FROM campaign WHERE id = 1",
            [],
            |row| {
                Ok(CampaignState {
                    current_era: Era::from_index(row.get(0)?),
                    total_focus_minutes: row.get(1)?,
                    total_sessions_completed: row.get(2)?,
                    sectors_conquered: row.get(3)?,
                    villages_owned: row.get(4)?,
                })
            },
        ).unwrap_or_else(|_| CampaignState::new())
    }

    pub fn save_campaign(&self, state: &CampaignState) {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "INSERT OR REPLACE INTO campaign (id, current_era, total_focus_minutes, total_sessions_completed, sectors_conquered, villages_owned) VALUES (1, ?1, ?2, ?3, ?4, ?5)",
            rusqlite::params![
                state.current_era.index(),
                state.total_focus_minutes,
                state.total_sessions_completed,
                state.sectors_conquered,
                state.villages_owned,
            ],
        ).unwrap();
    }

    // -- Village --
    pub fn load_village(&self, village_id: &str) -> Option<VillageState> {
        let conn = self.conn.lock().unwrap();
        let village = conn.query_row(
            "SELECT id, name, wood, stone, iron, food FROM villages WHERE id = ?1",
            [village_id],
            |row| {
                Ok(VillageState {
                    id: row.get(0)?,
                    name: row.get(1)?,
                    resources: Resources {
                        wood: row.get(2)?,
                        stone: row.get(3)?,
                        iron: row.get(4)?,
                        food: row.get(5)?,
                    },
                    buildings: Vec::new(),
                    units: Vec::new(),
                    build_queue: Vec::new(),
                })
            },
        ).ok()?;

        let mut village = village;

        // Load buildings
        let mut stmt = conn.prepare(
            "SELECT kind, level FROM village_buildings WHERE village_id = ?1"
        ).unwrap();
        village.buildings = stmt.query_map([village_id], |row| {
            Ok((row.get::<_, String>(0)?, row.get::<_, i32>(1)?))
        }).unwrap().filter_map(|r| r.ok()).collect();

        // Load units
        let mut stmt = conn.prepare(
            "SELECT kind, count FROM village_units WHERE village_id = ?1"
        ).unwrap();
        village.units = stmt.query_map([village_id], |row| {
            Ok((row.get::<_, String>(0)?, row.get::<_, i32>(1)?))
        }).unwrap().filter_map(|r| r.ok()).collect();

        // Load build queue
        let mut stmt = conn.prepare(
            "SELECT id, building_kind, target_level, cost_wood, cost_stone, cost_iron, cost_food, build_time, progress, status FROM build_queue WHERE village_id = ?1 ORDER BY queue_order"
        ).unwrap();
        village.build_queue = stmt.query_map([village_id], |row| {
            let status_str: String = row.get(9)?;
            let status = match status_str.as_str() {
                "active" => QueueItemStatus::Active,
                "completed" => QueueItemStatus::Completed,
                "blocked" => QueueItemStatus::Blocked,
                _ => QueueItemStatus::Pending,
            };
            Ok(BuildQueueItem {
                id: row.get(0)?,
                building_kind: BuildingKind::from_str(&row.get::<_, String>(1)?).unwrap_or(BuildingKind::LumberMill),
                target_level: row.get(2)?,
                cost: Resources {
                    wood: row.get(3)?,
                    stone: row.get(4)?,
                    iron: row.get(5)?,
                    food: row.get(6)?,
                },
                build_time: row.get(7)?,
                progress: row.get(8)?,
                status,
            })
        }).unwrap().filter_map(|r| r.ok()).collect();

        Some(village)
    }

    pub fn save_village(&self, village: &VillageState) {
        let conn = self.conn.lock().unwrap();

        conn.execute(
            "INSERT OR REPLACE INTO villages (id, name, wood, stone, iron, food) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            rusqlite::params![
                village.id, village.name,
                village.resources.wood, village.resources.stone,
                village.resources.iron, village.resources.food,
            ],
        ).unwrap();

        // Save buildings
        conn.execute("DELETE FROM village_buildings WHERE village_id = ?1", [&village.id]).unwrap();
        for (kind, level) in &village.buildings {
            conn.execute(
                "INSERT INTO village_buildings (village_id, kind, level) VALUES (?1, ?2, ?3)",
                rusqlite::params![village.id, kind, level],
            ).unwrap();
        }

        // Save units
        conn.execute("DELETE FROM village_units WHERE village_id = ?1", [&village.id]).unwrap();
        for (kind, count) in &village.units {
            conn.execute(
                "INSERT INTO village_units (village_id, kind, count) VALUES (?1, ?2, ?3)",
                rusqlite::params![village.id, kind, count],
            ).unwrap();
        }

        // Save build queue
        conn.execute("DELETE FROM build_queue WHERE village_id = ?1", [&village.id]).unwrap();
        for (i, item) in village.build_queue.iter().enumerate() {
            let status_str = match item.status {
                QueueItemStatus::Pending => "pending",
                QueueItemStatus::Active => "active",
                QueueItemStatus::Completed => "completed",
                QueueItemStatus::Blocked => "blocked",
            };
            conn.execute(
                "INSERT INTO build_queue (id, village_id, building_kind, target_level, cost_wood, cost_stone, cost_iron, cost_food, build_time, progress, status, queue_order) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
                rusqlite::params![
                    item.id, village.id, item.building_kind.to_str(), item.target_level,
                    item.cost.wood, item.cost.stone, item.cost.iron, item.cost.food,
                    item.build_time, item.progress, status_str, i as i32,
                ],
            ).unwrap();
        }
    }

    // -- Map --
    pub fn load_sectors(&self) -> Vec<MapSector> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, name, era, sector_order, cleared FROM map_sectors ORDER BY sector_order"
        ).unwrap();
        stmt.query_map([], |row| {
            Ok(MapSector {
                id: row.get(0)?,
                name: row.get(1)?,
                era: Era::from_index(row.get(2)?),
                order: row.get(3)?,
                cleared: row.get::<_, i32>(4)? != 0,
            })
        }).unwrap().filter_map(|r| r.ok()).collect()
    }

    pub fn load_nodes(&self) -> Vec<MapNode> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, sector_id, kind, name, discovered, cleared, x, y FROM map_nodes"
        ).unwrap();
        stmt.query_map([], |row| {
            Ok(MapNode {
                id: row.get(0)?,
                sector_id: row.get(1)?,
                kind: NodeKind::from_str(&row.get::<_, String>(2)?).unwrap_or(NodeKind::WolfDen),
                name: row.get(3)?,
                discovered: row.get::<_, i32>(4)? != 0,
                cleared: row.get::<_, i32>(5)? != 0,
                x: row.get(6)?,
                y: row.get(7)?,
            })
        }).unwrap().filter_map(|r| r.ok()).collect()
    }

    pub fn save_node(&self, node: &MapNode) {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "UPDATE map_nodes SET discovered = ?1, cleared = ?2 WHERE id = ?3",
            rusqlite::params![node.discovered as i32, node.cleared as i32, node.id],
        ).unwrap();
    }

    pub fn save_sector(&self, sector: &MapSector) {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "UPDATE map_sectors SET cleared = ?1 WHERE id = ?2",
            rusqlite::params![sector.cleared as i32, sector.id],
        ).unwrap();
    }

    // -- Expeditions --
    pub fn load_expeditions(&self) -> Vec<Expedition> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, village_id, node_id, units_json, travel_time, travel_progress, status, return_progress FROM expeditions"
        ).unwrap();
        stmt.query_map([], |row| {
            let status_str: String = row.get(6)?;
            let status = match status_str.as_str() {
                "in_combat" => ExpeditionStatus::InCombat,
                "returning" => ExpeditionStatus::Returning,
                "completed" => ExpeditionStatus::Completed,
                _ => ExpeditionStatus::Traveling,
            };
            let units_json: String = row.get(3)?;
            let units: Vec<(String, i32)> = serde_json::from_str(&units_json).unwrap_or_default();
            Ok(Expedition {
                id: row.get(0)?,
                village_id: row.get(1)?,
                node_id: row.get(2)?,
                units,
                travel_time: row.get(4)?,
                travel_progress: row.get(5)?,
                status,
                return_progress: row.get(7)?,
            })
        }).unwrap().filter_map(|r| r.ok()).collect()
    }

    pub fn save_expeditions(&self, expeditions: &[Expedition]) {
        let conn = self.conn.lock().unwrap();
        conn.execute("DELETE FROM expeditions", []).unwrap();
        for exp in expeditions {
            let status_str = match exp.status {
                ExpeditionStatus::Traveling => "traveling",
                ExpeditionStatus::InCombat => "in_combat",
                ExpeditionStatus::Returning => "returning",
                ExpeditionStatus::Completed => "completed",
            };
            let units_json = serde_json::to_string(&exp.units).unwrap();
            conn.execute(
                "INSERT INTO expeditions (id, village_id, node_id, units_json, travel_time, travel_progress, status, return_progress) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
                rusqlite::params![
                    exp.id, exp.village_id, exp.node_id, units_json,
                    exp.travel_time, exp.travel_progress, status_str, exp.return_progress,
                ],
            ).unwrap();
        }
    }

    // -- Threats --
    pub fn load_threats(&self) -> Vec<ThreatEvent> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, name, description, strength, countdown_minutes, remaining_minutes, resolved, outcome, loss_wood, loss_stone, loss_iron, loss_food FROM threats WHERE resolved = 0"
        ).unwrap();
        stmt.query_map([], |row| {
            Ok(ThreatEvent {
                id: row.get(0)?,
                name: row.get(1)?,
                description: row.get(2)?,
                strength: row.get(3)?,
                countdown_minutes: row.get(4)?,
                remaining_minutes: row.get(5)?,
                resolved: row.get::<_, i32>(6)? != 0,
                outcome: row.get(7)?,
                resource_loss: Some(Resources {
                    wood: row.get::<_, f64>(8).unwrap_or(0.0),
                    stone: row.get::<_, f64>(9).unwrap_or(0.0),
                    iron: row.get::<_, f64>(10).unwrap_or(0.0),
                    food: row.get::<_, f64>(11).unwrap_or(0.0),
                }),
            })
        }).unwrap().filter_map(|r| r.ok()).collect()
    }

    pub fn save_threats(&self, threats: &[ThreatEvent]) {
        let conn = self.conn.lock().unwrap();
        conn.execute("DELETE FROM threats", []).unwrap();
        for t in threats {
            let loss = t.resource_loss.as_ref();
            conn.execute(
                "INSERT INTO threats (id, name, description, strength, countdown_minutes, remaining_minutes, resolved, outcome, loss_wood, loss_stone, loss_iron, loss_food) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
                rusqlite::params![
                    t.id, t.name, t.description, t.strength,
                    t.countdown_minutes, t.remaining_minutes, t.resolved as i32,
                    t.outcome,
                    loss.map(|l| l.wood).unwrap_or(0.0),
                    loss.map(|l| l.stone).unwrap_or(0.0),
                    loss.map(|l| l.iron).unwrap_or(0.0),
                    loss.map(|l| l.food).unwrap_or(0.0),
                ],
            ).unwrap();
        }
    }

    // -- Combat Reports --
    pub fn save_combat_report(&self, report: &CombatReport) {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "INSERT INTO combat_reports (id, expedition_id, node_id, node_kind, units_sent_json, units_lost_json, victory, loot_wood, loot_stone, loot_iron, loot_food, focus_minute, read) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)",
            rusqlite::params![
                report.id, report.expedition_id, report.node_id, report.node_kind,
                serde_json::to_string(&report.units_sent).unwrap(),
                serde_json::to_string(&report.units_lost).unwrap(),
                report.victory as i32,
                report.loot.wood, report.loot.stone, report.loot.iron, report.loot.food,
                report.focus_minute, report.read as i32,
            ],
        ).unwrap();
    }

    pub fn load_combat_reports(&self) -> Vec<CombatReport> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, expedition_id, node_id, node_kind, units_sent_json, units_lost_json, victory, loot_wood, loot_stone, loot_iron, loot_food, focus_minute, read FROM combat_reports ORDER BY focus_minute DESC"
        ).unwrap();
        stmt.query_map([], |row| {
            Ok(CombatReport {
                id: row.get(0)?,
                expedition_id: row.get(1)?,
                node_id: row.get(2)?,
                node_kind: row.get(3)?,
                units_sent: serde_json::from_str(&row.get::<_, String>(4)?).unwrap_or_default(),
                units_lost: serde_json::from_str(&row.get::<_, String>(5)?).unwrap_or_default(),
                victory: row.get::<_, i32>(6)? != 0,
                loot: Resources {
                    wood: row.get(7)?,
                    stone: row.get(8)?,
                    iron: row.get(9)?,
                    food: row.get(10)?,
                },
                focus_minute: row.get(11)?,
                read: row.get::<_, i32>(12)? != 0,
            })
        }).unwrap().filter_map(|r| r.ok()).collect()
    }

    pub fn mark_report_read(&self, report_id: &str) {
        let conn = self.conn.lock().unwrap();
        conn.execute("UPDATE combat_reports SET read = 1 WHERE id = ?1", [report_id]).unwrap();
    }

    // -- Settings --
    pub fn get_setting(&self, key: &str) -> Option<String> {
        let conn = self.conn.lock().unwrap();
        conn.query_row(
            "SELECT value FROM settings WHERE key = ?1", [key],
            |row| row.get(0),
        ).ok()
    }

    pub fn set_setting(&self, key: &str, value: &str) {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "INSERT OR REPLACE INTO settings (key, value) VALUES (?1, ?2)",
            [key, value],
        ).unwrap();
    }

    // -- Seed data --
    pub fn seed_initial_data(&self) {
        let conn = self.conn.lock().unwrap();

        // Check if already seeded
        let count: i32 = conn.query_row("SELECT COUNT(*) FROM villages", [], |r| r.get(0)).unwrap_or(0);
        if count > 0 { return; }

        // Create initial village
        conn.execute(
            "INSERT INTO villages (id, name, wood, stone, iron, food) VALUES ('v1', 'Osada Początkowa', 200, 100, 50, 300)",
            [],
        ).unwrap();

        // Initial buildings at level 0 (present but not built)
        let building_kinds = ["lumber_mill", "quarry", "iron_mine", "farm", "warehouse", "barracks", "wall", "scout_lodge", "workshop"];
        for kind in &building_kinds {
            conn.execute(
                "INSERT INTO village_buildings (village_id, kind, level) VALUES ('v1', ?1, 0)",
                [kind],
            ).unwrap();
        }

        // Initial campaign
        conn.execute(
            "INSERT INTO campaign (id, current_era, total_focus_minutes, total_sessions_completed, sectors_conquered, villages_owned) VALUES (1, 0, 0, 0, 0, 1)",
            [],
        ).unwrap();

        // Create map sectors
        let sectors = [
            ("s1", "Dziki Las", 0, 0),
            ("s2", "Skalne Wzgórza", 0, 1),
            ("s3", "Mroczne Bagna", 0, 2),
            ("s4", "Żelazne Góry", 1, 3),
            ("s5", "Orkowa Puszcza", 1, 4),
            ("s6", "Krwawe Równiny", 1, 5),
            ("s7", "Stalowe Forty", 2, 6),
            ("s8", "Smocza Dolina", 2, 7),
            ("s9", "Starożytna Cytadela", 2, 8),
        ];
        for (id, name, era, order) in &sectors {
            conn.execute(
                "INSERT INTO map_sectors (id, name, era, sector_order, cleared) VALUES (?1, ?2, ?3, ?4, 0)",
                rusqlite::params![id, name, era, order],
            ).unwrap();
        }

        // Create map nodes
        struct NodeSeed { id: &'static str, sector: &'static str, kind: &'static str, name: &'static str, x: f64, y: f64, discovered: bool }
        let nodes = vec![
            NodeSeed { id: "n1", sector: "s1", kind: "wolf_den", name: "Wilcza Nora", x: 100.0, y: 80.0, discovered: true },
            NodeSeed { id: "n2", sector: "s1", kind: "wolf_den", name: "Leśna Polana", x: 180.0, y: 120.0, discovered: true },
            NodeSeed { id: "n3", sector: "s1", kind: "bandit_outpost", name: "Obóz Rabusiów", x: 260.0, y: 90.0, discovered: false },
            NodeSeed { id: "n4", sector: "s1", kind: "abandoned_ruins", name: "Ruiny Wieży", x: 340.0, y: 140.0, discovered: false },
            NodeSeed { id: "n5", sector: "s2", kind: "bandit_outpost", name: "Fort Bandytów", x: 100.0, y: 230.0, discovered: false },
            NodeSeed { id: "n6", sector: "s2", kind: "wolf_den", name: "Skalista Jaskinia", x: 200.0, y: 260.0, discovered: false },
            NodeSeed { id: "n7", sector: "s2", kind: "abandoned_ruins", name: "Kamienny Krąg", x: 300.0, y: 240.0, discovered: false },
            NodeSeed { id: "n8", sector: "s2", kind: "bandit_outpost", name: "Posterunek Straży", x: 400.0, y: 270.0, discovered: false },
            NodeSeed { id: "n9", sector: "s3", kind: "abandoned_ruins", name: "Zatopiona Świątynia", x: 150.0, y: 370.0, discovered: false },
            NodeSeed { id: "n10", sector: "s3", kind: "wolf_den", name: "Bagienne Gniazdo", x: 250.0, y: 350.0, discovered: false },
            NodeSeed { id: "n11", sector: "s3", kind: "bandit_outpost", name: "Bagnisty Szaniec", x: 350.0, y: 380.0, discovered: false },
            NodeSeed { id: "n12", sector: "s3", kind: "abandoned_ruins", name: "Zamglone Ruiny", x: 450.0, y: 360.0, discovered: false },
            // Iron Age sectors
            NodeSeed { id: "n13", sector: "s4", kind: "orc_camp", name: "Orkowy Biwak", x: 100.0, y: 480.0, discovered: false },
            NodeSeed { id: "n14", sector: "s4", kind: "orc_camp", name: "Żelazna Kopalnia", x: 200.0, y: 500.0, discovered: false },
            NodeSeed { id: "n15", sector: "s4", kind: "bandit_outpost", name: "Górska Twierdza", x: 300.0, y: 470.0, discovered: false },
            NodeSeed { id: "n16", sector: "s4", kind: "orc_camp", name: "Ork. Kuźnia", x: 400.0, y: 510.0, discovered: false },
            // ... more nodes for other sectors
            NodeSeed { id: "n17", sector: "s5", kind: "orc_camp", name: "Obóz Wodza", x: 150.0, y: 600.0, discovered: false },
            NodeSeed { id: "n18", sector: "s5", kind: "orc_camp", name: "Puszczański Fort", x: 250.0, y: 620.0, discovered: false },
            NodeSeed { id: "n19", sector: "s5", kind: "orc_camp", name: "Zielona Palisada", x: 350.0, y: 590.0, discovered: false },
            NodeSeed { id: "n20", sector: "s5", kind: "orc_camp", name: "Wieża Orków", x: 450.0, y: 630.0, discovered: false },
        ];

        for n in &nodes {
            conn.execute(
                "INSERT INTO map_nodes (id, sector_id, kind, name, discovered, cleared, x, y) VALUES (?1, ?2, ?3, ?4, ?5, 0, ?6, ?7)",
                rusqlite::params![n.id, n.sector, n.kind, n.name, n.discovered as i32, n.x, n.y],
            ).unwrap();
        }

        // Default settings
        conn.execute("INSERT INTO settings (key, value) VALUES ('focus_minutes', '25')", []).unwrap();
        conn.execute("INSERT INTO settings (key, value) VALUES ('short_break_minutes', '5')", []).unwrap();
        conn.execute("INSERT INTO settings (key, value) VALUES ('dev_mode', 'false')", []).unwrap();
        conn.execute("INSERT INTO settings (key, value) VALUES ('sound_enabled', 'true')", []).unwrap();
    }
}
