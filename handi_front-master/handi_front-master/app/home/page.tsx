"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthenticatedWorkspace } from "@/components/authenticated-workspace";
import { useI18n } from "@/components/i18n-provider";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoadingState, PageHeader, StatCard } from "@/components/ui/layout";
import { useAuth } from "@/hooks/useAuth";
import { authenticatedFetch } from "@/lib/auth-utils";
import { construireUrlApi } from "@/lib/config";

type StatItem = { statut: string; count: number };

const roleContent = {
  candidat: {
    badge: "Candidate workspace",
    description:
      "Everything important is grouped around your next actions: explore roles, follow applications, prepare interviews, and shape a CV that feels ready to send.",
    actions: [
      { title: "Explore jobs", text: "Browse open roles, save favorites, and apply when a match feels right.", href: "/offres" },
      { title: "Track applications", text: "See your candidature status clearly without extra dashboard noise.", href: "/candidat/candidatures" },
      { title: "Prepare interviews", text: "Check upcoming interviews, confirm attendance, and stay organized.", href: "/candidat/entretiens" },
      { title: "Build your CV", text: "Create a polished CV, preview it live, and export it in your preferred style.", href: "/candidat/cv" },
    ],
  },
  entreprise: {
    badge: "Company workspace",
    title: "Manage open roles, applicants, and interviews inside one consistent workspace.",
    description:
      "Your publishing, review, and follow-up flows now share the same rounded cards, polished spacing, and action patterns as the landing page.",
    stats: [
      { label: "Open roles", value: "14", hint: "Active hiring pipelines" },
      { label: "New applicants", value: "26", hint: "Fresh profiles to review" },
      { label: "Interviews", value: "07", hint: "Planned with your team" },
      { label: "Response pace", value: "2.1d", hint: "Average first follow-up" },
    ],
    actions: [
      { title: "Manage roles", text: "Create, edit, and monitor your job listings.", href: "/entreprise/offres" },
      { title: "Review applicants", text: "Move candidates through shortlist and interview stages.", href: "/entreprise/candidatures" },
      { title: "Update company profile", text: "Keep your hiring story and details polished.", href: "/entreprise/profil" },
    ],
  },
  admin: {
    badge: "Admin workspace",
    title: "Supervise accounts, assessments, and platform activity through one unified interface.",
    description:
      "The admin side now sits inside the same design system, making reviews and operations feel like part of one product instead of a separate tool.",
    stats: [
      { label: "Pending requests", value: "09", hint: "Accounts waiting for review" },
      { label: "Active users", value: "382", hint: "Users across the platform" },
      { label: "Assessments", value: "31", hint: "Live evaluation flows" },
      { label: "Platform health", value: "99.2%", hint: "Current service availability" },
    ],
    actions: [
      { title: "Open accounts", text: "Approve requests and keep access clean.", href: "/admin/comptes" },
      { title: "Manage users", text: "Update roles, status, and account settings.", href: "/admin/utilisateurs" },
      { title: "Review statistics", text: "Track platform performance and workflow trends.", href: "/admin/statistiques" },
    ],
  },
  inspecteur: {
    badge: "Inspector workspace",
    title: "Follow regional recruitment activity with the same calm, structured experience.",
    description: "Inspectors get read-only access to stats and workflow views scoped to their assigned region.",
    stats: [
      { label: "Regional applications", value: "-", hint: "Filtered to your assigned region" },
      { label: "Shortlisted", value: "-", hint: "Candidates in review" },
      { label: "Interviews", value: "-", hint: "Planned candidate touchpoints" },
      { label: "Recruited", value: "-", hint: "Accepted candidates" },
    ],
    actions: [
      { title: "Review statistics", text: "Open the regional recruitment statistics.", href: "/admin/statistiques" },
      { title: "Open profile", text: "Review your account and region assignment.", href: "/profil" },
      { title: "Open messages", text: "Stay connected with internal teams.", href: "/messages" },
    ],
  },
  aneti: {
    badge: "ANETI workspace",
    title: "Monitor national recruitment trends with read-only access to key insights.",
    description: "ANETI users can review statistics and shortlisted or recruited candidates without making changes.",
    stats: [
      { label: "Shortlisted", value: "-", hint: "Candidates under review" },
      { label: "Recruited", value: "-", hint: "Accepted candidates" },
      { label: "Interviews", value: "-", hint: "Planned touchpoints" },
      { label: "Hiring pace", value: "-", hint: "Workflow speed overview" },
    ],
    actions: [
      { title: "Review statistics", text: "Open national recruitment statistics.", href: "/admin/statistiques" },
      { title: "Open profile", text: "Review your account details.", href: "/profil" },
      { title: "Open messages", text: "Coordinate with internal teams.", href: "/messages" },
    ],
  },
} as const;

const trustedPartners = ["Inclusive Hiring Hub", "Career Bridge", "Access Talent", "Future Skills", "Open Work"];

