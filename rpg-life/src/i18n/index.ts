import pl from './pl';

export type I18nKey = keyof typeof pl;

export function t(key: I18nKey): string {
  return pl[key] ?? key;
}

export function tBuilding(kind: string): string {
  return pl[kind as I18nKey] ?? kind;
}

export function tUnit(kind: string): string {
  return pl[kind as I18nKey] ?? kind;
}

export function tNode(kind: string): string {
  const map: Record<string, I18nKey> = {
    wolf_den: 'node_wolf_den',
    bandit_outpost: 'node_bandit_outpost',
    abandoned_ruins: 'node_abandoned_ruins',
    orc_camp: 'node_orc_camp',
    ancient_shrine: 'node_ancient_shrine',
  };
  const key = map[kind];
  return key ? pl[key] : kind;
}

export function tEra(era: string): string {
  const map: Record<string, I18nKey> = {
    Bronze: 'era_bronze',
    Iron: 'era_iron',
    Steel: 'era_steel',
  };
  const key = map[era];
  return key ? pl[key] : era;
}
