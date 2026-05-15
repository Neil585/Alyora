const steps = [
  'Choisir ton objectif principal',
  'Indiquer tes ressentis actuels',
  'Définir le type de soutien souhaité',
  'Confirmer tes consentements',
];

export default function OnboardingPage() {
  return (
    <main className="page-shell">
      <a href="/" style={{ color: 'var(--muted)' }}>
        ← Accueil
      </a>
      <section className="card" style={{ marginTop: 36, padding: 36 }}>
        <p className="eyebrow">Onboarding</p>
        <h1 style={{ fontSize: 'clamp(34px, 6vw, 64px)', letterSpacing: '-0.05em' }}>
          Un premier repère, sans jugement.
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 18, lineHeight: 1.7 }}>
          Ce parcours collecte uniquement les informations nécessaires pour personnaliser ton
          expérience Alyora.
        </p>
        <div className="grid two" style={{ marginTop: 28 }}>
          {steps.map((step, index) => (
            <div className="card" key={step} style={{ padding: 22 }}>
              <span className="eyebrow">Étape {index + 1}</span>
              <h2>{step}</h2>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
