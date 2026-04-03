import { useEffect, useState } from 'react';
import { useGameStore } from '../stores/gameStore';
import type { GameSettings } from '../stores/gameStore';
import { t } from '../i18n';

export default function Settings() {
  const { settings, loadSettings, saveSettings } = useGameStore();
  const [local, setLocal] = useState<GameSettings>(settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => { loadSettings(); }, []);
  useEffect(() => { setLocal(settings); }, [settings]);

  const handleSave = async () => {
    await saveSettings(local);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-4 h-full overflow-y-auto max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-6" style={{ color: '#d4a853' }}>{t('settings_title')}</h2>

      <div className="space-y-6">
        {/* Focus duration */}
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <label className="block text-sm font-medium mb-2">{t('focus_duration')}</label>
          <input
            type="number"
            value={local.focus_minutes}
            onChange={e => setLocal({ ...local, focus_minutes: parseInt(e.target.value) || 25 })}
            className="w-full px-3 py-2 rounded text-sm"
            style={{ background: '#1a1a2e', color: '#e2e8f0', border: '1px solid #0f3460' }}
            min={1}
            max={120}
          />
        </div>

        {/* Break duration */}
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <label className="block text-sm font-medium mb-2">{t('break_duration')}</label>
          <input
            type="number"
            value={local.short_break_minutes}
            onChange={e => setLocal({ ...local, short_break_minutes: parseInt(e.target.value) || 5 })}
            className="w-full px-3 py-2 rounded text-sm"
            style={{ background: '#1a1a2e', color: '#e2e8f0', border: '1px solid #0f3460' }}
            min={1}
            max={30}
          />
        </div>

        {/* Dev mode */}
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium">{t('dev_mode')}</label>
              <p className="text-xs mt-0.5" style={{ color: '#94a3b8' }}>{t('dev_mode_desc')}</p>
            </div>
            <button
              onClick={() => setLocal({ ...local, dev_mode: !local.dev_mode })}
              className="w-12 h-6 rounded-full relative transition-colors"
              style={{ background: local.dev_mode ? '#4ade80' : '#0f3460' }}
            >
              <div
                className="w-5 h-5 rounded-full absolute top-0.5 transition-all"
                style={{
                  background: '#e2e8f0',
                  left: local.dev_mode ? '26px' : '2px',
                }}
              />
            </button>
          </div>
        </div>

        {/* Sound */}
        <div className="rounded-lg p-4" style={{ background: '#16213e' }}>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">{t('sound')}</label>
            <button
              onClick={() => setLocal({ ...local, sound_enabled: !local.sound_enabled })}
              className="w-12 h-6 rounded-full relative transition-colors"
              style={{ background: local.sound_enabled ? '#4ade80' : '#0f3460' }}
            >
              <div
                className="w-5 h-5 rounded-full absolute top-0.5 transition-all"
                style={{
                  background: '#e2e8f0',
                  left: local.sound_enabled ? '26px' : '2px',
                }}
              />
            </button>
          </div>
        </div>

        {/* Save */}
        <button
          onClick={handleSave}
          className="w-full py-3 rounded-lg font-bold text-sm transition-colors"
          style={{ background: '#d4a853', color: '#1a1a2e' }}
        >
          {saved ? t('settings_saved') : t('save_settings')}
        </button>
      </div>
    </div>
  );
}
