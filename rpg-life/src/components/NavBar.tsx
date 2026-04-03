import { t } from '../i18n';
import { useGameStore } from '../stores/gameStore';

const navItems = [
  { screen: 'dashboard' as const, label: 'nav_dashboard' as const, icon: '🏠' },
  { screen: 'map' as const, label: 'nav_map' as const, icon: '🗺️' },
  { screen: 'barracks' as const, label: 'nav_barracks' as const, icon: '⚔️' },
  { screen: 'reports' as const, label: 'nav_reports' as const, icon: '📜' },
  { screen: 'tech' as const, label: 'nav_tech' as const, icon: '👑' },
  { screen: 'settings' as const, label: 'nav_settings' as const, icon: '⚙️' },
];

export default function NavBar() {
  const { screen, setScreen, focusActive, overview } = useGameStore();

  if (focusActive) return null;

  return (
    <nav className="flex items-center gap-1 px-2 py-2" style={{ background: '#16213e', borderBottom: '1px solid #0f3460' }}>
      {navItems.map(item => {
        const active = screen === item.screen;
        return (
          <button
            key={item.screen}
            onClick={() => setScreen(item.screen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors"
            style={{
              background: active ? '#0f3460' : 'transparent',
              color: active ? '#e2e8f0' : '#94a3b8',
            }}
          >
            <span>{item.icon}</span>
            <span>{t(item.label)}</span>
            {item.screen === 'reports' && overview && overview.unread_reports > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-xs rounded-full" style={{ background: '#e94560', color: 'white' }}>
                {overview.unread_reports}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
