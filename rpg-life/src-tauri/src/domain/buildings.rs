use crate::domain::types::*;
use crate::domain::balance;

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct BuildQueueItem {
    pub id: String,
    pub building_kind: BuildingKind,
    pub target_level: i32,
    pub cost: Resources,
    pub build_time: i64,       // total focus minutes needed
    pub progress: i64,         // focus minutes completed
    pub status: QueueItemStatus,
}

/// Try to advance the build queue by one focus minute.
/// Returns list of completed building upgrades (kind, new_level).
pub fn tick_build_queue(
    queue: &mut Vec<BuildQueueItem>,
    resources: &mut Resources,
) -> Vec<(BuildingKind, i32)> {
    let mut completed = Vec::new();

    for item in queue.iter_mut() {
        match item.status {
            QueueItemStatus::Completed => continue,
            QueueItemStatus::Pending | QueueItemStatus::Blocked => {
                // Check if we can afford it
                if resources.can_afford(&item.cost) {
                    resources.subtract(&item.cost);
                    item.cost = Resources::zero(); // paid
                    item.status = QueueItemStatus::Active;
                    item.progress += 1;
                    if item.progress >= item.build_time {
                        item.status = QueueItemStatus::Completed;
                        completed.push((item.building_kind.clone(), item.target_level));
                    }
                } else {
                    item.status = QueueItemStatus::Blocked;
                }
                break; // only one item can progress at a time
            }
            QueueItemStatus::Active => {
                item.progress += 1;
                if item.progress >= item.build_time {
                    item.status = QueueItemStatus::Completed;
                    completed.push((item.building_kind.clone(), item.target_level));
                } else {
                    break; // still building
                }
            }
        }
    }

    // Remove completed items
    queue.retain(|item| item.status != QueueItemStatus::Completed);

    completed
}

/// Validate that a building can be queued.
pub fn can_queue_building(
    kind: &BuildingKind,
    current_level: i32,
    queue: &[BuildQueueItem],
) -> Result<(Resources, i64), String> {
    let def = balance::get_building_def(kind);
    let target_level = current_level + 1
        + queue.iter()
            .filter(|q| q.building_kind == *kind)
            .count() as i32;

    if target_level > def.max_level {
        return Err("Osiągnięto maksymalny poziom budynku".into());
    }

    if queue.len() >= balance::MAX_BUILD_QUEUE {
        return Err("Kolejka budowy jest pełna (max 5)".into());
    }

    let cost = balance::building_cost_at_level(kind, target_level - 1);
    let time = balance::building_time_at_level(kind, target_level - 1);
    Ok((cost, time))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_build_queue_progression() {
        let mut queue = vec![BuildQueueItem {
            id: "test1".into(),
            building_kind: BuildingKind::LumberMill,
            target_level: 1,
            cost: Resources { wood: 30.0, stone: 10.0, iron: 0.0, food: 0.0 },
            build_time: 3,
            progress: 0,
            status: QueueItemStatus::Pending,
        }];
        let mut resources = Resources { wood: 100.0, stone: 50.0, iron: 10.0, food: 100.0 };

        // Tick 1: pays cost and starts building
        let completed = tick_build_queue(&mut queue, &mut resources);
        assert!(completed.is_empty());
        assert_eq!(resources.wood, 70.0); // paid 30
        assert_eq!(queue[0].status, QueueItemStatus::Active);
        assert_eq!(queue[0].progress, 1);

        // Tick 2
        let completed = tick_build_queue(&mut queue, &mut resources);
        assert!(completed.is_empty());
        assert_eq!(queue[0].progress, 2);

        // Tick 3: completes
        let completed = tick_build_queue(&mut queue, &mut resources);
        assert_eq!(completed.len(), 1);
        assert_eq!(completed[0], (BuildingKind::LumberMill, 1));
        assert!(queue.is_empty());
    }

    #[test]
    fn test_build_queue_blocked() {
        let mut queue = vec![BuildQueueItem {
            id: "test1".into(),
            building_kind: BuildingKind::LumberMill,
            target_level: 1,
            cost: Resources { wood: 30.0, stone: 10.0, iron: 0.0, food: 0.0 },
            build_time: 3,
            progress: 0,
            status: QueueItemStatus::Pending,
        }];
        let mut resources = Resources { wood: 5.0, stone: 5.0, iron: 0.0, food: 0.0 };

        let completed = tick_build_queue(&mut queue, &mut resources);
        assert!(completed.is_empty());
        assert_eq!(queue[0].status, QueueItemStatus::Blocked);
    }

    #[test]
    fn test_queue_limit() {
        let queue: Vec<BuildQueueItem> = (0..5).map(|i| BuildQueueItem {
            id: format!("q{}", i),
            building_kind: BuildingKind::Farm,
            target_level: i + 1,
            cost: Resources::zero(),
            build_time: 5,
            progress: 0,
            status: QueueItemStatus::Pending,
        }).collect();
        let result = can_queue_building(&BuildingKind::Farm, 0, &queue);
        assert!(result.is_err());
    }
}
