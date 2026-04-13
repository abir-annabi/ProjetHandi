"use client";

import { type FormEvent, useEffect, useEffectEvent, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, LoadingState, PageHeader } from "@/components/ui/layout";
import { useAuth } from "@/hooks/useAuth";
import { authenticatedFetch } from "@/lib/auth-utils";
import { construireUrlApi } from "@/lib/config";

interface OffreEmploi {
  id_offre: string;
  titre: string;
  description: string;
  localisation: string;
  type_poste: string;
  salaire_min: number;
  salaire_max: number;
  competences_requises?: string;
  experience_requise?: string;
  niveau_etude?: string;
  statut: string;
  date_limite?: string;
  created_at: string;
  candidatures_count: number;
  vues_count: number;
  nom_entreprise?: string;
}

type CandidatureOffreItem = {
  id_offre?: string;
  idOffre?: string;
  candidature?: {
    id_offre?: string;
  };
  offre?: {
    id_offre?: string;
    id?: string;
  };
};

type FavoriItem = {
  id_offre?: string;
};

export default function OffresPage() {
  const [offres, setOffres] = useState<OffreEmploi[]>([]);
  const [offresFiltered, setOffresFiltered] = useState<OffreEmploi[]>([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [filtres, setFiltres] = useState({
    titre: "",
    localisation: "",
    type_poste: "",
    accessibilite_handicap: true,
  });
  const [favoris, setFavoris] = useState<Set<string>>(new Set());
  const [candidatures, setCandidatures] = useState<Set<string>>(new Set());
  const [offreEnDetails, setOffreEnDetails] = useState<OffreEmploi | null>(null);
  const [offreSelectionnee, setOffreSelectionnee] = useState<OffreEmploi | null>(null);
  const [lettreMotivation, setLettreMotivation] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [envoiCandidature, setEnvoiCandidature] = useState(false);
  const [erreurCandidature, setErreurCandidature] = useState<string | null>(null);
  const { utilisateur } = useAuth();

  useEffect(() => {
    chargerOffresPubliques();
    chargerFavoris();
    chargerMesCandidatures();
  }, [utilisateur]);

  useEffect(() => {
    let filtered = offres;

    if (filtres.titre) {
      filtered = filtered.filter((o) => o.titre.toLowerCase().includes(filtres.titre.toLowerCase()));
    }
    if (filtres.localisation) {
      filtered = filtered.filter((o) => o.localisation.toLowerCase().includes(filtres.localisation.toLowerCase()));
    }
    if (filtres.type_poste) {
      filtered = filtered.filter((o) => o.type_poste.toLowerCase() === filtres.type_poste.toLowerCase());
    }

    filtered = filtered.filter((o) => o.statut === "active");
    setOffresFiltered(filtered);
  }, [offres, filtres]);

  const reinitialiserFiltres = () =>
    setFiltres({ titre: "", localisation: "", type_poste: "", accessibilite_handicap: true });

  const chargerFavoris = useEffectEvent(async () => {
    try {
      if (!utilisateur || utilisateur.role !== "candidat") return;
      const res = await authenticatedFetch(construireUrlApi("/api/favoris"));
      if (!res.ok) return;
      const data = await res.json();
      const donnees = Array.isArray(data.donnees) ? (data.donnees as FavoriItem[]) : [];
      setFavoris(new Set(donnees.map((f) => f.id_offre).filter((id): id is string => typeof id === "string" && id.length > 0)));
    } catch {}
  });

  const chargerMesCandidatures = useEffectEvent(async () => {
    try {
      if (!utilisateur || utilisateur.role !== "candidat") return;
      const res = await authenticatedFetch(construireUrlApi("/api/candidatures/mes-candidatures"));
      if (!res.ok) return;
      const data = await res.json();
      const donnees = Array.isArray(data.donnees) ? (data.donnees as CandidatureOffreItem[]) : [];
      const ids = new Set(
        donnees
          .map(
            (item) =>
              item.id_offre ??
              item.candidature?.id_offre ??
              item.offre?.id_offre ??
              item.offre?.id ??
              item.idOffre,
          )
          .filter((id): id is string => typeof id === "string" && id.length > 0),
      );
      setCandidatures(ids);
    } catch {}
  });

  const chargerOffresPubliques = useEffectEvent(async () => {
    setLoading(true);
    setErreur(null);

    try {
      const response = await fetch(construireUrlApi("/api/offres/publiques"), {
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const data = await response.json();
        setOffres(data.donnees?.offres || []);
      } else {
        await chargerOffresDepuisAPIEntreprise();
      }
    } catch {
      await chargerOffresDepuisAPIEntreprise();
    } finally {
      setLoading(false);
    }
  });

  const chargerOffresDepuisAPIEntreprise = async () => {
    try {
      const response = await fetch(construireUrlApi("/api/entreprise/offres"), {
        headers: { "Content-Type": "application/json" },
      });
      if (response.ok) {
        const data = await response.json();
        setOffres(data.donnees?.offres || []);
      } else {
        setErreur("Impossible de charger les offres.");
      }
    } catch {
      setErreur("Impossible de charger les offres.");
    }
  };

  const toggleFavori = async (idOffre: string) => {
    setInfo(null);
    if (!utilisateur || utilisateur.role !== "candidat") {
      setErreur("Connectez-vous en tant que candidat pour gerer vos favoris.");
      return;
    }

    try {
      const estFavori = favoris.has(idOffre);
      const res = await authenticatedFetch(construireUrlApi(`/api/favoris/${idOffre}`), {
        method: estFavori ? "DELETE" : "POST",
      });

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.message || "Impossible de mettre a jour le favori");
      }

      const next = new Set(favoris);
      if (estFavori) {
        next.delete(idOffre);
      } else {
        next.add(idOffre);
      }
      setFavoris(next);
    } catch (error: unknown) {
      setErreur(error instanceof Error ? error.message : "Impossible de mettre a jour le favori");
    }
  };

  const reinitialiserFormulaireCandidature = () => {
    setOffreSelectionnee(null);
    setLettreMotivation("");
    setCvFile(null);
    setErreurCandidature(null);
  };

  const ouvrirDetailsOffre = (offre: OffreEmploi) => {
    setErreur(null);
    setInfo(null);
    setOffreEnDetails(offre);
  };

  const fermerDetailsOffre = () => {
    setOffreEnDetails(null);
  };

  const ouvrirFormulaireCandidature = (offre: OffreEmploi) => {
    setErreur(null);
    setInfo(null);
    setErreurCandidature(null);

    if (!utilisateur || utilisateur.role !== "candidat") {
      setErreur("Connectez-vous en tant que candidat pour postuler.");
      return;
    }

    if (candidatures.has(offre.id_offre)) {
      setInfo("Vous avez deja postule a cette offre.");
      return;
    }

    setOffreSelectionnee(offre);
  };

  const ouvrirFormulaireDepuisDetails = (offre: OffreEmploi) => {
    fermerDetailsOffre();
    ouvrirFormulaireCandidature(offre);
  };

  const fermerFormulaireCandidature = () => {
    if (envoiCandidature) {
      return;
    }
    reinitialiserFormulaireCandidature();
  };

  const postuler = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErreur(null);
    setInfo(null);
    setErreurCandidature(null);

    if (!offreSelectionnee) {
      return;
    }

    if (!cvFile) {
      setErreurCandidature("Please attach your CV before sending the application.");
      return;
    }

    setEnvoiCandidature(true);

    try {
      const lettre = lettreMotivation.trim();
      const formData = new FormData();
      formData.append("id_offre", offreSelectionnee.id_offre);
      formData.append("cv", cvFile);
      if (lettre) {
        formData.append("lettre_motivation", lettre);
      }

      const res = await authenticatedFetch(construireUrlApi("/api/candidatures"), {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setInfo(data.message || "Candidature envoyee.");
        setCandidatures((prev) => new Set(prev).add(offreSelectionnee.id_offre));
        reinitialiserFormulaireCandidature();
        return;
      }

      if (res.status === 409) {
        setInfo(data.message || "Vous avez deja postule a cette offre.");
        setCandidatures((prev) => new Set(prev).add(offreSelectionnee.id_offre));
        reinitialiserFormulaireCandidature();
        return;
      }

      setErreurCandidature(data.message || "Erreur candidature");
    } catch (error: unknown) {
      setErreurCandidature(error instanceof Error ? error.message : "Erreur candidature");
    } finally {
      setEnvoiCandidature(false);
    }
  };

  const contenu = (
    <div className="app-page">
      <PageHeader
        badge="Job board"
        title="Find roles that fit your profile."
        description="Search inclusive opportunities, compare roles more comfortably, and apply with less friction."
        actions={<Button variant="secondary" onClick={reinitialiserFiltres}>Reset filters</Button>}
      />

      {erreur ? <div className="message message-erreur">{erreur}</div> : null}
      {info ? <div className="message message-info">{info}</div> : null}

      <Card padding="lg">
        <div className="stack-lg">
          <div>
            <h2 style={{ margin: 0, fontSize: "1.3rem", fontFamily: "var(--app-heading)" }}>Filter roles</h2>
            <p className="texte-secondaire" style={{ margin: "10px 0 0" }}>
              {offresFiltered.length} role(s) found across {offres.length} published opportunities.
            </p>
          </div>

          <div className="filters-grid">
            <input
              type="text"
              placeholder="Role title"
              value={filtres.titre}
              onChange={(e) => setFiltres({ ...filtres, titre: e.target.value })}
              className="champ"
            />
            <input
              type="text"
              placeholder="Location"
              value={filtres.localisation}
              onChange={(e) => setFiltres({ ...filtres, localisation: e.target.value })}
              className="champ"
            />
            <select
              value={filtres.type_poste}
              onChange={(e) => setFiltres({ ...filtres, type_poste: e.target.value })}
              className="champ-select"
            >
              <option value="">All contract types</option>
              <option value="cdi">CDI</option>
              <option value="cdd">CDD</option>
              <option value="stage">Stage</option>
              <option value="freelance">Freelance</option>
            </select>
            <Button onClick={reinitialiserFiltres} variant="ghost">
              Clear filters
            </Button>
          </div>
        </div>
      </Card>

      {offresFiltered.length === 0 ? (
        <EmptyState
          title={offres.length === 0 ? "No jobs available yet" : "No role matches your current filters"}
          description={
            offres.length === 0
              ? "Companies have not published any opportunities yet."
              : "Try broadening your search to surface more relevant roles."
          }
          action={offres.length > 0 ? <Button onClick={reinitialiserFiltres}>Show all roles</Button> : undefined}
        />
      ) : (
        <div className="surface-grid surface-grid-3">
          {offresFiltered.map((offre) => (
            <Card key={offre.id_offre} interactive padding="lg">
              <div className="stack-lg">
                <div>
                  <div className="page-header-actions" style={{ justifyContent: "space-between" }}>
                    <p className="badge">{offre.type_poste.toUpperCase()}</p>
                    <span className={offre.statut === "active" ? "pill pill-green" : "pill pill-neutral"}>
                      {offre.statut === "active" ? "Active" : "Paused"}
                    </span>
                  </div>
                  <h2 style={{ margin: 0, fontSize: "1.35rem", fontFamily: "var(--app-heading)" }}>{offre.titre}</h2>
                  <p className="texte-secondaire" style={{ margin: "10px 0 0" }}>
                    {offre.nom_entreprise || "Company"} - {offre.localisation}
                  </p>
                  <p style={{ margin: "12px 0 0", color: "var(--app-primary)", fontWeight: 700 }}>
                    {offre.salaire_min.toLocaleString()} - {offre.salaire_max.toLocaleString()} EUR
                  </p>
                </div>

                <p className="texte-secondaire" style={{ margin: 0 }}>{offre.description}</p>

                <div className="surface-grid surface-grid-2">
                  {offre.competences_requises ? <span className="pill pill-blue">{offre.competences_requises}</span> : null}
                  {offre.experience_requise ? <span className="pill pill-neutral">{offre.experience_requise}</span> : null}
                </div>

                <div className="page-header-actions" style={{ justifyContent: "space-between" }}>
                  <span className="texte-secondaire">{offre.candidatures_count} applications</span>
                  <span className="texte-secondaire">{offre.vues_count} views</span>
                </div>

                <div className="page-header-actions">
                  <Button variant="secondary" onClick={() => ouvrirDetailsOffre(offre)}>
                    View details
                  </Button>
                  <Button onClick={() => ouvrirFormulaireCandidature(offre)} disabled={candidatures.has(offre.id_offre)}>
                    {candidatures.has(offre.id_offre) ? "Already applied" : "Apply now"}
                  </Button>
                </div>

                {utilisateur?.role === "candidat" ? (
                  <Button
                    onClick={() => toggleFavori(offre.id_offre)}
                    variant={favoris.has(offre.id_offre) ? "danger" : "ghost"}
                  >
                    {favoris.has(offre.id_offre) ? "Remove favorite" : "Save favorite"}
                  </Button>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      )}

      {offreSelectionnee ? (
        <div
          aria-labelledby="application-modal-title"
          aria-modal="true"
          role="dialog"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            display: "grid",
            placeItems: "center",
            padding: "24px",
            background: "rgba(15, 23, 42, 0.52)",
            backdropFilter: "blur(6px)",
          }}
          onClick={fermerFormulaireCandidature}
        >
          <Card
            padding="lg"
            style={{ width: "min(100%, 760px)", maxHeight: "min(90vh, 820px)", overflowY: "auto" }}
            onClick={(event) => event.stopPropagation()}
          >
            <form className="stack-lg" onSubmit={postuler}>
              <div className="page-header-actions" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p className="badge" style={{ marginBottom: "12px" }}>
                    Application
                  </p>
                  <h2 id="application-modal-title" style={{ margin: 0, fontSize: "1.45rem", fontFamily: "var(--app-heading)" }}>
                    Apply to {offreSelectionnee.titre}
                  </h2>
                  <p className="texte-secondaire" style={{ margin: "10px 0 0" }}>
                    Review the role details and send an application through the live candidature API.
                  </p>
                </div>
                <Button variant="ghost" onClick={fermerFormulaireCandidature} disabled={envoiCandidature}>
                  Close
                </Button>
              </div>

              <Card tone="accent" padding="md">
                <div style={{ display: "grid", gap: "12px" }}>
                  <h3 style={{ margin: 0, fontSize: "1.1rem", fontFamily: "var(--app-heading)" }}>
                    {offreSelectionnee.nom_entreprise || "Company"}
                  </h3>
                  <p className="texte-secondaire" style={{ margin: 0 }}>
                    {offreSelectionnee.localisation} - {offreSelectionnee.type_poste.toUpperCase()}
                  </p>
                  <p style={{ margin: 0, color: "var(--app-primary)", fontWeight: 700 }}>
                    {offreSelectionnee.salaire_min.toLocaleString()} - {offreSelectionnee.salaire_max.toLocaleString()} EUR
                  </p>
                  <p className="texte-secondaire" style={{ margin: 0 }}>
                    {offreSelectionnee.description}
                  </p>
                </div>
              </Card>

              <div style={{ display: "grid", gap: "10px" }}>
                <label htmlFor="application-cv" style={{ fontWeight: 700 }}>
                  CV attachment
                </label>
                <input
                  id="application-cv"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(event) => setCvFile(event.target.files?.[0] || null)}
                  className="champ"
                  disabled={envoiCandidature}
                  required
                />
                <p className="texte-secondaire" style={{ margin: 0 }}>
                  Required. Accepted formats: PDF, DOC, DOCX.
                </p>
              </div>

              <div style={{ display: "grid", gap: "10px" }}>
                <label htmlFor="lettre-motivation" style={{ fontWeight: 700 }}>
                  Motivation note
                </label>
                <textarea
                  id="lettre-motivation"
                  value={lettreMotivation}
                  onChange={(event) => setLettreMotivation(event.target.value)}
                  placeholder="Share the skills, experience, or accommodations that make this role a good fit."
                  className="champ"
                  rows={8}
                  maxLength={2000}
                  disabled={envoiCandidature}
                  style={{ minHeight: "220px", resize: "vertical" }}
                />
                <p className="texte-secondaire" style={{ margin: 0 }}>
                  Optional, but recommended. {lettreMotivation.length}/2000 characters.
                </p>
              </div>

              {erreurCandidature ? <div className="message message-erreur">{erreurCandidature}</div> : null}

              <div className="page-header-actions" style={{ justifyContent: "flex-end" }}>
                <Button variant="secondary" onClick={fermerFormulaireCandidature} disabled={envoiCandidature}>
                  Cancel
                </Button>
                <Button type="submit" disabled={envoiCandidature}>
                  {envoiCandidature ? "Sending..." : "Send application"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}

      {offreEnDetails ? (
        <div
          aria-labelledby="job-details-modal-title"
          aria-modal="true"
          role="dialog"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 49,
            display: "grid",
            placeItems: "center",
            padding: "24px",
            background: "rgba(15, 23, 42, 0.52)",
            backdropFilter: "blur(6px)",
          }}
          onClick={fermerDetailsOffre}
        >
          <Card
            padding="lg"
            style={{ width: "min(100%, 820px)", maxHeight: "min(90vh, 860px)", overflowY: "auto" }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="stack-lg">
              <div className="page-header-actions" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p className="badge" style={{ marginBottom: "12px" }}>
                    Role details
                  </p>
                  <h2 id="job-details-modal-title" style={{ margin: 0, fontSize: "1.45rem", fontFamily: "var(--app-heading)" }}>
                    {offreEnDetails.titre}
                  </h2>
                  <p className="texte-secondaire" style={{ margin: "10px 0 0" }}>
                    {offreEnDetails.nom_entreprise || "Company"} - {offreEnDetails.localisation}
                  </p>
                </div>
                <Button variant="ghost" onClick={fermerDetailsOffre}>
                  Close
                </Button>
              </div>

              <Card tone="accent" padding="md">
                <div className="details-grid">
                  <div className="detail-box">
                    <strong>Contract type</strong>
                    <p>{offreEnDetails.type_poste.toUpperCase()}</p>
                  </div>
                  <div className="detail-box">
                    <strong>Salary range</strong>
                    <p>
                      {offreEnDetails.salaire_min.toLocaleString()} - {offreEnDetails.salaire_max.toLocaleString()} EUR
                    </p>
                  </div>
                  <div className="detail-box">
                    <strong>Applications</strong>
                    <p>{offreEnDetails.candidatures_count}</p>
                  </div>
                  <div className="detail-box">
                    <strong>Views</strong>
                    <p>{offreEnDetails.vues_count}</p>
                  </div>
                </div>
              </Card>

              <div className="detail-box">
                <strong>Description</strong>
                <p>{offreEnDetails.description}</p>
              </div>

              <div className="details-grid">
                <div className="detail-box">
                  <strong>Required skills</strong>
                  <p>{offreEnDetails.competences_requises || "Not specified"}</p>
                </div>
                <div className="detail-box">
                  <strong>Experience</strong>
                  <p>{offreEnDetails.experience_requise || "Not specified"}</p>
                </div>
                <div className="detail-box">
                  <strong>Education</strong>
                  <p>{offreEnDetails.niveau_etude || "Not specified"}</p>
                </div>
                <div className="detail-box">
                  <strong>Deadline</strong>
                  <p>{offreEnDetails.date_limite ? new Date(offreEnDetails.date_limite).toLocaleDateString() : "Open until filled"}</p>
                </div>
              </div>

              <div className="page-header-actions" style={{ justifyContent: "flex-end" }}>
                <Button variant="secondary" onClick={fermerDetailsOffre}>
                  Close
                </Button>
                <Button
                  onClick={() => ouvrirFormulaireDepuisDetails(offreEnDetails)}
                  disabled={candidatures.has(offreEnDetails.id_offre)}
                >
                  {candidatures.has(offreEnDetails.id_offre) ? "Already applied" : "Apply now"}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );

  if (loading) {
    return utilisateur ? (
      <AppShell utilisateur={utilisateur}>
        <LoadingState title="Loading roles" description="Collecting the latest opportunities for the refreshed job board." />
      </AppShell>
    ) : (
      <main className="page-centree section-page app-theme">
        <LoadingState title="Loading roles" description="Collecting the latest opportunities for the refreshed job board." />
      </main>
    );
  }

  return utilisateur ? <AppShell utilisateur={utilisateur}>{contenu}</AppShell> : <main className="page-centree section-page app-theme">{contenu}</main>;
}
