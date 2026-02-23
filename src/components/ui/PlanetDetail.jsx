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
  const openLessonView = useStore((s) => s.openLessonView);
  const isLessonCompleted = useStore((s) => s.isLessonCompleted);
  const getPlanetProgress = useStore((s) => s.getPlanetProgress);
  const planet = planets.find((p) => p.id === selectedPlanet);

  if (!planet) return null;

  const progress = getPlanetProgress(planet.id);
  const completedCount = planet.lessons.filter((l) =>
    isLessonCompleted(planet.id, l.id),
  ).length;

  const firstIncomplete = planet.lessons.find(
    (l) => !isLessonCompleted(planet.id, l.id),
  );
  const startLessonId = firstIncomplete ? firstIncomplete.id : planet.lessons[0].id;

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
        &#x2715;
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

      {/* Progress */}
      <div style={{ marginBottom: 26 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.7rem',
            marginBottom: 8,
          }}
        >
          <span style={{ opacity: 0.5 }}>
            {completedCount}/{planet.lessons.length} lessons
          </span>
          <span style={{ opacity: 0.7, fontWeight: 600 }}>{progress}%</span>
        </div>
        <div
          style={{
            height: 4,
            borderRadius: 2,
            background: 'rgba(255,255,255,0.08)',
            overflow: 'hidden',
          }}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
            style={{
              height: '100%',
              borderRadius: 2,
              background: `linear-gradient(90deg, ${planet.color}, ${planet.emissive})`,
            }}
          />
        </div>
      </div>

      {/* Start / Continue button */}
      <motion.button
        initial={{ y: 8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        onClick={() => openLessonView(planet.id, startLessonId)}
        style={{
          width: '100%',
          padding: '12px 0',
          borderRadius: 10,
          border: '1px solid rgba(255,255,255,0.1)',
          background: `linear-gradient(135deg, ${planet.color}, ${planet.emissive})`,
          color: '#fff',
          fontSize: '0.88rem',
          fontWeight: 600,
          cursor: 'pointer',
          fontFamily: 'Inter, sans-serif',
          letterSpacing: '0.02em',
          marginBottom: 24,
          transition: 'opacity 0.15s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.85'; }}
        onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
      >
        {completedCount === 0
          ? 'Start Mission'
          : completedCount === planet.lessons.length
            ? 'Review Lessons'
            : 'Continue Mission'}
      </motion.button>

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

      {planet.lessons.map((lesson, i) => {
        const done = isLessonCompleted(planet.id, lesson.id);
        return (
          <motion.div
            key={lesson.id}
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.08 * i + 0.25 }}
            onClick={() => openLessonView(planet.id, lesson.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '11px 0',
              borderBottom:
                i < planet.lessons.length - 1
                  ? '1px solid rgba(255,255,255,0.04)'
                  : 'none',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                border: done
                  ? 'none'
                  : '1.5px solid rgba(255,255,255,0.15)',
                background: done ? planet.color : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.6rem',
                flexShrink: 0,
                color: done ? '#fff' : 'rgba(255,255,255,0.25)',
                fontWeight: 700,
              }}
            >
              {done ? '\u2713' : (i + 1)}
            </div>
            <span
              style={{
                fontSize: '0.82rem',
                opacity: done ? 1 : 0.55,
                fontWeight: done ? 500 : 400,
              }}
            >
              {lesson.title}
            </span>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
