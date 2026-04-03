import { useEffect } from 'react';
import { useGameStore } from '../stores/gameStore';
import { t, tBuilding, tEra } from '../i18n';
import ResourceBar from '../components/ResourceBar';

export default function Dashboard() {
  const { overview, loadOverview, startFocus, queueBuilding, cancelQueueItem } = useGameStore();

  useEffect(() => { loadOverview(); }, []);

  if (!overview) return <div className="p-8 text-center">{t('loading')}</div>;

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4 gap-4">
      {/* Village header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#d4a853' }}>{overview.village_name}</h1>
          <span className="text-sm" style={{ color: '#94a3b8' }}>
            {tEra(overview.campaign.era)} &middot; {t('total_focus')}: {overview.campaign.total_focus_minutes} min
          </span>
        </div>
        <button
          onClick={startFocus}
          className="px-6 py-3 rounded-lg text-lg font-bold transition-all hover:scale-105"
          style={{ background: 'linear-gradient(135deg, #e94560, #c23152)', color: 'white' }}
        >
          {t('start_focus')}
        </button>
      </div>

      {/* Resources */}
      <ResourceBar resources={overview.resources} caps={overview.storage_caps} production={overview.production_per_minute} />

      {/* Buildings + Queue side by side */}
      <div className="grid grid-cols-2 gap-4">
        {/* Buildings */}
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <h2 className="text-lg font-bold mb-3" style={{ color: '#d4a853' }}>{t('buildings_title')}</h2>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {overview.buildings.map(b => (
              <div key={b.kind} className="flex items-center justify-between p-2 rounded" style={{ background: '#1a1a2e' }}>
                <div>
                  <span className="font-medium">{tBuilding(b.kind)}</span>
                  <span className="ml-2 text-xs" style={{ color: '#94a3b8' }}>
                    {t('level')} {b.level}/{b.max_level}
                  </span>
                </div>
                {b.level < b.max_level && (
                  <button
                    onClick={() => queueBuilding(b.kind)}
                    className="px-2 py-1 text-xs rounded transition-colors"
                    style={{ background: '#0f3460', color: '#e2e8f0' }}
                  >
                    {b.level === 0 ? t('build') : t('upgrade')}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Build Queue */}
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <h2 className="text-lg font-bold mb-3" style={{ color: '#d4a853' }}>{t('build_queue_title')}</h2>
          {overview.build_queue.length === 0 ? (
            <p className="text-sm" style={{ color: '#94a3b8' }}>Kolejka jest pusta</p>
          ) : (
            <div className="space-y-2">
              {overview.build_queue.map(q => (
                <div key={q.id} className="flex items-center justify-between p-2 rounded" style={{ background: '#1a1a2e' }}>
                  <div>
                    <span className="font-medium text-sm">{tBuilding(q.building_kind)}</span>
                    <span className="ml-1 text-xs" style={{ color: '#94a3b8' }}>Lv.{q.target_level}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-20 h-1 rounded-full" style={{ background: '#1a1a2e', border: '1px solid #0f3460' }}>
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${(q.progress / q.build_time) * 100}%`, background: '#4ade80' }}
                        />
                      </div>
                      <span className="text-xs" style={{ color: '#94a3b8' }}>{q.progress}/{q.build_time} min</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      q.status === 'active' ? 'bg-green-900 text-green-300' :
                      q.status === 'blocked' ? 'bg-red-900 text-red-300' :
                      'bg-gray-700 text-gray-300'
                    }`}>
                      {q.status}
                    </span>
                    <button
                      onClick={() => cancelQueueItem(q.id)}
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{ background: '#e94560', color: 'white' }}
                    >
                      {t('cancel')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Threats and Expeditions */}
      <div className="grid grid-cols-2 gap-4">
        {/* Threats */}
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <h2 className="text-lg font-bold mb-3" style={{ color: '#e94560' }}>{t('threats_title')}</h2>
          {overview.threats.filter(t => !t.resolved).length === 0 ? (
            <p className="text-sm" style={{ color: '#94a3b8' }}>Brak zagrożeń</p>
          ) : (
            <div className="space-y-2">
              {overview.threats.filter(th => !th.resolved).map(th => (
                <div key={th.id} className="p-2 rounded" style={{ background: '#1a1a2e', borderLeft: '3px solid #e94560' }}>
                  <div className="font-medium text-sm">{th.name}</div>
                  <div className="text-xs" style={{ color: '#94a3b8' }}>{th.description}</div>
                  <div className="text-xs mt-1" style={{ color: '#e94560' }}>
                    {t('threat_countdown')}: {th.remaining_minutes} {t('minutes')} &middot; {t('threat_strength')}: {th.strength.toFixed(0)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expeditions */}
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <h2 className="text-lg font-bold mb-3" style={{ color: '#d4a853' }}>{t('expeditions_title')}</h2>
          {overview.expeditions.length === 0 ? (
            <p className="text-sm" style={{ color: '#94a3b8' }}>Brak aktywnych ekspedycji</p>
          ) : (
            <div className="space-y-2">
              {overview.expeditions.map(e => (
                <div key={e.id} className="p-2 rounded" style={{ background: '#1a1a2e' }}>
                  <div className="font-medium text-sm">{e.node_name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-20 h-1 rounded-full" style={{ background: '#1a1a2e', border: '1px solid #0f3460' }}>
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${(e.travel_progress / e.travel_time) * 100}%`, background: '#d4a853' }}
                      />
                    </div>
                    <span className="text-xs" style={{ color: '#94a3b8' }}>
                      {e.travel_progress}/{e.travel_time} min &middot; {e.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Units summary */}
      <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
        <h2 className="text-lg font-bold mb-3" style={{ color: '#d4a853' }}>
          {t('units_title')} <span className="text-sm font-normal" style={{ color: '#94a3b8' }}>
            ({overview.units.reduce((s, u) => s + u.count, 0)}/{overview.army_cap} {t('army_cap')})
          </span>
        </h2>
        <div className="flex gap-3 flex-wrap">
          {overview.units.filter(u => u.count > 0).map(u => (
            <div key={u.kind} className="px-3 py-1.5 rounded text-sm" style={{ background: '#1a1a2e' }}>
              {tBuilding(u.kind)}: <span className="font-bold">{u.count}</span>
            </div>
          ))}
          {overview.units.filter(u => u.count > 0).length === 0 && (
            <span className="text-sm" style={{ color: '#94a3b8' }}>Brak jednostek</span>
          )}
        </div>
      </div>
    </div>
  );
}
