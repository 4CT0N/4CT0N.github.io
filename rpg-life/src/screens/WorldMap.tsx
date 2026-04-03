import { useEffect, useState } from 'react';
import { useGameStore } from '../stores/gameStore';
import type { MapNode } from '../stores/gameStore';
import { t, tNode, tEra } from '../i18n';

export default function WorldMap() {
  const { mapData, loadMapData, overview, loadOverview, sendExpedition } = useGameStore();
  const [selectedNode, setSelectedNode] = useState<MapNode | null>(null);
  const [unitSelection, setUnitSelection] = useState<Record<string, number>>({});

  useEffect(() => { loadMapData(); loadOverview(); }, []);

  if (!mapData || !overview) return <div className="p-8 text-center">{t('loading')}</div>;

  const handleSend = () => {
    if (!selectedNode) return;
    const units: [string, number][] = Object.entries(unitSelection).filter(([_, c]) => c > 0);
    if (units.length === 0) return;
    sendExpedition(selectedNode.id, units);
    setSelectedNode(null);
    setUnitSelection({});
  };

  return (
    <div className="flex h-full">
      {/* Map area */}
      <div className="flex-1 overflow-auto p-4">
        <h2 className="text-xl font-bold mb-4" style={{ color: '#d4a853' }}>{t('map_title')}</h2>

        {mapData.sectors.map(sector => (
          <div key={sector.id} className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="font-bold" style={{ color: sector.cleared ? '#4ade80' : '#e2e8f0' }}>
                {sector.name}
              </h3>
              <span className="text-xs px-2 py-0.5 rounded" style={{
                background: sector.cleared ? '#16534030' : '#0f3460',
                color: sector.cleared ? '#4ade80' : '#94a3b8',
              }}>
                {tEra(sector.era)} {sector.cleared ? '✓' : ''}
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {mapData.nodes.filter(n => n.sector_id === sector.id).map(node => {
                const hasExpedition = mapData.expeditions.includes(node.id);
                return (
                  <button
                    key={node.id}
                    onClick={() => node.discovered && !node.cleared && setSelectedNode(node)}
                    className="relative p-3 rounded-lg text-left transition-all w-36"
                    style={{
                      background: node.cleared ? '#16534020' :
                        node.discovered ? '#16213e' : '#0a0a1a',
                      border: selectedNode?.id === node.id ? '2px solid #e94560' :
                        node.discovered ? '1px solid #0f3460' : '1px solid #0a0a1a40',
                      opacity: node.discovered ? 1 : 0.4,
                      cursor: node.discovered && !node.cleared ? 'pointer' : 'default',
                    }}
                  >
                    <div className="text-xs font-medium truncate">
                      {node.discovered ? node.name : '???'}
                    </div>
                    {node.discovered && (
                      <div className="text-xs mt-1" style={{ color: '#94a3b8' }}>
                        {tNode(node.kind)}
                      </div>
                    )}
                    {node.cleared && <span className="text-xs" style={{ color: '#4ade80' }}>✓ {t('cleared')}</span>}
                    {hasExpedition && <span className="text-xs" style={{ color: '#d4a853' }}>⚔️ W drodze</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Expedition panel */}
      {selectedNode && (
        <div className="w-72 p-4 border-l" style={{ background: '#16213e', borderColor: '#0f3460' }}>
          <h3 className="font-bold mb-1">{selectedNode.name}</h3>
          <p className="text-xs mb-3" style={{ color: '#94a3b8' }}>{tNode(selectedNode.kind)}</p>

          <h4 className="text-sm font-medium mb-2">{t('send_expedition')}</h4>
          <div className="space-y-2 mb-4">
            {overview.units.filter(u => u.count > 0).map(u => (
              <div key={u.kind} className="flex items-center justify-between">
                <span className="text-sm">{tNode(u.kind) === u.kind ? u.kind : tNode(u.kind)}</span>
                <div className="flex items-center gap-1">
                  <button
                    className="w-6 h-6 rounded text-xs"
                    style={{ background: '#0f3460' }}
                    onClick={() => setUnitSelection(prev => ({
                      ...prev,
                      [u.kind]: Math.max(0, (prev[u.kind] || 0) - 1)
                    }))}
                  >-</button>
                  <span className="w-8 text-center text-sm">{unitSelection[u.kind] || 0}</span>
                  <button
                    className="w-6 h-6 rounded text-xs"
                    style={{ background: '#0f3460' }}
                    onClick={() => setUnitSelection(prev => ({
                      ...prev,
                      [u.kind]: Math.min(u.count, (prev[u.kind] || 0) + 1)
                    }))}
                  >+</button>
                  <span className="text-xs ml-1" style={{ color: '#94a3b8' }}>/{u.count}</span>
                </div>
              </div>
            ))}
            {overview.units.filter(u => u.count > 0).length === 0 && (
              <p className="text-sm" style={{ color: '#94a3b8' }}>Brak dostępnych jednostek</p>
            )}
          </div>

          <button
            onClick={handleSend}
            disabled={Object.values(unitSelection).every(v => v === 0)}
            className="w-full py-2 rounded-lg text-sm font-bold disabled:opacity-40"
            style={{ background: '#e94560', color: 'white' }}
          >
            {t('send_expedition')}
          </button>

          <button
            onClick={() => { setSelectedNode(null); setUnitSelection({}); }}
            className="w-full py-2 mt-2 rounded-lg text-sm"
            style={{ background: '#0f3460', color: '#94a3b8' }}
          >
            {t('cancel')}
          </button>
        </div>
      )}
    </div>
  );
}
