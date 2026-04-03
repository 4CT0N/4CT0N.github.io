import { useEffect } from 'react';
import { useGameStore } from '../stores/gameStore';
import { t, tNode, tUnit } from '../i18n';

export default function Reports() {
  const { reports, loadReports, markReportRead } = useGameStore();

  useEffect(() => { loadReports(); }, []);

  return (
    <div className="p-4 h-full overflow-y-auto">
      <h2 className="text-xl font-bold mb-4" style={{ color: '#d4a853' }}>{t('reports_title')}</h2>

      {reports.length === 0 ? (
        <p style={{ color: '#94a3b8' }}>{t('no_reports')}</p>
      ) : (
        <div className="space-y-3">
          {reports.map(r => (
            <div
              key={r.id}
              className="rounded-lg p-4 cursor-pointer transition-colors"
              style={{
                background: r.read ? '#16213e' : '#16213eee',
                borderLeft: `3px solid ${r.victory ? '#4ade80' : '#e94560'}`,
              }}
              onClick={() => !r.read && markReportRead(r.id)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold" style={{ color: r.victory ? '#4ade80' : '#e94560' }}>
                    {r.victory ? t('report_victory') : t('report_defeat')}
                  </span>
                  <span className="text-sm" style={{ color: '#94a3b8' }}>
                    {tNode(r.node_kind)}
                  </span>
                  {!r.read && (
                    <span className="px-1.5 py-0.5 text-xs rounded" style={{ background: '#e94560', color: 'white' }}>
                      NOWY
                    </span>
                  )}
                </div>
                <span className="text-xs" style={{ color: '#94a3b8' }}>
                  {t('report_at_minute')} #{r.focus_minute}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-xs mb-1" style={{ color: '#94a3b8' }}>{t('report_units_sent')}</div>
                  {r.units_sent.map(([kind, count]) => (
                    <div key={kind}>{tUnit(kind)}: {count}</div>
                  ))}
                </div>
                <div>
                  <div className="text-xs mb-1" style={{ color: '#94a3b8' }}>{t('report_units_lost')}</div>
                  {r.units_lost.map(([kind, count]) => (
                    <div key={kind} style={{ color: count > 0 ? '#e94560' : '#4ade80' }}>
                      {tUnit(kind)}: {count}
                    </div>
                  ))}
                </div>
                {r.victory && (
                  <div>
                    <div className="text-xs mb-1" style={{ color: '#94a3b8' }}>{t('report_loot')}</div>
                    {r.loot.wood > 0 && <div>🪵 {r.loot.wood.toFixed(0)}</div>}
                    {r.loot.stone > 0 && <div>🪨 {r.loot.stone.toFixed(0)}</div>}
                    {r.loot.iron > 0 && <div>⛏️ {r.loot.iron.toFixed(0)}</div>}
                    {r.loot.food > 0 && <div>🌾 {r.loot.food.toFixed(0)}</div>}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
