"use client";

import { useEffect, useMemo, useState } from "react";
import { RouteProtegee } from "@/components/route-protegee";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, LoadingState, PageHeader } from "@/components/ui/layout";
import { authenticatedFetch } from "@/lib/auth-utils";
import { construireUrlApi } from "@/lib/config";

type CandidatureStatut = "pending" | "shortlisted" | "interview_scheduled" | "rejected" | "accepted";

type Candidature = {
  id: string;
  offre: {
    id?: string;
    titre: string;
    localisation: string;
    type_poste: string;
  };
  entreprise: {
    nom: string;
  };
  date_postulation: string;
  statut: CandidatureStatut;
  score_test?: number;
};

type CandidatureApiSource = {
  id?: string;
  date_postulation?: string;
  statut?: string;
  score_test?: number | null;
};

type CandidatureApiItem = CandidatureApiSource & {
  candidature?: CandidatureApiSource;
  offre?: {
    id?: string;
    titre?: string;
    localisation?: string;
    type_poste?: string;
  };
  entreprise?: {
    nom?: string;
  };
};

type CandidaturesPayload = {
  message?: string;
  donnees?: CandidatureApiItem[];
};

const STATUT_CONFIG: Record<CandidatureStatut, { label: string; className: string; summary: string }> = {
  pending: {
    label: "Pending",
    className: "message-neutre",
    summary: "Your application is still under review.",
  },
  shortlisted: {
    label: "Shortlisted",
    className: "message-info",
    summary: "Your profile has moved to the next screening stage.",
  },
  interview_scheduled: {
    label: "Interview scheduled",
    className: "message-info",
    summary: "A company interview is already planned for this role.",
  },
  rejected: {
    label: "Rejected",
    className: "message-erreur",
    summary: "This application was not retained.",
  },
  accepted: {
    label: "Accepted",
    className: "message-info",
    summary: "The company accepted your application.",
  },
};

function normaliserStatut(statut?: string): CandidatureStatut {
  switch (statut) {
    case "shortlisted":
    case "interview_scheduled":
    case "rejected":
    case "accepted":
      return statut;
    default:
      return "pending";
  }
}

function normaliserCandidature(item: CandidatureApiItem, index: number): Candidature {
  const candidature = item.candidature ?? item;

  return {
    id: candidature.id ?? `candidature-${index}`,
    offre: {
      id: item.offre?.id,
      titre: item.offre?.titre ?? "Role",
      localisation: item.offre?.localisation ?? "Not specified",
      type_poste: item.offre?.type_poste ?? "-",
    },
    entreprise: {
      nom: item.entreprise?.nom ?? "Company",
    },
    date_postulation: candidature.date_postulation ?? new Date().toISOString(),
    statut: normaliserStatut(candidature.statut),
    score_test: typeof candidature.score_test === "number" ? candidature.score_test : undefined,
  };
}

function formaterDate(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function MesCandidaturesPage() {
  const [candidatures, setCandidatures] = useState<Candidature[]>([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [filtre, setFiltre] = useState<"all" | CandidatureStatut>("all");

  const chargerMesCandidatures = async () => {
    try {
      setLoading(true);
      setErreur(null);

      const response = await authenticatedFetch(construireUrlApi("/api/candidatures/mes-candidatures"));
      const payload: CandidaturesPayload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.message || "Unable to load your applications.");
      }

      const items = Array.isArray(payload.donnees) ? payload.donnees : [];
      setCandidatures(items.map(normaliserCandidature));
    } catch (error: unknown) {
      setErreur(error instanceof Error ? error.message : "Unable to load your applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void chargerMesCandidatures();
  }, []);

  const candidaturesFiltrees = useMemo(
    () => (filtre === "all" ? candidatures : candidatures.filter((item) => item.statut === filtre)),
    [candidatures, filtre],
  );

  if (loading) {
    return (
      <main className="page-centree section-page app-theme">
        <LoadingState title="Loading your applications" description="Preparing your candidate pipeline." />
      </main>
    );
  }

  return (
    <div className="app-page">
      <PageHeader
        badge="Applications"
        title="Follow your candidatures in one clean view."
        description="Track every application stage with calmer status cues, clearer summaries, and quicker next actions."
        actions={
          <>
            <Button variant="secondary" onClick={() => void chargerMesCandidatures()}>Refresh</Button>
            <ButtonLink href="/offres">Browse jobs</ButtonLink>
          </>
        }
      />

      <Card padding="lg">
        <div className="page-header-actions" style={{ justifyContent: "space-between" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.2rem", fontFamily: "var(--app-heading)" }}>Status filter</h2>
            <p className="texte-secondaire" style={{ margin: "8px 0 0" }}>
              {candidaturesFiltrees.length} application(s) shown.
            </p>
          </div>
          <div className="page-header-actions">
            {(["all", "pending", "shortlisted", "interview_scheduled", "accepted", "rejected"] as const).map((value) => (
              <Button
                key={value}
                variant={filtre === value ? "primary" : "ghost"}
                onClick={() => setFiltre(value)}
              >
                {value === "all" ? "All" : STATUT_CONFIG[value].label}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {erreur ? <div className="message message-erreur">{erreur}</div> : null}

      {candidaturesFiltrees.length === 0 ? (
        <EmptyState
          title={candidatures.length === 0 ? "No applications yet" : "No applications for this status"}
          description="Once you apply from the jobs page, your real status updates will appear here."
          action={<ButtonLink href="/offres">Explore jobs</ButtonLink>}
        />
      ) : (
        <div className="list-stack">
          {candidaturesFiltrees.map((candidature) => {
            const statut = STATUT_CONFIG[candidature.statut];

            return (
              <Card key={candidature.id} padding="lg">
                <div className="stack-lg">
                  <div className="notification-meta">
                    <div>
                      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                        <strong style={{ fontSize: "1.2rem" }}>{candidature.offre.titre}</strong>
                        <span className={`status-pill ${statut.className}`}>{statut.label}</span>
                      </div>
                      <p className="texte-secondaire" style={{ margin: "10px 0 0" }}>
                        {candidature.entreprise.nom} • {candidature.offre.localisation}
                      </p>
                    </div>

                    {candidature.statut === "interview_scheduled" ? (
                      <ButtonLink href="/candidat/entretiens">Open interview</ButtonLink>
                    ) : (
                      <ButtonLink href="/offres" variant="secondary">View jobs</ButtonLink>
                    )}
                  </div>

                  <div className="details-grid">
                    <div className="detail-box">
                      <strong>Applied on</strong>
                      <p>{formaterDate(candidature.date_postulation)}</p>
                    </div>
                    <div className="detail-box">
                      <strong>Role type</strong>
                      <p>{candidature.offre.type_poste}</p>
                    </div>
                    <div className="detail-box">
                      <strong>Status</strong>
                      <p>{statut.summary}</p>
                    </div>
                    <div className="detail-box">
                      <strong>Assessment score</strong>
                      <p>{typeof candidature.score_test === "number" ? `${candidature.score_test}/100` : "Not available"}</p>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MesCandidaturesPageProtegee() {
  return (
    <RouteProtegee rolesAutorises={["candidat"]}>
      <MesCandidaturesPage />
    </RouteProtegee>
  );
}
