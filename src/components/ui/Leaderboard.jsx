import { motion } from 'framer-motion';
import { useStore } from '../../store';
import { leaderboard } from '../../data/leaderboard';

const glassStyle = {
  background: 'rgba(10, 14, 30, 0.92)',
  backdropFilter: 'blur(24px)',
  WebkitBackdropFilter: 'blur(24px)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
};

const medalColors = ['#ffd700', '#c0c0c0', '#cd7f32'];

export default function Leaderboard() {
  const closeLeaderboard = useStore((s) => s.closeLeaderboard);

  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.85, opacity: 0 }}
      transition={{ type: 'spring', damping: 22, stiffness: 220 }}
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 400,
        maxHeight: '82vh',
        borderRadius: 20,
        padding: '28px 26px',
        zIndex: 30,
        overflowY: 'auto',
        ...glassStyle,
      }}
    >
      <button
        onClick={closeLeaderboard}
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          background: 'rgba(255,255,255,0.07)',
          border: 'none',
          color: '#fff',
          borderRadius: '50%',
          width: 30,
          height: 30,
          cursor: 'pointer',
          fontSize: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
        }}
      >
        &#x2715;
      </button>

      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: '1.6rem', marginBottom: 6 }}>{'\u{1F3C6}'}</div>
        <h2
          style={{
            fontSize: '1.2rem',
            fontWeight: 700,
            letterSpacing: '0.03em',
          }}
        >
          Leaderboard
        </h2>
        <p
          style={{
            fontSize: '0.7rem',
            opacity: 0.4,
            marginTop: 4,
          }}
        >
          Top explorers of the AI Academy
        </p>
      </div>

      {leaderboard.map((entry, i) => (
        <motion.div
          key={entry.rank}
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.05 * i + 0.15 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 12px',
            borderRadius: 10,
            marginBottom: 4,
            background:
              i < 3
                ? `rgba(${i === 0 ? '255,215,0' : i === 1 ? '192,192,192' : '205,127,50'},0.06)`
                : 'transparent',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background =
              i < 3
                ? `rgba(${i === 0 ? '255,215,0' : i === 1 ? '192,192,192' : '205,127,50'},0.06)`
                : 'transparent';
          }}
        >
          <div
            style={{
              width: 24,
              fontSize: '0.75rem',
              fontWeight: 700,
              color: i < 3 ? medalColors[i] : 'rgba(255,255,255,0.35)',
              textAlign: 'center',
              flexShrink: 0,
            }}
          >
            {entry.rank}
          </div>

          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem',
              flexShrink: 0,
            }}
          >
            {entry.avatar}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.82rem',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {entry.name}
            </div>
            <div style={{ fontSize: '0.65rem', opacity: 0.4 }}>
              {entry.completedCourses} courses completed
            </div>
          </div>

          <div
            style={{
              fontSize: '0.85rem',
              fontWeight: 700,
              color: i < 3 ? medalColors[i] : 'rgba(255,255,255,0.6)',
              flexShrink: 0,
            }}
          >
            {entry.score.toLocaleString()}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
