import { useEffect } from 'react';
import { useGameStore } from './stores/gameStore';
import NavBar from './components/NavBar';
import Dashboard from './screens/Dashboard';
import FocusMode from './screens/FocusMode';
import BreakMode from './screens/BreakMode';
import WorldMap from './screens/WorldMap';
import Barracks from './screens/Barracks';
import Reports from './screens/Reports';
import TechScreen from './screens/TechScreen';
import Settings from './screens/Settings';

function App() {
  const { screen, focusActive, breakActive, loadOverview, loadSettings } = useGameStore();

  useEffect(() => {
    loadOverview();
    loadSettings();
  }, []);

  const renderScreen = () => {
    if (focusActive) return <FocusMode />;
    if (breakActive) return <BreakMode />;

    switch (screen) {
      case 'dashboard': return <Dashboard />;
      case 'map': return <WorldMap />;
      case 'barracks': return <Barracks />;
      case 'reports': return <Reports />;
      case 'tech': return <TechScreen />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex flex-col h-screen" style={{ background: '#1a1a2e' }}>
      <NavBar />
      <main className="flex-1 overflow-hidden">
        {renderScreen()}
      </main>
    </div>
  );
}

export default App;
