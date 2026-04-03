use crate::db::Database;
use rusqlite::Error;

pub fn run_migrations(db: &Database) -> Result<(), Error> {
    let conn = db.conn.lock().unwrap();

    conn.execute_batch("
        CREATE TABLE IF NOT EXISTS schema_version (
            version INTEGER PRIMARY KEY
        );
    ")?;

    let current_version: i32 = conn
        .query_row("SELECT COALESCE(MAX(version), 0) FROM schema_version", [], |r| r.get(0))
        .unwrap_or(0);

    if current_version < 1 {
        conn.execute_batch("
            CREATE TABLE settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );

            CREATE TABLE campaign (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                current_era INTEGER NOT NULL DEFAULT 0,
                total_focus_minutes INTEGER NOT NULL DEFAULT 0,
                total_sessions_completed INTEGER NOT NULL DEFAULT 0,
                sectors_conquered INTEGER NOT NULL DEFAULT 0,
                villages_owned INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE villages (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                wood REAL NOT NULL DEFAULT 200,
                stone REAL NOT NULL DEFAULT 100,
                iron REAL NOT NULL DEFAULT 50,
                food REAL NOT NULL DEFAULT 300,
                is_active INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE village_buildings (
                village_id TEXT NOT NULL,
                kind TEXT NOT NULL,
                level INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (village_id, kind),
                FOREIGN KEY (village_id) REFERENCES villages(id)
            );

            CREATE TABLE build_queue (
                id TEXT PRIMARY KEY,
                village_id TEXT NOT NULL,
                building_kind TEXT NOT NULL,
                target_level INTEGER NOT NULL,
                cost_wood REAL NOT NULL DEFAULT 0,
                cost_stone REAL NOT NULL DEFAULT 0,
                cost_iron REAL NOT NULL DEFAULT 0,
                cost_food REAL NOT NULL DEFAULT 0,
                build_time INTEGER NOT NULL,
                progress INTEGER NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'pending',
                queue_order INTEGER NOT NULL DEFAULT 0,
                FOREIGN KEY (village_id) REFERENCES villages(id)
            );

            CREATE TABLE village_units (
                village_id TEXT NOT NULL,
                kind TEXT NOT NULL,
                count INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (village_id, kind),
                FOREIGN KEY (village_id) REFERENCES villages(id)
            );

            CREATE TABLE map_sectors (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                era INTEGER NOT NULL DEFAULT 0,
                sector_order INTEGER NOT NULL DEFAULT 0,
                cleared INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE map_nodes (
                id TEXT PRIMARY KEY,
                sector_id TEXT NOT NULL,
                kind TEXT NOT NULL,
                name TEXT NOT NULL,
                discovered INTEGER NOT NULL DEFAULT 0,
                cleared INTEGER NOT NULL DEFAULT 0,
                x REAL NOT NULL DEFAULT 0,
                y REAL NOT NULL DEFAULT 0,
                FOREIGN KEY (sector_id) REFERENCES map_sectors(id)
            );

            CREATE TABLE expeditions (
                id TEXT PRIMARY KEY,
                village_id TEXT NOT NULL,
                node_id TEXT NOT NULL,
                units_json TEXT NOT NULL,
                travel_time INTEGER NOT NULL,
                travel_progress INTEGER NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'traveling',
                return_progress INTEGER NOT NULL DEFAULT 0,
                FOREIGN KEY (village_id) REFERENCES villages(id),
                FOREIGN KEY (node_id) REFERENCES map_nodes(id)
            );

            CREATE TABLE threats (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                description TEXT NOT NULL,
                strength REAL NOT NULL,
                countdown_minutes INTEGER NOT NULL,
                remaining_minutes INTEGER NOT NULL,
                resolved INTEGER NOT NULL DEFAULT 0,
                outcome TEXT,
                loss_wood REAL,
                loss_stone REAL,
                loss_iron REAL,
                loss_food REAL
            );

            CREATE TABLE combat_reports (
                id TEXT PRIMARY KEY,
                expedition_id TEXT NOT NULL,
                node_id TEXT NOT NULL,
                node_kind TEXT NOT NULL,
                units_sent_json TEXT NOT NULL,
                units_lost_json TEXT NOT NULL,
                victory INTEGER NOT NULL,
                loot_wood REAL NOT NULL DEFAULT 0,
                loot_stone REAL NOT NULL DEFAULT 0,
                loot_iron REAL NOT NULL DEFAULT 0,
                loot_food REAL NOT NULL DEFAULT 0,
                focus_minute INTEGER NOT NULL,
                read INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE focus_sessions (
                id TEXT PRIMARY KEY,
                started_at TEXT NOT NULL,
                duration_minutes INTEGER NOT NULL,
                completed INTEGER NOT NULL DEFAULT 0,
                canceled INTEGER NOT NULL DEFAULT 0,
                snapshot_json TEXT
            );

            CREATE TABLE event_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                event_type TEXT NOT NULL,
                message TEXT NOT NULL,
                data_json TEXT
            );

            INSERT INTO schema_version (version) VALUES (1);
        ")?;
    }

    Ok(())
}
