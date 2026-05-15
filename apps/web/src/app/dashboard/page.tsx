const cards = [
  { label: 'Score global', value: '6.1 / 10', detail: 'Tendance stable' },
  { label: 'Tracker du jour', value: 'À compléter', detail: '3 minutes environ' },
  { label: 'Prochaine séance', value: '20 mai', detail: 'Préparation disponible' },
];

export default function DashboardPage() {
  return (
    <main className="page-shell">
      <a href="/" style={{ color: 'var(--muted)' }}>
        ← Accueil
      </a>
      <section style={{ marginTop: 36 }}>
        <p className="eyebrow">Dashboard utilisateur</p>
        <h1 style={{ fontSize: 'clamp(36px, 7vw, 72px)', letterSpacing: '-0.06em', margin: 0 }}>
          Bonjour Neil, comment te sens-tu aujourd’hui ?
        </h1>
      </section>

      <section className="grid three" style={{ marginTop: 28 }}>
        {cards.map((card) => (
          <article className="card" key={card.label} style={{ padding: 28 }}>
            <p className="eyebrow">{card.label}</p>
            <strong style={{ display: 'block', fontSize: 32, margin: '14px 0' }}>{card.value}</strong>
            <span style={{ color: 'var(--muted)' }}>{card.detail}</span>
          </article>
        ))}
      </section>

      <section className="grid two" style={{ marginTop: 24 }}>
        <article className="card" style={{ padding: 32 }}>
          <h2>Résumé de ta semaine</h2>
          <p style={{ color: 'var(--muted)', lineHeight: 1.7 }}>
            Ta semaine montre une dynamique globalement stable, avec quelques variations autour des
            journées les plus chargées.
          </p>
          <a className="button" href="/tracker">
            Compléter le tracker
          </a>
        </article>

        <article className="card" style={{ padding: 32 }}>
          <h2>Matching praticien</h2>
          <p style={{ color: 'var(--muted)', lineHeight: 1.7 }}>
            Trois recommandations seront proposées selon tes préférences, ton besoin principal et le
            mode de séance souhaité.
          </p>
          <a className="button secondary" href="/matching">
            Voir les recommandations
          </a>
        </article>
      </section>
    </main>
  );
}
