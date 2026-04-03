use serde::{Deserialize, Serialize};

pub type VillageId = String;
pub type BuildingId = String;
pub type UnitId = String;
pub type ExpeditionId = String;
pub type NodeId = String;
pub type SectorId = String;
pub type ThreatId = String;
pub type ReportId = String;
pub type SessionId = String;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum GamePhase {
    Idle,
    Focus,
    ShortBreak,
    LongBreak,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum Era {
    Bronze,
    Iron,
    Steel,
}

impl Era {
    pub fn index(&self) -> i32 {
        match self {
            Era::Bronze => 0,
            Era::Iron => 1,
            Era::Steel => 2,
        }
    }

    pub fn from_index(i: i32) -> Self {
        match i {
            0 => Era::Bronze,
            1 => Era::Iron,
            2 => Era::Steel,
            _ => Era::Steel,
        }
    }

    pub fn next(&self) -> Option<Era> {
        match self {
            Era::Bronze => Some(Era::Iron),
            Era::Iron => Some(Era::Steel),
            Era::Steel => None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Resources {
    pub wood: f64,
    pub stone: f64,
    pub iron: f64,
    pub food: f64,
}

impl Resources {
    pub fn zero() -> Self {
        Self { wood: 0.0, stone: 0.0, iron: 0.0, food: 0.0 }
    }

    pub fn can_afford(&self, cost: &Resources) -> bool {
        self.wood >= cost.wood
            && self.stone >= cost.stone
            && self.iron >= cost.iron
            && self.food >= cost.food
    }

    pub fn subtract(&mut self, cost: &Resources) {
        self.wood -= cost.wood;
        self.stone -= cost.stone;
        self.iron -= cost.iron;
        self.food -= cost.food;
    }

    pub fn add(&mut self, other: &Resources) {
        self.wood += other.wood;
        self.stone += other.stone;
        self.iron += other.iron;
        self.food += other.food;
    }

    pub fn clamp_to(&mut self, cap: &Resources) {
        self.wood = self.wood.min(cap.wood);
        self.stone = self.stone.min(cap.stone);
        self.iron = self.iron.min(cap.iron);
        self.food = self.food.min(cap.food);
    }

    pub fn scale(&self, factor: f64) -> Resources {
        Resources {
            wood: self.wood * factor,
            stone: self.stone * factor,
            iron: self.iron * factor,
            food: self.food * factor,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct StorageCaps {
    pub wood: f64,
    pub stone: f64,
    pub iron: f64,
    pub food: f64,
}

impl StorageCaps {
    pub fn as_resources(&self) -> Resources {
        Resources {
            wood: self.wood,
            stone: self.stone,
            iron: self.iron,
            food: self.food,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum BuildingKind {
    LumberMill,
    Quarry,
    IronMine,
    Farm,
    Warehouse,
    Barracks,
    Wall,
    ScoutLodge,
    Workshop,
}

impl BuildingKind {
    pub fn from_str(s: &str) -> Option<Self> {
        match s {
            "lumber_mill" => Some(Self::LumberMill),
            "quarry" => Some(Self::Quarry),
            "iron_mine" => Some(Self::IronMine),
            "farm" => Some(Self::Farm),
            "warehouse" => Some(Self::Warehouse),
            "barracks" => Some(Self::Barracks),
            "wall" => Some(Self::Wall),
            "scout_lodge" => Some(Self::ScoutLodge),
            "workshop" => Some(Self::Workshop),
            _ => None,
        }
    }

    pub fn to_str(&self) -> &str {
        match self {
            Self::LumberMill => "lumber_mill",
            Self::Quarry => "quarry",
            Self::IronMine => "iron_mine",
            Self::Farm => "farm",
            Self::Warehouse => "warehouse",
            Self::Barracks => "barracks",
            Self::Wall => "wall",
            Self::ScoutLodge => "scout_lodge",
            Self::Workshop => "workshop",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum UnitKind {
    Scout,
    Hauler,
    Infantry,
    Cavalry,
    Siege,
}

impl UnitKind {
    pub fn from_str(s: &str) -> Option<Self> {
        match s {
            "scout" => Some(Self::Scout),
            "hauler" => Some(Self::Hauler),
            "infantry" => Some(Self::Infantry),
            "cavalry" => Some(Self::Cavalry),
            "siege" => Some(Self::Siege),
            _ => None,
        }
    }

    pub fn to_str(&self) -> &str {
        match self {
            Self::Scout => "scout",
            Self::Hauler => "hauler",
            Self::Infantry => "infantry",
            Self::Cavalry => "cavalry",
            Self::Siege => "siege",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum QueueItemStatus {
    Pending,
    Active,
    Completed,
    Blocked,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum ExpeditionStatus {
    Traveling,
    InCombat,
    Returning,
    Completed,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum NodeKind {
    OrcCamp,
    AbandonedRuins,
    BanditOutpost,
    WolfDen,
    AncientShrine,
}

impl NodeKind {
    pub fn from_str(s: &str) -> Option<Self> {
        match s {
            "orc_camp" => Some(Self::OrcCamp),
            "abandoned_ruins" => Some(Self::AbandonedRuins),
            "bandit_outpost" => Some(Self::BanditOutpost),
            "wolf_den" => Some(Self::WolfDen),
            "ancient_shrine" => Some(Self::AncientShrine),
            _ => None,
        }
    }

    pub fn to_str(&self) -> &str {
        match self {
            Self::OrcCamp => "orc_camp",
            Self::AbandonedRuins => "abandoned_ruins",
            Self::BanditOutpost => "bandit_outpost",
            Self::WolfDen => "wolf_den",
            Self::AncientShrine => "ancient_shrine",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CombatReport {
    pub id: ReportId,
    pub expedition_id: ExpeditionId,
    pub node_id: NodeId,
    pub node_kind: String,
    pub units_sent: Vec<(String, i32)>,
    pub units_lost: Vec<(String, i32)>,
    pub victory: bool,
    pub loot: Resources,
    pub focus_minute: i64,
    pub read: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ThreatEvent {
    pub id: ThreatId,
    pub name: String,
    pub description: String,
    pub strength: f64,
    pub countdown_minutes: i64,
    pub remaining_minutes: i64,
    pub resolved: bool,
    pub outcome: Option<String>,
    pub resource_loss: Option<Resources>,
}
