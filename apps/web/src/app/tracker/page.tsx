const emotions = ['calme', 'fatigue', 'tension', 'apaisement'];

export default function TrackerPage() {
  return (
    <main className="page-shell">
      <a href="/" style={{ color: 'var(--muted)' }}>
        ← Accueil
      </a>
      <section className="card" style={{ marginTop: 36, padding: 36 }}>
        <p className="eyebrow">Tracker quotidien</p>
        <h1 style={{ fontSize: 'clamp(34px, 6vw, 64px)', letterSpacing: '-0.05em' }}>
          Trois minutes pour poser un repère.
        </h1>
        <div className="grid three" style={{ marginTop: 28 }}>
          {['Humeur', 'Stress', 'Énergie'].map((label) => (
            <label className="card" key={label} style={{ display: 'grid', gap: 14, padding: 22 }}>
              <span>{label}</span>
              <input max="10" min="0" type="range" />
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 28 }}>
          {emotions.map((emotion) => (
            <span
              key={emotion}
              style={{
                border: '1px solid var(--border)',
                borderRadius: 999,
                color: 'var(--muted)',
                padding: '10px 14px',
              }}
            >
              {emotion}
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}
