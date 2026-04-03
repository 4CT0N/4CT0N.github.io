import { useEffect } from 'react';
import { useGameStore } from '../stores/gameStore';
import { t, tUnit } from '../i18n';

export default function Barracks() {
  const { overview, loadOverview, unitCosts, loadUnitCosts, recruitUnits } = useGameStore();

  useEffect(() => { loadOverview(); loadUnitCosts(); }, []);

  if (!overview) return <div className="p-8 text-center">{t('loading')}</div>;

  const totalUnits = overview.units.reduce((s, u) => s + u.count, 0);

  return (
    <div className="p-4 h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold" style={{ color: '#d4a853' }}>{t('nav_barracks')}</h2>
        <span className="text-sm" style={{ color: '#94a3b8' }}>
          {t('army_cap')}: {totalUnits}/{overview.army_cap}
        </span>
      </div>

      {/* Current units */}
      <div className="rounded-lg p-4 mb-4" style={{ background: '#16213e' }}>
        <h3 className="font-bold mb-3">{t('units_title')}</h3>
        <div className="grid grid-cols-5 gap-3">
          {overview.units.map(u => (
            <div key={u.kind} className="p-3 rounded text-center" style={{ background: '#1a1a2e' }}>
              <div className="text-2xl font-bold" style={{ color: u.count > 0 ? '#e2e8f0' : '#94a3b8' }}>{u.count}</div>
              <div className="text-xs mt-1">{tUnit(u.kind)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recruit */}
      <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
        <h3 className="font-bold mb-3">{t('recruit')}</h3>
        <div className="space-y-3">
          {unitCosts.map(uc => (
            <div key={uc.kind} className="flex items-center justify-between p-3 rounded" style={{ background: '#1a1a2e' }}>
              <div>
                <div className="font-medium">{tUnit(uc.kind)}</div>
                <div className="flex gap-3 text-xs mt-1" style={{ color: '#94a3b8' }}>
                  {uc.cost.wood > 0 && <span>🪵{uc.cost.wood}</span>}
                  {uc.cost.stone > 0 && <span>🪨{uc.cost.stone}</span>}
                  {uc.cost.iron > 0 && <span>⛏️{uc.cost.iron}</span>}
                  {uc.cost.food > 0 && <span>🌾{uc.cost.food}</span>}
                </div>
                {uc.error && !uc.can_recruit && (
                  <div className="text-xs mt-1" style={{ color: '#e94560' }}>{uc.error}</div>
                )}
              </div>
              <div className="flex gap-2">
                {[1, 5, 10].map(n => (
                  <button
                    key={n}
                    onClick={() => recruitUnits(uc.kind, n)}
                    disabled={!uc.can_recruit}
                    className="px-3 py-1.5 rounded text-sm font-medium disabled:opacity-30 transition-colors"
                    style={{ background: uc.can_recruit ? '#0f3460' : '#1a1a2e', color: '#e2e8f0' }}
                  >
                    +{n}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
