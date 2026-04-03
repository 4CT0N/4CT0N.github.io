import type { Resources, StorageCaps } from '../stores/gameStore';
import { t } from '../i18n';

interface Props {
  resources: Resources;
  caps: StorageCaps;
  production: Resources;
}

const resKeys: { key: keyof Resources; color: string; icon: string }[] = [
  { key: 'wood', color: '#8B6914', icon: '🪵' },
  { key: 'stone', color: '#808080', icon: '🪨' },
  { key: 'iron', color: '#B0C4DE', icon: '⛏️' },
  { key: 'food', color: '#22c55e', icon: '🌾' },
];

export default function ResourceBar({ resources, caps, production }: Props) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {resKeys.map(({ key, color, icon }) => {
        const val = Math.floor(resources[key]);
        const cap = Math.floor(caps[key]);
        const prod = production[key];
        const pct = cap > 0 ? (resources[key] / cap) * 100 : 0;

        return (
          <div key={key} className="rounded-lg p-3" style={{ background: '#16213e' }}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium">
                {icon} {t(key as any)}
              </span>
              <span className="text-xs" style={{ color: '#94a3b8' }}>
                +{prod.toFixed(1)}{t('per_minute')}
              </span>
            </div>
            <div className="text-lg font-bold" style={{ color }}>
              {val} <span className="text-xs font-normal" style={{ color: '#94a3b8' }}>/ {cap}</span>
            </div>
            <div className="w-full h-1.5 rounded-full mt-1" style={{ background: '#1a1a2e' }}>
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.min(pct, 100)}%`, background: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