const featureCards = [
  {
    title: "Online opportunities",
    text: "Discover accessible roles, inclusive teams, and openings shaped around real skills and confidence.",
  },
  {
    title: "Short courses",
    text: "Strengthen your profile with focused preparation before interviews, tests, and hiring conversations.",
  },
  {
    title: "Live support tools",
    text: "Stay close to your CV, your messages, and your progress without losing your rhythm.",
  },
];

const quickLinks = [
  { title: "Browse jobs", text: "Explore fresh opportunities matched to your profile.", href: "/offres" },
  { title: "Applications", text: "Check where each candidature stands right now.", href: "/candidat/candidatures" },
  { title: "CV builder", text: "Polish your story before recruiters ask for it.", href: "/candidat/cv" },
  { title: "Messages", text: "Stay connected with companies and admins clearly.", href: "/messages" },
];

const popularCards = [
  { title: "Web design path", text: "Creative digital roles and accessible portfolio building.", href: "/offres" },
  { title: "CV workshop", text: "Shape a stronger story before recruiters open your profile.", href: "/candidat/cv" },
  { title: "Interview studio", text: "Prepare answers, check timing, and feel more ready.", href: "/candidat/entretiens" },
];

export default function HomePage() {
  return (
    <AuthenticatedWorkspace>
      <HomeContent />
    </AuthenticatedWorkspace>
  );
}

function HomeContent() {
  const router = useRouter();
  const { t } = useI18n();
  const { utilisateur } = useAuth();
  const [stats, setStats] = useState<StatItem[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [erreurStats, setErreurStats] = useState<string | null>(null);

  useEffect(() => {
    if (utilisateur?.role !== "candidat") {
      return;
    }

    const charger = async () => {
      try {
        setLoadingStats(true);
        const res = await authenticatedFetch(construireUrlApi("/api/candidatures/mes-statistiques"));
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Unable to load your statistics.");
        }
        setStats(Array.isArray(data.donnees) ? data.donnees : []);
        setErreurStats(null);
      } catch (cause: unknown) {
        setErreurStats(cause instanceof Error ? cause.message : "Unable to load your statistics.");
      } finally {
        setLoadingStats(false);
      }
    };

    void charger();
  }, [utilisateur?.role]);

  if (!utilisateur) {
    return null;
  }

  if (utilisateur.role === "candidat") {
    return (
        <CandidateHome
          utilisateurNom={utilisateur.nom}
          stats={stats}
          loadingStats={loadingStats}
          erreurStats={erreurStats}
          t={t}
        />
      );
  }

  const contenu = roleContent[utilisateur.role as keyof typeof roleContent] ?? roleContent.entreprise;

  return (
    <div className="app-page">
      <PageHeader
        badge={contenu.badge}
        title={`Welcome back, ${utilisateur.nom}.`}
        description={contenu.description}
        tone="dark"
        actions={
          <ButtonLink href={contenu.actions[0].href} variant="secondary">
            Open next step
          </ButtonLink>
        }
      />

      {"stats" in contenu && contenu.stats.length > 0 ? (
        <section className="stat-grid">
          {contenu.stats.map((stat) => (
            <StatCard key={stat.label} label={stat.label} value={stat.value} hint={stat.hint} />
          ))}
        </section>
      ) : null}

      <section className="surface-grid surface-grid-3">
        {contenu.actions.map((action) => (
          <Card key={action.href} interactive padding="lg">
            <div className="stack-lg">
              <div>
                <p className="badge">{action.title}</p>
                <h2 style={{ margin: 0, fontSize: "1.35rem", fontFamily: "var(--app-heading)" }}>{action.title}</h2>
                <p className="texte-secondaire" style={{ margin: "12px 0 0" }}>
                  {action.text}
                </p>
              </div>
              <button className="ui-button ui-button-secondary" onClick={() => router.push(action.href)} type="button">
                Open section
              </button>
            </div>
          </Card>
        ))}
      </section>

      <Card tone="accent" padding="lg">
        <div className="split-grid">
          <div>
            <p className="badge">One visual system</p>
            <h2 style={{ margin: 0, fontSize: "2rem", fontFamily: "var(--app-heading)" }}>
              The landing page style now drives the product experience too.
            </h2>
          </div>
          <p className="texte-secondaire" style={{ margin: 0 }}>
            You are now inside the same gradient palette, rounded surfaces, soft shadows, button system, and spacing
            rhythm used on the new homepage. That gives the app a clearer identity and makes moving between screens
            feel much smoother.
          </p>
        </div>
      </Card>
    </div>
  );
}

