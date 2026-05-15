export default function MatchingPage() {
  return (
    <main className="page-shell">
      <a href="/" style={{ color: 'var(--muted)' }}>
        ← Accueil
      </a>
      <section className="card" style={{ marginTop: 36, padding: 36 }}>
        <p className="eyebrow">Matching</p>
        <h1 style={{ fontSize: 'clamp(34px, 6vw, 64px)', letterSpacing: '-0.05em' }}>
          Recommandation praticien explicable.
        </h1>
        <article className="card" style={{ marginTop: 28, padding: 28 }}>
          <p className="eyebrow">Score 87.5</p>
          <h2>Marie Dupont — Psychologue</h2>
          <p style={{ color: 'var(--muted)', lineHeight: 1.7 }}>
            Spécialisée sur les enjeux de stress, disponible en visio et compatible avec tes
            préférences d’accompagnement.
          </p>
          <a className="button" href="/dashboard">
            Demander une séance
          </a>
        </article>
      </section>
    </main>
  );
}
