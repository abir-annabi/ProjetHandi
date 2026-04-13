"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useI18n } from "@/components/i18n-provider";
import "./home.css";

export default function AccueilPage() {
  const router = useRouter();
  const { locale, t } = useI18n();

  const featureCards = [
    {
      title: t("landing.features.title").includes("Simple")
        ? "Accessible profiles"
        : "Profils accessibles",
      text:
        locale === "ar"
          ? "اعرض نقاط القوة وتفضيلات التهيئة وعناصر الثقة في واجهة هادئة للمترشح."
          : locale === "fr"
            ? "Affichez les forces, les préférences d'aménagement et les éléments de preuve dans une vue candidat plus apaisée."
            : "Show strengths, accommodation preferences, and proof points in one calm candidate view.",
    },
    {
      title: locale === "ar" ? "مطابقة أذكى" : locale === "fr" ? "Mise en relation plus intelligente" : "Smarter matching",
      text:
        locale === "ar"
          ? "اعرض الوظائف المناسبة والأشخاص المناسبين بسرعة أكبر بفضل فلاتر أوضح وإشارات أنظف."
          : locale === "fr"
            ? "Faites remonter plus vite les bons postes et les bons profils grâce à des filtres plus clairs."
            : "Surface the right roles and the right people faster with clearer filters and cleaner signals.",
    },
    {
      title: locale === "ar" ? "قوائم مختصرة أسرع" : locale === "fr" ? "Présélections plus rapides" : "Faster shortlists",
      text:
        locale === "ar"
          ? "انتقل من الترشح إلى المقابلة عبر ملاحظات مشتركة وتتبع حالات بسيط واحتكاك أقل."
          : locale === "fr"
            ? "Passez de la candidature à l'entretien avec des notes partagées et un suivi d'état simplifié."
            : "Move from application to interview with shared notes, simple status tracking, and less friction.",
    },
    {
      title: locale === "ar" ? "متابعة إنسانية" : locale === "fr" ? "Suivi plus humain" : "Human follow-up",
      text:
        locale === "ar"
          ? "حافظ على وضوح كل مرحلة للمترشحين عبر تحديثات موجهة وتذكيرات ومسارات ودية."
          : locale === "fr"
            ? "Gardez chaque étape claire pour les candidats grâce à des mises à jour guidées et des rappels."
            : "Keep every step clear for candidates with guided updates, reminders, and feedback-friendly flows.",
    },
  ];

  const metrics = [
    { value: "2.4x", label: locale === "ar" ? "أسرع مراجعة أولى" : locale === "fr" ? "première revue plus rapide" : "faster first review" },
    { value: "87%", label: locale === "ar" ? "نسبة إتمام المترشحين" : locale === "fr" ? "taux de complétion candidat" : "candidate completion rate" },
    { value: "320+", label: locale === "ar" ? "فرق شاملة منضمة" : locale === "fr" ? "équipes inclusives onboardées" : "inclusive teams onboarded" },
    { value: "24/7", label: locale === "ar" ? "وصول ذاتي للمترشح" : locale === "fr" ? "accès candidat en libre-service" : "self-serve candidate access" },
  ];

  const workflowPoints = [
    locale === "ar" ? "صفحات وظائف واضحة وبنية متاحة" : locale === "fr" ? "Des pages d'offres claires et accessibles" : "Clear job pages with accessible structure",
    locale === "ar" ? "لوحات قيادة وبطاقات ملف تركز على المترشح" : locale === "fr" ? "Des tableaux de bord et cartes profil centrés candidat" : "Candidate-first dashboards and profile cards",
    locale === "ar" ? "ملاحظات مشتركة وحالات قائمة مختصرة" : locale === "fr" ? "Des notes recruteur partagées et des états de shortlist" : "Shared recruiter notes and shortlist states",
    locale === "ar" ? "واجهة حديثة وبسيطة تعمل على كل الأجهزة" : locale === "fr" ? "Une interface simple et moderne sur tous les appareils" : "Simple, modern UI that works across devices",
  ];

  const audienceCards = [
    {
      eyebrow: locale === "ar" ? "للمترشحين" : locale === "fr" ? "Pour les candidats" : "For candidates",
      title: locale === "ar" ? "اعثر على وظائف تناسب طريقتك في العمل" : locale === "fr" ? "Trouvez des rôles qui correspondent à votre façon de travailler" : "Find roles that fit how you work best",
      text:
        locale === "ar"
          ? "تصفح الفرص واحفظ المفضلة وقدّم عبر مسار مصمم لتقليل التوتر والتكرار."
          : locale === "fr"
            ? "Parcourez les opportunités, enregistrez vos favoris et postulez via un flux pensé pour réduire le stress."
            : "Browse opportunities, save favorites, and apply through a flow built to reduce stress and repetition.",
    },
    {
      eyebrow: locale === "ar" ? "لأصحاب العمل" : locale === "fr" ? "Pour les employeurs" : "For employers",
      title: locale === "ar" ? "وظّف بثقة أكبر وفوضى أقل" : locale === "fr" ? "Recrutez avec plus de confiance et moins d'encombrement" : "Hire with more confidence and less clutter",
      text:
        locale === "ar"
          ? "انشر الوظائف وراجع الترشحات ونظم التواصل في مساحة تبقى نظيفة مع ارتفاع الحجم."
          : locale === "fr"
            ? "Publiez des offres, examinez les candidatures et organisez vos échanges dans un espace clair."
            : "Publish roles, review applications, and organize outreach in a workspace that stays clean as volume grows.",
    },
    {
      eyebrow: locale === "ar" ? "لفرق الدعم" : locale === "fr" ? "Pour les équipes d'accompagnement" : "For support teams",
      title: locale === "ar" ? "اجعلوا الشمول ظاهرًا في كل مرحلة" : locale === "fr" ? "Gardez l'inclusion visible à chaque étape" : "Keep inclusion visible at every stage",
      text:
        locale === "ar"
          ? "تابعوا التقدم ونسقوا بين الأطراف واجعلوا احتياجات التهيئة جزءًا من العملية."
          : locale === "fr"
            ? "Suivez la progression, alignez les parties prenantes et intégrez les besoins d'aménagement au processus."
            : "Track progress, align stakeholders, and make accommodation needs part of the process instead of an afterthought.",
    },
  ];

  useEffect(() => {
    const token = localStorage.getItem("token_auth");
    const utilisateurData = localStorage.getItem("utilisateur_connecte");

    if (token && utilisateurData) {
      router.push("/home");
    }
  }, [router]);

  return (
    <div className="landing-shell">
      <div className="landing-glow landing-glow-left" aria-hidden="true" />
      <div className="landing-glow landing-glow-right" aria-hidden="true" />

      <header className="landing-header">
        <div className="landing-header-inner">
          <Link href="/" className="brand-pill">
            <span className="brand-mark" aria-hidden="true" />
            <span className="brand-copy">
              <strong>HandiTalents</strong>
              <span>{t("common.brandTagline")}</span>
            </span>
          </Link>

          <nav className="landing-nav" aria-label="Primary">
            <a href="#features" className="nav-link">
              {t("landing.nav.features")}
            </a>
            <a href="#workflow" className="nav-link">
              {t("landing.nav.workflow")}
            </a>
            <a href="#results" className="nav-link">
              {t("landing.nav.results")}
            </a>
            <LanguageSwitcher />
            <Link href="/connexion" className="nav-link nav-link-muted">
              {t("landing.nav.login")}
            </Link>
            <Link href="/inscription" className="primary-link">
              {t("landing.nav.getStarted")}
            </Link>
          </nav>
        </div>
      </header>

      <main className="landing-main">
        <section className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">{t("landing.hero.eyebrow")}</span>
            <h1 className="hero-title">{t("landing.hero.title")}</h1>
            <p className="hero-description">
              {t("landing.hero.description")}
            </p>

            <div className="hero-actions">
              <Link href="/inscription" className="primary-button">
                {t("landing.hero.createAccount")}
              </Link>
              <Link href="/offres" className="secondary-button">
                {t("landing.hero.exploreJobs")}
              </Link>
            </div>

            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div>
                <strong>{t("landing.hero.trustedTitle")}</strong>
                <p>{t("landing.hero.trustedText")}</p>
              </div>
            </div>

            <div className="hero-mini-grid">
              <article className="mini-card mini-card-accent">
                <span>{t("landing.hero.fastOnboarding")}</span>
                <strong>{t("landing.hero.fastOnboardingText")}</strong>
              </article>
              <article className="mini-card">
                <span>{t("landing.hero.accessibilityFirst")}</span>
                <strong>{t("landing.hero.accessibilityFirstText")}</strong>
              </article>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-card">
              <div className="floating-note floating-note-top">
                <span className="note-label">{t("landing.hero.week")}</span>
                <strong>{t("landing.hero.matches")}</strong>
              </div>

              <Image
                className="hero-illustration"
                src="/landing-hero-illustration.svg"
                alt="Illustration of the HandiTalents hiring dashboard"
                width={720}
                height={560}
                priority
              />

              <div className="floating-note floating-note-bottom">
                <span className="note-label">{t("landing.hero.accessibilityScore")}</span>
                <strong>{t("landing.hero.accessibilityScoreText")}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="trust-strip">
          <div className="trust-card">
            <span className="section-kicker">{t("landing.trust.title")}</span>
            <div className="trust-logos" aria-label="Partner logos">
              <span>NovaCare</span>
              <span>BrightOps</span>
              <span>NorthGrid</span>
              <span>EduBridge</span>
              <span>Orbit Labs</span>
            </div>
          </div>
        </section>

        <section id="features" className="section-block">
          <div className="section-header">
            <span className="section-kicker">{t("landing.features.kicker")}</span>
            <h2 className="section-title">{t("landing.features.title")}</h2>
            <p className="section-description">{t("landing.features.description")}</p>
          </div>

          <div className="feature-grid">
            {featureCards.map((feature) => (
              <article key={feature.title} className="feature-card">
                <div className="feature-icon" aria-hidden="true" />
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="workflow" className="section-block split-layout">
          <div className="workflow-panel">
            <div className="workflow-window">
              <div className="workflow-topbar">
                <span />
                <span />
                <span />
              </div>

              <div className="workflow-content">
                <article className="workflow-card workflow-card-dark">
                  <span>Candidate spotlight</span>
                  <strong>Strong communication and product support background</strong>
                  <p>Profile strength, accessibility preferences, and next-step context in one card.</p>
                </article>

                <div className="workflow-grid">
                  <article className="workflow-card">
                    <span>Review queue</span>
                    <strong>12 profiles ready</strong>
                  </article>
                  <article className="workflow-card">
                    <span>Interviews planned</span>
                    <strong>04 this week</strong>
                  </article>
                  <article className="workflow-card">
                    <span>Shared notes</span>
                    <strong>Synced across the team</strong>
                  </article>
                  <article className="workflow-card workflow-card-accent">
                    <span>Status updates</span>
                    <strong>Visible to candidates</strong>
                  </article>
                </div>
              </div>
            </div>
          </div>

          <div className="split-copy">
            <span className="section-kicker">{t("landing.workflow.kicker")}</span>
            <h2 className="section-title">{t("landing.workflow.title")}</h2>
            <p className="section-description">{t("landing.workflow.description")}</p>

            <div className="benefit-list">
              {workflowPoints.map((point) => (
                <div key={point} className="benefit-item">
                  <span className="benefit-dot" aria-hidden="true" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="results" className="section-block">
          <div className="metrics-card">
            {metrics.map((metric) => (
              <article key={metric.label} className="metric-item">
                <strong>{metric.value}</strong>
                <span>{metric.label}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="section-block">
          <div className="section-header">
            <span className="section-kicker">{t("landing.who.kicker")}</span>
            <h2 className="section-title">{t("landing.who.title")}</h2>
            <p className="section-description">{t("landing.who.description")}</p>
          </div>

          <div className="audience-grid">
            {audienceCards.map((card) => (
              <article key={card.title} className="audience-card">
                <span className="audience-eyebrow">{card.eyebrow}</span>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section-block">
          <div className="cta-banner">
            <div>
              <span className="section-kicker section-kicker-light">{t("landing.cta.kicker")}</span>
              <h2>{t("landing.cta.title")}</h2>
              <p>{t("landing.cta.description")}</p>
            </div>

            <div className="cta-actions">
              <Link href="/inscription" className="primary-button primary-button-light">
                {t("landing.cta.start")}
              </Link>
              <Link href="/connexion" className="secondary-button secondary-button-dark">
                {t("landing.cta.signIn")}
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
