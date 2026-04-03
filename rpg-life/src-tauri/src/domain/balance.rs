use crate::domain::types::*;

/// All tuning constants in one place for easy balancing.

// -- Focus/Break defaults --
pub const DEFAULT_FOCUS_MINUTES: i64 = 25;
pub const DEFAULT_SHORT_BREAK_MINUTES: i64 = 5;
pub const DEFAULT_LONG_BREAK_MINUTES: i64 = 15;
pub const FLOW_BONUS_MULTIPLIER: f64 = 0.10; // +10% on completed sessions
pub const DEV_SPEED_FACTOR: f64 = 60.0; // 1 real second = 1 focus minute in dev mode

// -- Build queue --
pub const MAX_BUILD_QUEUE: usize = 5;

// -- Starting resources --
pub fn starting_resources() -> Resources {
    Resources { wood: 200.0, stone: 100.0, iron: 50.0, food: 300.0 }
}

pub fn starting_storage_caps() -> StorageCaps {
    StorageCaps { wood: 500.0, stone: 500.0, iron: 300.0, food: 800.0 }
}

// -- Building definitions --
pub struct BuildingDef {
    pub kind: BuildingKind,
    pub base_cost: Resources,
    pub cost_multiplier: f64, // cost *= multiplier^level
    pub build_time_minutes: i64,
    pub production_per_minute: Resources,
    pub storage_bonus: StorageCaps,
    pub max_level: i32,
    pub army_cap_bonus: i32,
    pub defense_bonus: f64,
}

pub fn building_defs() -> Vec<BuildingDef> {
    vec![
        BuildingDef {
            kind: BuildingKind::LumberMill,
            base_cost: Resources { wood: 30.0, stone: 10.0, iron: 0.0, food: 0.0 },
            cost_multiplier: 1.5,
            build_time_minutes: 5,
            production_per_minute: Resources { wood: 2.0, stone: 0.0, iron: 0.0, food: 0.0 },
            storage_bonus: StorageCaps { wood: 0.0, stone: 0.0, iron: 0.0, food: 0.0 },
            max_level: 10,
            army_cap_bonus: 0,
            defense_bonus: 0.0,
        },
        BuildingDef {
            kind: BuildingKind::Quarry,
            base_cost: Resources { wood: 20.0, stone: 20.0, iron: 5.0, food: 0.0 },
            cost_multiplier: 1.5,
            build_time_minutes: 6,
            production_per_minute: Resources { wood: 0.0, stone: 2.0, iron: 0.0, food: 0.0 },
            storage_bonus: StorageCaps { wood: 0.0, stone: 0.0, iron: 0.0, food: 0.0 },
            max_level: 10,
            army_cap_bonus: 0,
            defense_bonus: 0.0,
        },
        BuildingDef {
            kind: BuildingKind::IronMine,
            base_cost: Resources { wood: 40.0, stone: 30.0, iron: 10.0, food: 0.0 },
            cost_multiplier: 1.6,
            build_time_minutes: 8,
            production_per_minute: Resources { wood: 0.0, stone: 0.0, iron: 1.0, food: 0.0 },
            storage_bonus: StorageCaps { wood: 0.0, stone: 0.0, iron: 0.0, food: 0.0 },
            max_level: 10,
            army_cap_bonus: 0,
            defense_bonus: 0.0,
        },
        BuildingDef {
            kind: BuildingKind::Farm,
            base_cost: Resources { wood: 20.0, stone: 10.0, iron: 0.0, food: 10.0 },
            cost_multiplier: 1.4,
            build_time_minutes: 4,
            production_per_minute: Resources { wood: 0.0, stone: 0.0, iron: 0.0, food: 3.0 },
            storage_bonus: StorageCaps { wood: 0.0, stone: 0.0, iron: 0.0, food: 0.0 },
            max_level: 10,
            army_cap_bonus: 0,
            defense_bonus: 0.0,
        },
        BuildingDef {
            kind: BuildingKind::Warehouse,
            base_cost: Resources { wood: 50.0, stone: 30.0, iron: 10.0, food: 0.0 },
            cost_multiplier: 1.5,
            build_time_minutes: 7,
            production_per_minute: Resources::zero(),
            storage_bonus: StorageCaps { wood: 200.0, stone: 200.0, iron: 100.0, food: 300.0 },
            max_level: 5,
            army_cap_bonus: 0,
            defense_bonus: 0.0,
        },
        BuildingDef {
            kind: BuildingKind::Barracks,
            base_cost: Resources { wood: 60.0, stone: 40.0, iron: 20.0, food: 0.0 },
            cost_multiplier: 1.6,
            build_time_minutes: 10,
            production_per_minute: Resources::zero(),
            storage_bonus: StorageCaps { wood: 0.0, stone: 0.0, iron: 0.0, food: 0.0 },
            max_level: 5,
            army_cap_bonus: 10,
            defense_bonus: 0.0,
        },
        BuildingDef {
            kind: BuildingKind::Wall,
            base_cost: Resources { wood: 30.0, stone: 80.0, iron: 20.0, food: 0.0 },
            cost_multiplier: 1.7,
            build_time_minutes: 12,
            production_per_minute: Resources::zero(),
            storage_bonus: StorageCaps { wood: 0.0, stone: 0.0, iron: 0.0, food: 0.0 },
            max_level: 5,
            army_cap_bonus: 0,
            defense_bonus: 15.0,
        },
        BuildingDef {
            kind: BuildingKind::ScoutLodge,
            base_cost: Resources { wood: 40.0, stone: 20.0, iron: 10.0, food: 20.0 },
            cost_multiplier: 1.5,
            build_time_minutes: 8,
            production_per_minute: Resources::zero(),
            storage_bonus: StorageCaps { wood: 0.0, stone: 0.0, iron: 0.0, food: 0.0 },
            max_level: 3,
            army_cap_bonus: 0,
            defense_bonus: 0.0,
        },
        BuildingDef {
            kind: BuildingKind::Workshop,
            base_cost: Resources { wood: 80.0, stone: 60.0, iron: 40.0, food: 0.0 },
            cost_multiplier: 1.8,
            build_time_minutes: 15,
            production_per_minute: Resources::zero(),
            storage_bonus: StorageCaps { wood: 0.0, stone: 0.0, iron: 0.0, food: 0.0 },
            max_level: 3,
            army_cap_bonus: 0,
            defense_bonus: 0.0,
        },
    ]
}