function CandidateHome({
  utilisateurNom,
  stats,
  loadingStats,
  erreurStats,
  t,
}: {
  utilisateurNom: string;
  stats: StatItem[];
  loadingStats: boolean;
  erreurStats: string | null;
  t: (key: string, replacements?: Record<string, string | number>) => string;
}) {
  const statsMap = useMemo(
    () =>
      stats.reduce<Record<string, number>>((acc, item) => {
        acc[item.statut] = Number(item.count) || 0;
        return acc;
      }, {}),
    [stats],
  );

  const total = Object.values(statsMap).reduce((sum, count) => sum + count, 0);
  const pending = statsMap.pending || 0;
  const shortlisted = statsMap.shortlisted || 0;
  const accepted = statsMap.accepted || 0;
  const firstName = utilisateurNom.split(" ")[0] || "there";

  if (loadingStats && stats.length === 0) {
    return (
      <main className="page-centree section-page app-theme">
        <LoadingState
          title="Loading your workspace"
          description="Preparing your candidate home with your latest progress and opportunities."
        />
      </main>
    );
  }

  return (
    <div className="candidate-showcase">
      <section className="candidate-showcase-hero">
        <div className="candidate-showcase-copy">
          <p className="candidate-showcase-tag">{t("home.candidate.tag")}</p>
          <h1 style={{ whiteSpace: "pre-line" }}>{t("home.candidate.heroTitle")}</h1>
          <p>{t("home.candidate.heroDescription", { name: firstName })}</p>
          <div className="candidate-showcase-actions">
            <ButtonLink href="/offres">{t("home.candidate.exploreJobs")}</ButtonLink>
            <ButtonLink href="/candidat/cv" variant="secondary">
              {t("home.candidate.buildCv")}
            </ButtonLink>
          </div>
        </div>

        <div className="candidate-showcase-visual">
          <div className="candidate-showcase-image-wrap">
            <div className="candidate-showcase-image" aria-hidden="true" />
          </div>
          <div className="candidate-showcase-pill candidate-showcase-pill-top">
            <strong>{shortlisted}</strong>
            <span>Shortlisted</span>
          </div>
          <div className="candidate-showcase-pill candidate-showcase-pill-right">
            <strong>{accepted}</strong>
            <span>Accepted</span>
          </div>
        </div>
      </section>

      <section className="candidate-showcase-strip">
        {trustedPartners.map((partner) => (
          <span key={partner}>{partner}</span>
        ))}
      </section>

      <section className="candidate-showcase-search">
        <h2>{t("home.candidate.searchTitle")}</h2>
        <div className="candidate-showcase-searchbar">
          <input aria-label={t("home.candidate.searchTitle")} placeholder={t("home.candidate.searchPlaceholder")} />
          <ButtonLink href="/offres">{t("common.actions.search")}</ButtonLink>
        </div>
      </section>

      <section className="candidate-showcase-learning">
        <div className="candidate-showcase-collage">
          <div className="candidate-showcase-collage-image" aria-hidden="true" />
        </div>
        <div className="candidate-showcase-learning-copy">
          <p className="candidate-showcase-tag">{t("home.candidate.learningTag")}</p>
          <h2>{t("home.candidate.learningTitle")}</h2>
          <div className="candidate-showcase-benefits">
            {featureCards.map((item) => (
              <div key={item.title} className="candidate-showcase-benefit">
                <div className="candidate-showcase-benefit-icon" aria-hidden="true" />
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {erreurStats ? <div className="message message-erreur">{erreurStats}</div> : null}

      <section className="candidate-showcase-courses">
        <div className="candidate-showcase-courses-head">
          <p className="candidate-showcase-tag">{t("home.candidate.sectionsTag")}</p>
          <h2>{t("home.candidate.sectionsTitle")}</h2>
        </div>
        <div className="candidate-showcase-cards">
          {popularCards.map((item, index) => (
            <article key={item.title} className="candidate-showcase-card">
              <div className={`candidate-showcase-card-image candidate-showcase-card-image-${index + 1}`} aria-hidden="true" />
              <strong>{item.title}</strong>
              <p>{item.text}</p>
              <ButtonLink href={item.href} variant="secondary">
                Open
              </ButtonLink>
            </article>
          ))}
        </div>
      </section>

      <section className="candidate-showcase-stats">
        <div className="candidate-showcase-stat">
          <strong>{total}</strong>
          <span>{t("home.candidate.stats.total")}</span>
        </div>
        <div className="candidate-showcase-stat">
          <strong>{pending}</strong>
          <span>{t("home.candidate.stats.pending")}</span>
        </div>
        <div className="candidate-showcase-stat">
          <strong>{shortlisted}</strong>
          <span>{t("home.candidate.stats.shortlisted")}</span>
        </div>
        <div className="candidate-showcase-stat">
          <strong>{accepted}</strong>
          <span>{t("home.candidate.stats.accepted")}</span>
        </div>
      </section>

      <section className="candidate-showcase-final">
        <div className="candidate-showcase-final-copy">
          <p className="candidate-showcase-tag">{t("home.candidate.finalTag")}</p>
          <h2>{t("home.candidate.finalTitle")}</h2>
          <p>{t("home.candidate.finalDescription")}</p>
          <div className="candidate-showcase-actions">
            {quickLinks.slice(0, 3).map((item) => (
              <ButtonLink key={item.href} href={item.href} variant="secondary">
                {item.title}
              </ButtonLink>
            ))}
          </div>
        </div>
        <div className="candidate-showcase-final-visual">
          <div className="candidate-showcase-final-image" aria-hidden="true" />
        </div>
      </section>
    </div>
  );
}
