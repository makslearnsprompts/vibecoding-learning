import { motion } from 'framer-motion';
import { useStore } from '../../store';
import { planets } from '../../data/planets';

const glassStyle = {
  background: 'rgba(10, 14, 30, 0.88)',
  backdropFilter: 'blur(24px)',
  WebkitBackdropFilter: 'blur(24px)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
};

export default function PlanetDetail() {
  const selectedPlanet = useStore((s) => s.selectedPlanet);
  const clearSelection = useStore((s) => s.clearSelection);
  const planet = planets.find((p) => p.id === selectedPlanet);

  if (!planet) return null;

  const lessonCount = planet.lessons.length;
  const totalXp = planet.totalXp || planet.lessons.reduce((sum, l) => sum + (l.xp || 0), 0);

  return (
    <motion.div
      initial={{ x: 420, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 420, opacity: 0 }}
      transition={{ type: 'spring', damping: 28, stiffness: 220 }}
      style={{
        position: 'fixed',
        top: '50%',
        right: 28,
        transform: 'translateY(-50%)',
        width: 370,
        maxHeight: '82vh',
        borderRadius: 20,
        padding: '28px 26px',
        zIndex: 20,
        overflowY: 'auto',
        overflowX: 'hidden',
        ...glassStyle,
      }}
    >
      <button
        onClick={clearSelection}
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
        {'\u2715'}
      </button>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: planet.color,
            boxShadow: `0 0 12px ${planet.color}`,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontSize: '0.65rem',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            opacity: 0.45,
            fontWeight: 600,
          }}
        >
          {planet.planetName}
        </span>
      </div>

      <h2
        style={{
          fontSize: '1.4rem',
          fontWeight: 700,
          marginBottom: 10,
          lineHeight: 1.25,
        }}
      >
        {planet.name}
      </h2>

      <p
        style={{
          fontSize: '0.82rem',
          lineHeight: 1.65,
          opacity: 0.6,
          marginBottom: 24,
        }}
      >
        {planet.description}
      </p>

      {/* Summary stats */}
      <div
        style={{
          display: 'flex',
          gap: 16,
          marginBottom: 24,
          padding: '12px 14px',
          borderRadius: 10,
          background: 'rgba(255,255,255,0.03)',
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{lessonCount}</div>
          <div style={{ fontSize: '0.6rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Lessons</div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{totalXp}</div>
          <div style={{ fontSize: '0.6rem', opacity: 0.4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total XP</div>
        </div>
      </div>

      {/* Lessons */}
      <div
        style={{
          fontSize: '0.65rem',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          opacity: 0.4,
          marginBottom: 14,
          fontWeight: 600,
        }}
      >
        Lessons
      </div>

      {planet.lessons.map((lesson, i) => (
        <motion.div
          key={lesson.id || i}
          initial={{ x: 24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.08 * i + 0.25 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '11px 0',
            borderBottom:
              i < planet.lessons.length - 1
                ? '1px solid rgba(255,255,255,0.04)'
                : 'none',
          }}
        >
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              border: '1.5px solid rgba(255,255,255,0.12)',
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.6rem',
              flexShrink: 0,
              color: 'rgba(255,255,255,0.3)',
              fontWeight: 600,
            }}
          >
            {i + 1}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.82rem',
                opacity: 0.8,
                fontWeight: 400,
              }}
            >
              {lesson.title}
            </div>
            <div
              style={{
                fontSize: '0.65rem',
                opacity: 0.35,
                marginTop: 2,
                display: 'flex',
                gap: 8,
              }}
            >
              {lesson.duration && <span>{lesson.duration}</span>}
              {lesson.xp && <span>{lesson.xp} XP</span>}
              {lesson.type && (
                <span style={{ textTransform: 'capitalize' }}>{lesson.type}</span>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
