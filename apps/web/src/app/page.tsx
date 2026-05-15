const pillars = [
  {
    title: 'Suivi émotionnel',
    body: 'Un tracker quotidien doux pour comprendre les tendances sans vocabulaire clinique.',
  },
  {
    title: 'Matching praticien',
    body: 'Des recommandations explicables basées sur les besoins, préférences et disponibilités.',
  },
  {
    title: 'IA encadrée',
    body: 'Résumés et préparations de séance validés par des garde-fous stricts et non médicaux.',
  },
];

const roadmap = [
  'Infrastructure Next.js, NestJS, Supabase et PostgreSQL',
  'Onboarding, consentements RGPD et scoring initial',
  'Tracker quotidien et dashboard utilisateur',
  'Résumé hebdomadaire IA et préparation de séance',
];

export default function HomePage() {
  return (
    <main className="page-shell">
      <nav
        style={{
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 72,
        }}
      >
        <strong style={{ color: 'var(--gold-soft)', fontSize: 28, letterSpacing: '0.28em' }}>
          ALYORA
        </strong>
        <a className="button secondary" href="/dashboard">
          Ouvrir le dashboard
        </a>
      </nav>

      <section
        className="card"
        style={{
          display: 'grid',
          gap: 36,
          padding: 'clamp(28px, 6vw, 72px)',
        }}
      >
        <div>
          <p className="eyebrow">MVP health tech RGPD-ready</p>
          <h1
            style={{
              fontSize: 'clamp(44px, 9vw, 92px)',
              letterSpacing: '-0.07em',
              lineHeight: 0.92,
              margin: '18px 0',
              maxWidth: 850,
            }}
          >
            Accompagnement psychologique humain, structuré et augmenté par l’IA.
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 20, lineHeight: 1.7, maxWidth: 720 }}>
            Alyora aide les utilisateurs à suivre leur état émotionnel, préparer leurs séances et
            trouver un praticien adapté, avec une architecture pensée pour une startup européenne.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          <a className="button" href="/onboarding">
            Commencer l’onboarding
          </a>
          <a className="button secondary" href="/tracker">
            Tester le tracker
          </a>
        </div>
      </section>

      <section className="grid three" style={{ marginTop: 24 }}>
        {pillars.map((pillar) => (
          <article className="card" key={pillar.title} style={{ padding: 28 }}>
            <h2 style={{ marginTop: 0 }}>{pillar.title}</h2>
            <p style={{ color: 'var(--muted)', lineHeight: 1.65 }}>{pillar.body}</p>
          </article>
        ))}
      </section>

      <section className="card" style={{ marginTop: 24, padding: 32 }}>
        <p className="eyebrow">Plan d’exécution</p>
        <h2>Premières briques livrables</h2>
        <div className="grid two">
          {roadmap.map((item, index) => (
            <div key={item} style={{ alignItems: 'center', display: 'flex', gap: 14 }}>
              <span
                style={{
                  alignItems: 'center',
                  background: 'rgba(215, 173, 85, 0.14)',
                  border: '1px solid var(--border)',
                  borderRadius: 999,
                  color: 'var(--gold-soft)',
                  display: 'inline-flex',
                  flex: '0 0 36px',
                  height: 36,
                  justifyContent: 'center',
                }}
              >
                {index + 1}
              </span>
              <span style={{ color: 'var(--muted)' }}>{item}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