pub fn get_building_def(kind: &BuildingKind) -> BuildingDef {
    building_defs().into_iter().find(|d| d.kind == *kind).unwrap()
}

pub fn building_cost_at_level(kind: &BuildingKind, level: i32) -> Resources {
    let def = get_building_def(kind);
    let mult = def.cost_multiplier.powi(level);
    def.base_cost.scale(mult)
}

pub fn building_time_at_level(kind: &BuildingKind, level: i32) -> i64 {
    let def = get_building_def(kind);
    (def.build_time_minutes as f64 * (1.0 + 0.3 * level as f64)) as i64
}

// -- Unit definitions --
pub struct UnitDef {
    pub kind: UnitKind,
    pub cost: Resources,
    pub train_time_minutes: i64,
    pub attack: f64,
    pub defense: f64,
    pub hp: f64,
    pub speed: f64,     // travel speed factor
    pub carry: f64,     // loot carrying capacity
    pub food_upkeep: f64, // food per focus minute
}

pub fn unit_defs() -> Vec<UnitDef> {
    vec![
        UnitDef {
            kind: UnitKind::Scout,
            cost: Resources { wood: 10.0, stone: 0.0, iron: 5.0, food: 15.0 },
            train_time_minutes: 3,
            attack: 2.0, defense: 1.0, hp: 10.0,
            speed: 2.0, carry: 5.0, food_upkeep: 0.2,
        },
        UnitDef {
            kind: UnitKind::Hauler,
            cost: Resources { wood: 15.0, stone: 5.0, iron: 0.0, food: 20.0 },
            train_time_minutes: 3,
            attack: 1.0, defense: 2.0, hp: 15.0,
            speed: 1.0, carry: 30.0, food_upkeep: 0.3,
        },
        UnitDef {
            kind: UnitKind::Infantry,
            cost: Resources { wood: 10.0, stone: 5.0, iron: 15.0, food: 20.0 },
            train_time_minutes: 5,
            attack: 8.0, defense: 6.0, hp: 30.0,
            speed: 1.0, carry: 10.0, food_upkeep: 0.5,
        },
        UnitDef {
            kind: UnitKind::Cavalry,
            cost: Resources { wood: 5.0, stone: 0.0, iron: 20.0, food: 40.0 },
            train_time_minutes: 8,
            attack: 12.0, defense: 4.0, hp: 25.0,
            speed: 1.5, carry: 15.0, food_upkeep: 0.8,
        },
        UnitDef {
            kind: UnitKind::Siege,
            cost: Resources { wood: 40.0, stone: 20.0, iron: 30.0, food: 10.0 },
            train_time_minutes: 12,
            attack: 20.0, defense: 2.0, hp: 40.0,
            speed: 0.5, carry: 5.0, food_upkeep: 0.4,
        },
    ]
}

