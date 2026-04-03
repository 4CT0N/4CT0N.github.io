import { useEffect, useRef } from 'react';
import { useGameStore } from '../stores/gameStore';
import { t, tBuilding } from '../i18n';
import ResourceBar from '../components/ResourceBar';

export default function BreakMode() {
  const {
    breakElapsedMs, settings, tickBreak, endBreak,
    sessionResults, overview, loadOverview, setScreen,
  } = useGameStore();

  const lastTickRef = useRef(Date.now());

  useEffect(() => {
    loadOverview();
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;
      tickBreak(delta);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const totalMs = settings.short_break_minutes * 60 * 1000;
  const remainMs = Math.max(0, totalMs - breakElapsedMs);
  const minutes = Math.floor(remainMs / 60000);
  const seconds = Math.floor((remainMs % 60000) / 1000);

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Break timer header */}
      <div className="flex items-center justify-between p-4" style={{ background: '#16213e', borderBottom: '2px solid #0f3460' }}>
        <div>
          <h1 className="text-xl font-bold" style={{ color: '#4ade80' }}>{t('break_title')}</h1>
          <span className="text-sm" style={{ color: '#94a3b8' }}>
            {t('break_remaining')}: {minutes}:{String(seconds).padStart(2, '0')}
          </span>
        </div>
        <button
          onClick={endBreak}
          className="px-4 py-2 rounded-lg text-sm"
          style={{ background: '#0f3460', color: '#e2e8f0' }}
        >
          Zakończ przerwę
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Session results */}
        {sessionResults && (
          <div className="rounded-lg p-4" style={{ background: '#16213e', border: '1px solid #0f3460' }}>
            <h2 className="text-lg font-bold mb-3" style={{ color: '#d4a853' }}>{t('session_results')}</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span style={{ color: '#94a3b8' }}>{t('resources_gained')}:</span>
                <div className="mt-1 space-y-1">
                  <div>🪵 +{sessionResults.resources_gained.wood.toFixed(0)}</div>
                  <div>🪨 +{sessionResults.resources_gained.stone.toFixed(0)}</div>
                  <div>⛏️ +{sessionResults.resources_gained.iron.toFixed(0)}</div>
                  <div>🌾 +{sessionResults.resources_gained.food.toFixed(0)}</div>
                </div>
                {sessionResults.flow_bonus_applied && (
                  <div className="mt-2 text-sm" style={{ color: '#4ade80' }}>
                    ✨ {t('flow_bonus')}
                  </div>
                )}
              </div>
              <div>
                {sessionResults.buildings_completed.length > 0 && (
                  <div className="mb-2">
                    <span style={{ color: '#94a3b8' }}>{t('buildings_completed')}:</span>
                    {sessionResults.buildings_completed.map(([kind, level], i) => (
                      <div key={i} className="text-sm">{tBuilding(kind)} Lv.{level}</div>
                    ))}
                  </div>
                )}
                {sessionResults.expedition_results.length > 0 && (
                  <div className="mb-2">
                    <span style={{ color: '#94a3b8' }}>{t('battles_resolved')}: {sessionResults.expedition_results.length}</span>
                  </div>
                )}
                {sessionResults.threat_outcomes.length > 0 && (
                  <div>
                    <span style={{ color: '#94a3b8' }}>{t('threats_resolved')}: {sessionResults.threat_outcomes.length}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Current resources */}
        {overview && (
          <ResourceBar resources={overview.resources} caps={overview.storage_caps} production={overview.production_per_minute} />
        )}

        {/* Quick navigation */}
        <div className="flex gap-3">
          <button onClick={() => setScreen('dashboard')} className="px-4 py-2 rounded-lg text-sm" style={{ background: '#0f3460' }}>
            🏠 {t('nav_dashboard')}
          </button>
          <button onClick={() => setScreen('map')} className="px-4 py-2 rounded-lg text-sm" style={{ background: '#0f3460' }}>
            🗺️ {t('nav_map')}
          </button>
          <button onClick={() => setScreen('barracks')} className="px-4 py-2 rounded-lg text-sm" style={{ background: '#0f3460' }}>
            ⚔️ {t('nav_barracks')}
          </button>
          <button onClick={() => setScreen('reports')} className="px-4 py-2 rounded-lg text-sm" style={{ background: '#0f3460' }}>
            📜 {t('nav_reports')}
          </button>
        </div>
      </div>
    </div>
  );
}
