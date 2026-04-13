"use client";

import { useEffect, useState } from "react";
import { RouteProtegee } from "@/components/route-protegee";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, LoadingState, PageHeader } from "@/components/ui/layout";
import { authenticatedFetch } from "@/lib/auth-utils";
import { construireUrlApi } from "@/lib/config";

type TestDisponible = {
  id_test: string;
  titre: string;
  description?: string;
  type_test?: string;
  duree_minutes?: number;
  instructions?: string;
  deja_passe?: boolean;
  peut_passer?: boolean;
};

type Resultat = {
  id_resultat: string;
  score_obtenu?: number | string;
  pourcentage?: number | string;
  est_visible?: boolean;
  date_passage?: string;
  temps_passe_minutes?: number;
  test?: {
    id_test?: string;
    titre?: string;
    type_test?: string;
  };
};

export default function TestsPsychologiquesCandidatPage() {
  return (
    <RouteProtegee rolesAutorises={["candidat"]}>
      <CandidateAssessmentsPage />
    </RouteProtegee>
  );
}

function CandidateAssessmentsPage() {
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [testsDisponibles, setTestsDisponibles] = useState<TestDisponible[]>([]);
  const [resultats, setResultats] = useState<Resultat[]>([]);

  const charger = async () => {
    try {
      setLoading(true);
      setErreur(null);

      const [testsRes, resultsRes] = await Promise.all([
        authenticatedFetch(construireUrlApi("/api/tests-psychologiques/candidat/tests-disponibles")),
        authenticatedFetch(construireUrlApi("/api/tests-psychologiques/candidat/mes-resultats")),
      ]);

      const testsData = await testsRes.json().catch(() => ({}));
      const resultsData = await resultsRes.json().catch(() => ({}));

      if (!testsRes.ok && !resultsRes.ok) {
        throw new Error(testsData.message || resultsData.message || "Unable to load assessments.");
      }

      const tests = Array.isArray(testsData?.donnees?.tests) ? testsData.donnees.tests : [];
      const rawResults = Array.isArray(resultsData?.donnees?.resultats) ? resultsData.donnees.resultats : [];

      setTestsDisponibles(tests);
      setResultats(rawResults);
    } catch (error: unknown) {
      setErreur(error instanceof Error ? error.message : "Unable to load assessments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void charger();
  }, []);

  const toggleVisibilite = async (id: string, actuel?: boolean) => {
    try {
      setMessage(null);
      const res = await authenticatedFetch(
        construireUrlApi(`/api/tests-psychologiques/candidat/resultats/${id}/visibilite`),
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ est_visible: !actuel }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Unable to update visibility.");
      setResultats((current) =>
        current.map((item) => (item.id_resultat === id ? { ...item, est_visible: !actuel } : item)),
      );
      setMessage("Visibility updated.");
    } catch (error: unknown) {
      setErreur(error instanceof Error ? error.message : "Unable to update visibility.");
    }
  };

  if (loading) {
    return (
      <main className="page-centree section-page app-theme">
        <LoadingState title="Loading assessments" description="Preparing available tests and your previous results." />
      </main>
    );
  }

  return (
    <div className="app-page">
      <PageHeader
        badge="Assessments"
        title="Available tests and completed results in one place."
        description="Review assigned assessments, completed scores, and recruiter visibility settings without losing context."
        actions={<Button variant="secondary" onClick={charger}>Refresh</Button>}
      />

      {erreur ? <div className="message message-erreur">{erreur}</div> : null}
      {message ? <div className="message message-info">{message}</div> : null}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1fr] gap-6">
        <Card padding="lg">
          <div className="stack-lg">
            <div>
              <p className="badge">Pass tests</p>
              <h2 style={{ margin: 0, fontSize: "1.35rem", fontFamily: "var(--app-heading)" }}>Available assessments</h2>
            </div>

            {testsDisponibles.length === 0 ? (
              <EmptyState title="No available tests right now" description="New assessments will appear here when they are assigned or opened for candidates." />
            ) : (
              <div className="list-stack">
                {testsDisponibles.map((test) => (
                  <Card key={test.id_test} padding="md">
                    <div className="stack-lg">
                      <div>
                        <strong style={{ display: "block", fontSize: "1.05rem" }}>{test.titre}</strong>
                        <p className="texte-secondaire" style={{ margin: "10px 0 0" }}>
                          {test.description || "Assessment available for your profile."}
                        </p>
                      </div>

                      <div className="details-grid">
                        <div className="detail-box">
                          <strong>Type</strong>
                          <p>{test.type_test || "-"}</p>
                        </div>
                        <div className="detail-box">
                          <strong>Duration</strong>
                          <p>{test.duree_minutes ? `${test.duree_minutes} min` : "-"}</p>
                        </div>
                      </div>

                      {test.instructions ? (
                        <div className="detail-box">
                          <strong>Instructions</strong>
                          <p>{test.instructions}</p>
                        </div>
                      ) : null}

                      <div className="page-header-actions">
                        <Button variant={test.peut_passer ? "primary" : "secondary"} disabled>
                          {test.peut_passer ? "Ready to pass" : "Already passed"}
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card padding="lg">
          <div className="stack-lg">
            <div>
              <p className="badge">Results</p>
              <h2 style={{ margin: 0, fontSize: "1.35rem", fontFamily: "var(--app-heading)" }}>Completed assessments</h2>
            </div>

            {resultats.length === 0 ? (
              <EmptyState title="No results yet" description="Once you complete an assessment, the result will appear here." />
            ) : (
              <div className="list-stack">
                {resultats.map((resultat) => (
                  <Card key={resultat.id_resultat} padding="md">
                    <div className="stack-lg">
                      <div className="notification-meta">
                        <div>
                          <strong style={{ display: "block", fontSize: "1.05rem" }}>{resultat.test?.titre || "Assessment"}</strong>
                          <p className="texte-secondaire" style={{ margin: "10px 0 0" }}>
                            {resultat.date_passage ? `Taken on ${new Date(resultat.date_passage).toLocaleDateString("en-US")}` : "Result available"}
                          </p>
                        </div>
                        <span className={`status-pill ${resultat.est_visible ? "message-info" : "message-neutre"}`}>
                          {resultat.est_visible ? "Visible" : "Private"}
                        </span>
                      </div>

                      <div className="details-grid">
                        <div className="detail-box">
                          <strong>Score</strong>
                          <p>
                            {resultat.pourcentage
                              ? `${resultat.pourcentage}%`
                              : resultat.score_obtenu || "-"}
                          </p>
                        </div>
                        <div className="detail-box">
                          <strong>Time spent</strong>
                          <p>{resultat.temps_passe_minutes ? `${resultat.temps_passe_minutes} min` : "-"}</p>
                        </div>
                      </div>

                      <div className="page-header-actions">
                        <Button variant="secondary" onClick={() => void toggleVisibilite(resultat.id_resultat, resultat.est_visible)}>
                          {resultat.est_visible ? "Hide from recruiters" : "Show to recruiters"}
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