pub fn get_unit_def(kind: &UnitKind) -> UnitDef {
    unit_defs().into_iter().find(|d| d.kind == *kind).unwrap()
}

// -- Node combat difficulty --
pub struct NodeDef {
    pub kind: NodeKind,
    pub enemy_attack: f64,
    pub enemy_defense: f64,
    pub enemy_hp: f64,
    pub base_loot: Resources,
    pub era_requirement: Era,
}

pub fn node_defs() -> Vec<NodeDef> {
    vec![
        NodeDef {
            kind: NodeKind::WolfDen,
            enemy_attack: 15.0, enemy_defense: 5.0, enemy_hp: 50.0,
            base_loot: Resources { wood: 20.0, stone: 10.0, iron: 5.0, food: 30.0 },
            era_requirement: Era::Bronze,
        },
        NodeDef {
            kind: NodeKind::BanditOutpost,
            enemy_attack: 25.0, enemy_defense: 15.0, enemy_hp: 80.0,
            base_loot: Resources { wood: 40.0, stone: 30.0, iron: 20.0, food: 20.0 },
            era_requirement: Era::Bronze,
        },
        NodeDef {
            kind: NodeKind::AbandonedRuins,
            enemy_attack: 10.0, enemy_defense: 20.0, enemy_hp: 60.0,
            base_loot: Resources { wood: 30.0, stone: 50.0, iron: 30.0, food: 10.0 },
            era_requirement: Era::Bronze,
        },
        NodeDef {
            kind: NodeKind::OrcCamp,
            enemy_attack: 40.0, enemy_defense: 25.0, enemy_hp: 120.0,
            base_loot: Resources { wood: 60.0, stone: 40.0, iron: 50.0, food: 40.0 },
            era_requirement: Era::Iron,
        },
        NodeDef {
            kind: NodeKind::AncientShrine,
            enemy_attack: 60.0, enemy_defense: 40.0, enemy_hp: 200.0,
            base_loot: Resources { wood: 100.0, stone: 80.0, iron: 80.0, food: 60.0 },
            era_requirement: Era::Steel,
        },
    ]
}

pub fn get_node_def(kind: &NodeKind) -> NodeDef {
    node_defs().into_iter().find(|d| d.kind == *kind).unwrap()
}

// -- Threat balance --
pub const THREAT_MIN_COUNTDOWN: i64 = 40;
pub const THREAT_MAX_COUNTDOWN: i64 = 80;
pub const THREAT_BASE_STRENGTH: f64 = 20.0;
pub const THREAT_STRENGTH_PER_ERA: f64 = 15.0;

// -- Campaign --
pub const SECTORS_PER_ERA: i32 = 3;
pub const NODES_PER_SECTOR: i32 = 4;
pub const ERA_UNLOCK_FOCUS_MINUTES: [i64; 3] = [0, 120, 300];

// -- Army cap --
pub const BASE_ARMY_CAP: i32 = 10;
pub const FOOD_PER_UNIT_PER_MINUTE: f64 = 0.1;
