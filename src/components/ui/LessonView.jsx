import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store';
import { planets } from '../../data/planets';

const glassPanel = {
  background: 'rgba(10, 14, 30, 0.95)',
  backdropFilter: 'blur(32px)',
  WebkitBackdropFilter: 'blur(32px)',
};

function HeadingSection({ text }) {
  return (
    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 16, lineHeight: 1.3, color: '#fff' }}>
      {text}
    </h2>
  );
}

function ParagraphSection({ text }) {
  return (
    <p style={{ fontSize: '0.92rem', lineHeight: 1.8, opacity: 0.75, marginBottom: 16, color: '#e0e0e8' }}>
      {text}
    </p>
  );
}

function CodeSection({ code, language }) {
  return (
    <div style={{ marginBottom: 16, borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{
        padding: '6px 14px',
        background: 'rgba(255,255,255,0.03)',
        fontSize: '0.65rem',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        opacity: 0.35,
        fontWeight: 600,
      }}>
        {language || 'code'}
      </div>
      <pre style={{
        padding: '16px 18px',
        background: 'rgba(0, 0, 0, 0.4)',
        margin: 0,
        fontSize: '0.82rem',
        lineHeight: 1.7,
        color: '#c8d0e0',
        overflowX: 'auto',
        fontFamily: "'SF Mono', 'Fira Code', 'Cascadia Code', monospace",
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}>
        {code}
      </pre>
    </div>
  );
}

function TipSection({ text }) {
  return (
    <div style={{
      marginBottom: 16,
      padding: '14px 18px',
      borderRadius: 12,
      background: 'rgba(136, 204, 255, 0.06)',
      borderLeft: '3px solid rgba(136, 204, 255, 0.4)',
    }}>
      <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#88ccff', marginBottom: 6, opacity: 0.8 }}>
        Tip
      </div>
      <p style={{ fontSize: '0.88rem', lineHeight: 1.7, opacity: 0.75, margin: 0 }}>
        {text}
      </p>
    </div>
  );
}

function ExerciseSection({ prompt, hint }) {
  const [showHint, setShowHint] = useState(false);

  return (
    <div style={{
      marginBottom: 16,
      padding: '18px 20px',
      borderRadius: 12,
      background: 'rgba(168, 130, 255, 0.06)',
      borderLeft: '3px solid rgba(168, 130, 255, 0.4)',
    }}>
      <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#a882ff', marginBottom: 8, opacity: 0.8 }}>
        Exercise
      </div>
      <p style={{ fontSize: '0.88rem', lineHeight: 1.7, opacity: 0.75, margin: 0, marginBottom: hint ? 12 : 0 }}>
        {prompt}
      </p>
      {hint && (
        <>
          <button
            onClick={() => setShowHint(!showHint)}
            style={{
              background: 'rgba(168, 130, 255, 0.1)',
              border: '1px solid rgba(168, 130, 255, 0.2)',
              color: '#a882ff',
              borderRadius: 6,
              padding: '4px 12px',
              fontSize: '0.72rem',
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {showHint ? 'Hide hint' : 'Show hint'}
          </button>
          <AnimatePresence>
            {showHint && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ fontSize: '0.82rem', lineHeight: 1.6, opacity: 0.5, marginTop: 10, fontStyle: 'italic' }}
              >
                {hint}
              </motion.p>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}

function QuizSection({ question, options, correctIndex }) {
  const [selected, setSelected] = useState(null);
  const answered = selected !== null;

  return (
    <div style={{
      marginBottom: 16,
      padding: '18px 20px',
      borderRadius: 12,
      background: 'rgba(232, 213, 160, 0.06)',
      borderLeft: '3px solid rgba(232, 213, 160, 0.4)',
    }}>
      <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#e8d5a0', marginBottom: 10, opacity: 0.8 }}>
        Quiz
      </div>
      <p style={{ fontSize: '0.92rem', lineHeight: 1.6, marginBottom: 14, fontWeight: 500 }}>
        {question}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {options.map((opt, i) => {
          const isCorrect = i === correctIndex;
          const isSelected = selected === i;
          let bg = 'rgba(255,255,255,0.04)';
          let borderColor = 'rgba(255,255,255,0.08)';
          let textColor = '#e0e0e8';

          if (answered) {
            if (isCorrect) {
              bg = 'rgba(74, 222, 128, 0.12)';
              borderColor = 'rgba(74, 222, 128, 0.4)';
              textColor = '#4ade80';
            } else if (isSelected && !isCorrect) {
              bg = 'rgba(255, 100, 100, 0.1)';
              borderColor = 'rgba(255, 100, 100, 0.3)';
              textColor = '#ff6464';
            }
          }

          return (
            <button
              key={i}
              onClick={() => !answered && setSelected(i)}
              disabled={answered}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 14px',
                borderRadius: 8,
                background: bg,
                border: `1px solid ${borderColor}`,
                color: textColor,
                cursor: answered ? 'default' : 'pointer',
                fontSize: '0.84rem',
                textAlign: 'left',
                fontFamily: 'Inter, sans-serif',
                transition: 'background 0.15s, border-color 0.15s',
              }}
            >
              <span style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                border: `1.5px solid ${answered && isCorrect ? '#4ade80' : answered && isSelected ? '#ff6464' : 'rgba(255,255,255,0.15)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.6rem',
                fontWeight: 700,
                flexShrink: 0,
                background: answered && isCorrect ? 'rgba(74,222,128,0.15)' : 'transparent',
              }}>
                {answered && isCorrect ? '\u2713' : answered && isSelected ? '\u2715' : String.fromCharCode(65 + i)}
              </span>
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ContentRenderer({ section }) {
  switch (section.type) {
    case 'heading':
      return <HeadingSection text={section.text} />;
    case 'paragraph':
      return <ParagraphSection text={section.text} />;
    case 'code':
      return <CodeSection code={section.code} language={section.language} />;
    case 'tip':
      return <TipSection text={section.text} />;
    case 'exercise':
      return <ExerciseSection prompt={section.prompt} hint={section.hint} />;
    case 'quiz':
      return <QuizSection question={section.question} options={section.options} correctIndex={section.correctIndex} />;
    default:
      return null;
  }
}

export default function LessonView() {
  const activeLessonView = useStore((s) => s.activeLessonView);
  const closeLessonView = useStore((s) => s.closeLessonView);
  const setActiveLesson = useStore((s) => s.setActiveLesson);
  const completeLesson = useStore((s) => s.completeLesson);
  const isLessonCompleted = useStore((s) => s.isLessonCompleted);

  if (!activeLessonView) return null;

  const { planetId, lessonId } = activeLessonView;
  const planet = planets.find((p) => p.id === planetId);
  if (!planet) return null;

  const currentLessonIndex = planet.lessons.findIndex((l) => l.id === lessonId);
  const lesson = planet.lessons[currentLessonIndex];
  if (!lesson) return null;

  const done = isLessonCompleted(planetId, lessonId);
  const isLastLesson = currentLessonIndex === planet.lessons.length - 1;

  const handleComplete = () => {
    completeLesson(planetId, lessonId);
    if (!isLastLesson) {
      setActiveLesson(planet.lessons[currentLessonIndex + 1].id);
    }
  };

  const handlePrev = () => {
    if (currentLessonIndex > 0) {
      setActiveLesson(planet.lessons[currentLessonIndex - 1].id);
    }
  };

  const handleFinishMission = () => {
    completeLesson(planetId, lessonId);
    closeLessonView();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        ...glassPanel,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'Inter, sans-serif',
        color: '#fff',
      }}
    >
      {/* Top bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 28px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        flexShrink: 0,
      }}>
        <button
          onClick={closeLessonView}
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: '#fff',
            borderRadius: 8,
            padding: '6px 16px',
            fontSize: '0.78rem',
            cursor: 'pointer',
            fontFamily: 'Inter, sans-serif',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
        >
          &larr; Back to Solar System
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: planet.color,
              boxShadow: `0 0 8px ${planet.color}`,
            }}
          />
          <span style={{ fontSize: '0.78rem', fontWeight: 600, opacity: 0.8 }}>
            Mission {planet.order} of {planets.length}
          </span>
        </div>
      </div>

      {/* Main content area */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar */}
        <div style={{
          width: 260,
          borderRight: '1px solid rgba(255,255,255,0.06)',
          padding: '20px 0',
          overflowY: 'auto',
          flexShrink: 0,
        }}>
          <div style={{
            padding: '0 20px',
            marginBottom: 16,
          }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 4, lineHeight: 1.3 }}>
              {planet.name}
            </h3>
            <span style={{ fontSize: '0.65rem', opacity: 0.35 }}>
              {planet.planetName}
            </span>
          </div>

          {planet.lessons.map((l, i) => {
            const lDone = isLessonCompleted(planetId, l.id);
            const isCurrent = l.id === lessonId;

            return (
              <button
                key={l.id}
                onClick={() => setActiveLesson(l.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  padding: '10px 20px',
                  background: isCurrent ? 'rgba(255,255,255,0.06)' : 'transparent',
                  border: 'none',
                  borderLeft: isCurrent ? `2px solid ${planet.color}` : '2px solid transparent',
                  color: '#fff',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontFamily: 'Inter, sans-serif',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={(e) => {
                  if (!isCurrent) e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                }}
                onMouseLeave={(e) => {
                  if (!isCurrent) e.currentTarget.style.background = 'transparent';
                }}
              >
                <div style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  border: lDone ? 'none' : `1.5px solid ${isCurrent ? planet.color : 'rgba(255,255,255,0.15)'}`,
                  background: lDone ? planet.color : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.55rem',
                  fontWeight: 700,
                  flexShrink: 0,
                  color: lDone ? '#fff' : isCurrent ? planet.color : 'rgba(255,255,255,0.3)',
                }}>
                  {lDone ? '\u2713' : (i + 1)}
                </div>
                <span style={{
                  fontSize: '0.78rem',
                  opacity: isCurrent ? 1 : lDone ? 0.7 : 0.45,
                  fontWeight: isCurrent ? 600 : 400,
                  lineHeight: 1.3,
                }}>
                  {l.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Content area */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: '32px 48px 24px' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={lessonId}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.25 }}
              >
                {/* Lesson header */}
                <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{
                    fontSize: '0.6rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    opacity: 0.4,
                    fontWeight: 600,
                  }}>
                    Lesson {currentLessonIndex + 1} of {planet.lessons.length}
                  </span>
                  <span style={{
                    fontSize: '0.6rem',
                    opacity: 0.3,
                  }}>
                    {lesson.duration}
                  </span>
                  <span style={{
                    fontSize: '0.6rem',
                    color: '#e8d5a0',
                    opacity: 0.6,
                  }}>
                    {lesson.xp} XP
                  </span>
                  {done && (
                    <span style={{
                      fontSize: '0.55rem',
                      color: '#4ade80',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                    }}>
                      &#x2713; Completed
                    </span>
                  )}
                </div>

                <h1 style={{
                  fontSize: '1.6rem',
                  fontWeight: 700,
                  marginBottom: 28,
                  lineHeight: 1.3,
                }}>
                  {lesson.title}
                </h1>

                {lesson.content.sections.map((section, i) => (
                  <ContentRenderer key={i} section={section} />
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom navigation */}
          <div style={{
            padding: '16px 48px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
          }}>
            <button
              onClick={handlePrev}
              disabled={currentLessonIndex === 0}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: currentLessonIndex === 0 ? 'rgba(255,255,255,0.2)' : '#fff',
                borderRadius: 8,
                padding: '10px 20px',
                fontSize: '0.82rem',
                cursor: currentLessonIndex === 0 ? 'not-allowed' : 'pointer',
                fontFamily: 'Inter, sans-serif',
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => {
                if (currentLessonIndex > 0) e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
              }}
            >
              &larr; Previous
            </button>

            {done ? (
              isLastLesson ? (
                <button
                  onClick={closeLessonView}
                  style={{
                    background: 'rgba(74, 222, 128, 0.15)',
                    border: '1px solid rgba(74, 222, 128, 0.3)',
                    color: '#4ade80',
                    borderRadius: 8,
                    padding: '10px 24px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  &#x2713; Return to Solar System
                </button>
              ) : (
                <button
                  onClick={() => setActiveLesson(planet.lessons[currentLessonIndex + 1].id)}
                  style={{
                    background: `linear-gradient(135deg, ${planet.color}, ${planet.emissive})`,
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff',
                    borderRadius: 8,
                    padding: '10px 24px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  Next Lesson &rarr;
                </button>
              )
            ) : (
              <button
                onClick={isLastLesson ? handleFinishMission : handleComplete}
                style={{
                  background: `linear-gradient(135deg, ${planet.color}, ${planet.emissive})`,
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#fff',
                  borderRadius: 8,
                  padding: '10px 24px',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'Inter, sans-serif',
                  transition: 'opacity 0.15s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.85'; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
              >
                {isLastLesson ? 'Complete Mission' : 'Complete & Next \u2192'}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
