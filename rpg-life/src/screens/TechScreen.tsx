import { useEffect } from 'react';
import { useGameStore } from '../stores/gameStore';
import { t, tEra } from '../i18n';

export default function TechScreen() {
  const { overview, loadOverview, advanceEra } = useGameStore();

  useEffect(() => { loadOverview(); }, []);

  if (!overview) return <div className="p-8 text-center">{t('loading')}</div>;

  const { campaign } = overview;

  return (
    <div className="p-4 h-full overflow-y-auto">
      <h2 className="text-xl font-bold mb-6" style={{ color: '#d4a853' }}>{t('campaign_title')}</h2>

      {/* Era display */}
      <div className="flex gap-4 mb-6">
        {['Bronze', 'Iron', 'Steel'].map(era => {
          const isCurrent = campaign.era === era;
          const isPast = ['Bronze', 'Iron', 'Steel'].indexOf(era) < ['Bronze', 'Iron', 'Steel'].indexOf(campaign.era);
          return (
            <div
              key={era}
              className="flex-1 p-4 rounded-lg text-center"
              style={{
                background: isCurrent ? '#0f3460' : '#16213e',
                border: isCurrent ? '2px solid #d4a853' : '1px solid #0f3460',
                opacity: isPast ? 0.5 : 1,
              }}
            >
              <div className="text-2xl mb-1">{era === 'Bronze' ? '🥉' : era === 'Iron' ? '⚔️' : '🛡️'}</div>
              <div className="font-bold" style={{ color: isCurrent ? '#d4a853' : '#e2e8f0' }}>
                {tEra(era)}
              </div>
              {isPast && <div className="text-xs mt-1" style={{ color: '#4ade80' }}>✓ Ukończona</div>}
              {isCurrent && <div className="text-xs mt-1" style={{ color: '#d4a853' }}>Obecna</div>}
            </div>
          );
        })}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <div className="text-3xl font-bold" style={{ color: '#d4a853' }}>{campaign.total_focus_minutes}</div>
          <div className="text-sm" style={{ color: '#94a3b8' }}>{t('total_focus')} (min)</div>
        </div>
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <div className="text-3xl font-bold" style={{ color: '#4ade80' }}>{campaign.total_sessions}</div>
          <div className="text-sm" style={{ color: '#94a3b8' }}>{t('total_sessions')}</div>
        </div>
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <div className="text-3xl font-bold" style={{ color: '#e94560' }}>{campaign.sectors_conquered}</div>
          <div className="text-sm" style={{ color: '#94a3b8' }}>{t('sectors_conquered')}</div>
        </div>
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <div className="text-3xl font-bold" style={{ color: '#e2e8f0' }}>{campaign.villages_owned}</div>
          <div className="text-sm" style={{ color: '#94a3b8' }}>{t('villages_owned')}</div>
        </div>
      </div>

      {/* Era advancement */}
      {campaign.next_era && (
        <div className="rounded-lg p-4" style={{ background: '#16213e', border: '1px solid #0f3460' }}>
          <h3 className="font-bold mb-2">{t('advance_era')}: {tEra(campaign.next_era)}</h3>
          <div className="text-sm mb-3" style={{ color: '#94a3b8' }}>
            {t('era_requirements')}:
          </div>
          <div className="space-y-2 text-sm mb-4">
            <div className="flex items-center gap-2">
              <span style={{ color: campaign.total_focus_minutes >= campaign.minutes_to_next_era ? '#4ade80' : '#e94560' }}>
                {campaign.total_focus_minutes >= campaign.minutes_to_next_era ? '✓' : '✗'}
              </span>
              {t('total_focus')}: {campaign.total_focus_minutes}/{campaign.minutes_to_next_era} min
            </div>
            <div className="flex items-center gap-2">
              <span style={{ color: campaign.sectors_conquered >= campaign.sectors_to_next_era ? '#4ade80' : '#e94560' }}>
                {campaign.sectors_conquered >= campaign.sectors_to_next_era ? '✓' : '✗'}
              </span>
              {t('sectors_conquered')}: {campaign.sectors_conquered}/{campaign.sectors_to_next_era}
            </div>
          </div>
          <button
            onClick={advanceEra}
            disabled={campaign.total_focus_minutes < campaign.minutes_to_next_era || campaign.sectors_conquered < campaign.sectors_to_next_era}
            className="px-6 py-2 rounded-lg font-bold disabled:opacity-30 transition-colors"
            style={{ background: '#d4a853', color: '#1a1a2e' }}
          >
            {t('advance_era')}
          </button>
        </div>
      )}

      {!campaign.next_era && (
        <div className="rounded-lg p-6 text-center" style={{ background: '#16213e' }}>
          <div className="text-4xl mb-2">👑</div>
          <div className="font-bold text-lg" style={{ color: '#d4a853' }}>Osiągnięto najwyższą erę!</div>
          <div className="text-sm mt-1" style={{ color: '#94a3b8' }}>Kontynuuj zdobywanie sektorów i rozwijanie imperium.</div>
        </div>
      )}
    </div>
  );
}
