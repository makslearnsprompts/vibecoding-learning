import { useStore } from '../../store';

export default function HUD() {
  const selectedPlanet = useStore((s) => s.selectedPlanet);
  const clearSelection = useStore((s) => s.clearSelection);

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          padding: '24px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          pointerEvents: 'none',
          zIndex: 10,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: '1.4rem',
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              background:
                'linear-gradient(135deg, #ffffff 0%, #88ccff 50%, #cc88ff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              lineHeight: 1,
            }}
          >
            AI Academy
          </h1>
          <p
            style={{
              fontSize: '0.7rem',
              opacity: 0.35,
              marginTop: 6,
              letterSpacing: '0.04em',
            }}
          >
            {selectedPlanet
              ? 'Press ESC or click \u2715 to return'
              : 'Click a planet to explore'}
          </p>
        </div>

        {selectedPlanet && (
          <button
            onClick={clearSelection}
            style={{
              pointerEvents: 'auto',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              borderRadius: 8,
              padding: '6px 14px',
              fontSize: '0.75rem',
              cursor: 'pointer',
              fontFamily: 'Inter, sans-serif',
              letterSpacing: '0.03em',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
            }}
          >
            Back to overview
          </button>
        )}
      </div>

      {/* Controls hint */}
      <div
        style={{
          position: 'fixed',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 16,
          pointerEvents: 'none',
          zIndex: 10,
          opacity: 0.3,
          fontSize: '0.65rem',
          letterSpacing: '0.04em',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        <span>
          <kbd style={kbdStyle}>W</kbd>
          <kbd style={kbdStyle}>A</kbd>
          <kbd style={kbdStyle}>S</kbd>
          <kbd style={kbdStyle}>D</kbd>
          {' '}Move
        </span>
        <span>
          <kbd style={kbdStyle}>Q</kbd>
          <kbd style={kbdStyle}>E</kbd>
          {' '}Up / Down
        </span>
        <span>
          Drag to orbit
        </span>
        <span>
          Scroll to zoom
        </span>
        <span>
          <kbd style={kbdStyle}>Shift</kbd>
          {' '}Boost
        </span>
      </div>
    </>
  );
}

const kbdStyle = {
  display: 'inline-block',
  padding: '1px 5px',
  borderRadius: 3,
  border: '1px solid rgba(255,255,255,0.15)',
  background: 'rgba(255,255,255,0.05)',
  fontSize: '0.6rem',
  fontFamily: 'Inter, monospace',
  marginRight: 2,
};
