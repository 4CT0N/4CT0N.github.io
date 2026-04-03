import { useEffect, useRef } from 'react';
import { useGameStore } from '../stores/gameStore';
import { t } from '../i18n';
import { motion } from 'framer-motion';

export default function FocusMode() {
  const {
    focusMinutes, focusDevMode, focusElapsedMs,
    tickFocus, cancelFocus, overview,
  } = useGameStore();

  const lastTickRef = useRef(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;
      tickFocus(delta);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const totalMs = focusDevMode
    ? focusMinutes * 1000
    : focusMinutes * 60 * 1000;
  const remainMs = Math.max(0, totalMs - focusElapsedMs);
  const remainSec = Math.ceil(remainMs / 1000);
  const minutes = Math.floor(remainSec / 60);
  const seconds = remainSec % 60;
  const progress = totalMs > 0 ? (focusElapsedMs / totalMs) * 100 : 0;

  const focusMinutesElapsed = focusDevMode
    ? focusElapsedMs / 1000
    : focusElapsedMs / 60000;

  return (
    <div className="flex flex-col items-center justify-center h-full relative overflow-hidden" style={{ background: '#0a0a1a' }}>
      {/* Animated background layers */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Stars */}
        {Array.from({ length: 30 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: 2 + Math.random() * 3,
              height: 2 + Math.random() * 3,
              background: '#ffffff30',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{ opacity: [0.2, 0.8, 0.2] }}
            transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }}
          />
        ))}
        {/* Ground silhouette */}
        <div className="absolute bottom-0 left-0 right-0 h-32" style={{
          background: 'linear-gradient(to top, #16213e, transparent)',
        }} />
        {/* Village silhouette */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-end gap-1">
          {[40, 55, 35, 70, 45, 60, 38].map((h, i) => (
            <motion.div
              key={i}
              className="rounded-t"
              style={{ width: 12 + i * 3, height: h, background: '#16213e80' }}
              animate={{ height: [h, h + 3, h] }}
              transition={{ duration: 4, repeat: Infinity, delay: i * 0.5 }}
            />
          ))}
        </div>
      </div>

      {/* Timer */}
      <motion.div
        className="relative z-10 flex flex-col items-center"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-sm mb-4 tracking-wider uppercase" style={{ color: '#94a3b8' }}>
          {t('focus_title')}
        </div>

        {/* Circular progress */}
        <div className="relative w-56 h-56 mb-6">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="90" fill="none" stroke="#16213e" strokeWidth="6" />
            <circle
              cx="100" cy="100" r="90" fill="none"
              stroke="#e94560" strokeWidth="6"
              strokeDasharray={`${2 * Math.PI * 90}`}
              strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress / 100)}`}
              strokeLinecap="round"
              className="transition-all duration-200"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold tabular-nums" style={{ color: '#e2e8f0' }}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-xs mt-1" style={{ color: '#94a3b8' }}>
              {t('focus_remaining')}
            </span>
          </div>
        </div>

        {/* Status info */}
        <motion.p
          className="text-sm mb-6"
          style={{ color: '#d4a853' }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          {t('focus_village_working')}
        </motion.p>

        {/* Mini stats */}
        {overview && (
          <div className="flex gap-6 text-xs" style={{ color: '#94a3b8' }}>
            <div>🪵 +{(overview.production_per_minute.wood * focusMinutesElapsed).toFixed(0)}</div>
            <div>🪨 +{(overview.production_per_minute.stone * focusMinutesElapsed).toFixed(0)}</div>
            <div>⛏️ +{(overview.production_per_minute.iron * focusMinutesElapsed).toFixed(0)}</div>
            <div>🌾 +{(overview.production_per_minute.food * focusMinutesElapsed).toFixed(0)}</div>
          </div>
        )}

        {focusDevMode && (
          <div className="mt-3 px-2 py-1 text-xs rounded" style={{ background: '#e9456030', color: '#e94560' }}>
            DEV MODE: 1s = 1min
          </div>
        )}

        {/* Cancel button */}
        <button
          onClick={cancelFocus}
          className="mt-8 px-4 py-2 text-sm rounded-lg transition-colors"
          style={{ background: '#16213e', color: '#e94560', border: '1px solid #e9456040' }}
        >
          {t('focus_cancel')}
        </button>
        <p className="text-xs mt-2" style={{ color: '#94a3b8' }}>{t('focus_cancel_warning')}</p>
      </motion.div>
    </div>
  );
}
