"use client";

import { useEffect, useMemo, useState } from "react";
import { construireUrlApi } from "@/lib/config";
import { UtilisateurConnecte } from "@/types/api";

interface ProfilCandidatProps {
  utilisateur: UtilisateurConnecte;
}

interface ProfilCandidatData {
  nom: string;
  email: string;
  telephone: string;
  addresse: string;
  competences: string[];
  experience: string;
  formation: string;
  handicap: string;
  cv_url?: string;
  disponibilite: string;
  salaire_souhaite: string;
  preferences_accessibilite: string[];
  visibilite: { email?: boolean; telephone?: boolean; handicap?: boolean };
  carte_handicap_url?: string;
  video_cv_url?: string;
  photo_profil_url?: string;
}

const PREFERENCES = [
  "Keyboard navigation",
  "High contrast",
  "Speech synthesis",
  "Captions",
  "Large font size",
  "Voice commands",
];

const VISIBILITY_FIELDS = [
  { key: "email", label: "Show my email to recruiters" },
  { key: "telephone", label: "Show my phone number to recruiters" },
  { key: "handicap", label: "Show details about my disability" },
] as const;

export function ProfilCandidat({ utilisateur }: ProfilCandidatProps) {
  const [profil, setProfil] = useState<ProfilCandidatData>({
    nom: utilisateur.nom || "",
    email: utilisateur.email || "",
    telephone: "",
    addresse: "",
    competences: [],
    experience: "",
    formation: "",
    handicap: "",
    disponibilite: "Immediate",
    salaire_souhaite: "",
    preferences_accessibilite: [],
    visibilite: {},
    carte_handicap_url: "",
    video_cv_url: "",
    photo_profil_url: "",
  });

  const [nouvelleCompetence, setNouvelleCompetence] = useState("");
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [modeEdition, setModeEdition] = useState(false);
  const [carteFile, setCarteFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoPersistedValue, setPhotoPersistedValue] = useState<string>("");

  useEffect(() => {
    void chargerProfil();
  }, []);

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview(null);
      setPhotoPersistedValue("");
      return;
    }

    const objectUrl = URL.createObjectURL(photoFile);
    setPhotoPreview(objectUrl);

    void convertirPhotoPourSauvegarde(photoFile)
      .then((resultat) => setPhotoPersistedValue(resultat))
      .catch(() => setPhotoPersistedValue(""));

    return () => URL.revokeObjectURL(objectUrl);
  }, [photoFile]);

  const token = () => localStorage.getItem("token_auth");

  const chargerProfil = async () => {
    try {
      const response = await fetch(construireUrlApi(`/api/candidats/profil/${utilisateur.id_utilisateur}`), {
        headers: {
          Authorization: `Bearer ${token()}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.donnees) {
          setProfil((prev) => ({ ...prev, ...data.donnees }));
        }
      }
    } catch (cause: unknown) {
      setErreur(cause instanceof Error ? cause.message : "Unable to load your profile.");
    }
  };

  const sauvegarderProfil = async () => {
    setMessage(null);
    setErreur(null);
    setChargement(true);

    try {
      const response = await fetch(construireUrlApi("/api/candidats/profil"), {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...profil,
          photo_profil_url: photoPersistedValue || profil.photo_profil_url || "",
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save your profile.");
      }

      await chargerProfil();
      setMessage("Profile updated.");
      setModeEdition(false);
      setPhotoFile(null);
      setPhotoPersistedValue("");
    } catch (cause: unknown) {
      setErreur(cause instanceof Error ? cause.message : "Unable to save your profile.");
    } finally {
      setChargement(false);
    }
  };

  const envoyerDocuments = async () => {
    if (!carteFile && !videoFile) {
      setErreur("Add a disability card or a video CV before uploading.");
      return;
    }

    setErreur(null);
    const fd = new FormData();
    if (carteFile) fd.append("carte", carteFile);
    if (videoFile) fd.append("video", videoFile);

    try {
      const response = await fetch(construireUrlApi("/api/candidats/profil/documents"), {
        method: "POST",
        headers: { Authorization: `Bearer ${token()}` },
        body: fd,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to upload documents.");
      }

      setMessage("Documents uploaded.");
      setCarteFile(null);
      setVideoFile(null);
      await chargerProfil();
    } catch (cause: unknown) {
      setErreur(cause instanceof Error ? cause.message : "Unable to upload documents.");
    }
  };

  const ajouterCompetence = () => {
    const competence = nouvelleCompetence.trim();
    if (!competence || profil.competences.includes(competence)) return;

    setProfil((prev) => ({ ...prev, competences: [...prev.competences, competence] }));
    setNouvelleCompetence("");
  };

  const retirerCompetence = (competence: string) =>
    setProfil((prev) => ({
      ...prev,
      competences: prev.competences.filter((item) => item !== competence),
    }));

  const togglePref = (preference: string) => {
    setProfil((prev) => {
      const existe = prev.preferences_accessibilite.includes(preference);
      return {
        ...prev,
        preferences_accessibilite: existe
          ? prev.preferences_accessibilite.filter((item) => item !== preference)
          : [...prev.preferences_accessibilite, preference],
      };
    });
  };

  const toggleVisibilite = (field: keyof ProfilCandidatData["visibilite"]) => {
    setProfil((prev) => ({
      ...prev,
      visibilite: { ...prev.visibilite, [field]: !prev.visibilite[field] },
    }));
  };

  const documents = useMemo(
    () => [
      { label: "CV", value: profil.cv_url ? "Available" : "Not uploaded yet", accent: !!profil.cv_url },
      { label: "Disability card", value: profil.carte_handicap_url ? "Uploaded" : "Not uploaded yet", accent: !!profil.carte_handicap_url },
      { label: "Video CV", value: profil.video_cv_url ? "Uploaded" : "Not uploaded yet", accent: !!profil.video_cv_url },
      {
        label: "Candidate picture",
        value: photoFile ? photoFile.name : profil.photo_profil_url ? "Uploaded" : "Not uploaded yet",
        accent: !!photoFile || !!profil.photo_profil_url,
      },
    ],
    [photoFile, profil.carte_handicap_url, profil.cv_url, profil.photo_profil_url, profil.video_cv_url],
  );

  const initials = profil.nom
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  const completionPercent = Math.round(
    ([
      profil.nom,
      profil.email,
      profil.telephone,
      profil.addresse,
      profil.experience,
      profil.formation,
      profil.handicap,
      profil.salaire_souhaite,
    ].filter((value) => value && value.trim().length > 0).length /
      8) *
      100,
  );

  const resolvedPhotoSource =
    photoPreview ||
    (profil.photo_profil_url
      ? profil.photo_profil_url.startsWith("data:")
        ? profil.photo_profil_url
        : construireUrlApi(profil.photo_profil_url)
      : null);

  return (
    <section className="candidate-profile-medical">
      <div className="candidate-profile-topbar">
        <div>
          <p className="candidate-profile-kicker">Candidate profile</p>
          <h2>Personal profile</h2>
        </div>
        <div className="candidate-profile-actions">
          <button
            type="button"
            className="candidate-profile-button candidate-profile-button-secondary"
            onClick={() => setModeEdition((current) => !current)}
          >
            {modeEdition ? "Exit editing" : "Edit"}
          </button>
          <button
            type="button"
            className="candidate-profile-button candidate-profile-button-primary"
            onClick={sauvegarderProfil}
            disabled={chargement}
          >
            {chargement ? "Saving..." : "Save profile"}
          </button>
        </div>
      </div>

      {message ? <div className="message message-info">{message}</div> : null}
      {erreur ? <div className="message message-erreur">{erreur}</div> : null}

      <div className="candidate-profile-layout">
        <aside className="candidate-profile-sidebar">
          <article className="candidate-profile-card candidate-profile-identity">
            <div className="candidate-profile-photo-shell">
              {resolvedPhotoSource ? (
                <img src={resolvedPhotoSource} alt="Candidate preview" className="candidate-profile-photo" />
              ) : (
                <div className="candidate-profile-photo-fallback">{initials || "C"}</div>
              )}
            </div>

            <div className="candidate-profile-identity-copy">
              <strong>{profil.nom || "Candidate name"}</strong>
              <span>{profil.email || "candidate@email.com"}</span>
              <span>{profil.telephone || "Phone not provided"}</span>
            </div>

            <label className="candidate-profile-upload">
              <span>Add profile picture</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={(event) => setPhotoFile(event.target.files?.[0] || null)}
              />
            </label>
            <p className="candidate-profile-upload-note">
              The picture area is ready here with local preview. I can connect it to backend storage next if you want.
            </p>
          </article>

          <article className="candidate-profile-card candidate-profile-quickfacts">
            <div className="candidate-profile-card-head">
              <strong>Profile summary</strong>
            </div>
            <div className="candidate-profile-quickfact-list">
              <div className="candidate-profile-quickfact">
                <span>Completion</span>
                <strong>{completionPercent}%</strong>
              </div>
              <div className="candidate-profile-quickfact">
                <span>Availability</span>
                <strong>{profil.disponibilite || "Not provided"}</strong>
              </div>
              <div className="candidate-profile-quickfact">
                <span>Documents ready</span>
                <strong>{documents.filter((item) => item.accent).length}/4</strong>
              </div>
              <div className="candidate-profile-quickfact">
                <span>Expected salary</span>
                <strong>{profil.salaire_souhaite || "Not provided"}</strong>
              </div>
            </div>
          </article>
        </aside>

        <div className="candidate-profile-content">
          <article className="candidate-profile-card candidate-profile-section">
            <div className="candidate-profile-card-head">
              <strong>General information</strong>
            </div>
            <div className="candidate-profile-info-grid">
              <InfoField label="Name" value={profil.nom} edit={modeEdition} onChange={(value) => setProfil({ ...profil, nom: value })} />
              <InfoField label="Email" value={profil.email} edit={modeEdition} onChange={(value) => setProfil({ ...profil, email: value })} />
              <InfoField label="Phone" value={profil.telephone} edit={modeEdition} onChange={(value) => setProfil({ ...profil, telephone: value })} />
              <InfoField label="Address" value={profil.addresse} edit={modeEdition} onChange={(value) => setProfil({ ...profil, addresse: value })} />
              <InfoField label="Availability" value={profil.disponibilite} edit={modeEdition} onChange={(value) => setProfil({ ...profil, disponibilite: value })} />
              <InfoField label="Expected salary" value={profil.salaire_souhaite} edit={modeEdition} onChange={(value) => setProfil({ ...profil, salaire_souhaite: value })} />
            </div>
          </article>

          <div className="candidate-profile-two-col">
            <article className="candidate-profile-card candidate-profile-section">
              <div className="candidate-profile-card-head">
                <strong>Support and accessibility</strong>
              </div>
              <div className="candidate-profile-stack">
                <InfoField
                  label="Disability / support needs"
                  value={profil.handicap}
                  edit={modeEdition}
                  onChange={(value) => setProfil({ ...profil, handicap: value })}
                  textarea
                />

                <div>
                  <span className="candidate-profile-label">Accessibility preferences</span>
                  <div className="candidate-profile-chip-grid">
                    {PREFERENCES.map((preference) => {
                      const active = profil.preferences_accessibilite.includes(preference);
                      return (
                        <button
                          key={preference}
                          type="button"
                          className={`candidate-profile-chip ${active ? "candidate-profile-chip-active" : ""}`}
                          onClick={() => modeEdition && togglePref(preference)}
                        >
                          {preference}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="candidate-profile-label">Information visibility</span>
                  <div className="candidate-profile-toggle-list">
                    {VISIBILITY_FIELDS.map((item) => (
                      <label key={item.key} className="candidate-profile-toggle-item">
                        <input
                          type="checkbox"
                          checked={!!profil.visibilite[item.key]}
                          onChange={() => toggleVisibilite(item.key)}
                          disabled={!modeEdition}
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </article>

            <article className="candidate-profile-card candidate-profile-section">
              <div className="candidate-profile-card-head">
                <strong>Files and readiness</strong>
              </div>
              <div className="candidate-profile-file-list">
                {documents.map((item) => (
                  <div key={item.label} className="candidate-profile-file-item">
                    <div>
                      <strong>{item.label}</strong>
                      <span>{item.value}</span>
                    </div>
                    <span className={`candidate-profile-status ${item.accent ? "candidate-profile-status-active" : ""}`}>
                      {item.accent ? "Ready" : "Pending"}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <article className="candidate-profile-card candidate-profile-section">
            <div className="candidate-profile-card-head">
              <strong>Skills and experience</strong>
            </div>
            <div className="candidate-profile-split">
              <div className="candidate-profile-stack">
                <div>
                  <span className="candidate-profile-label">Skills</span>
                  <div className="candidate-profile-skill-entry">
                    <input
                      type="text"
                      value={nouvelleCompetence}
                      onChange={(event) => setNouvelleCompetence(event.target.value)}
                      placeholder="Add a skill"
                      disabled={!modeEdition}
                    />
                    <button type="button" className="candidate-profile-button candidate-profile-button-secondary" onClick={ajouterCompetence} disabled={!modeEdition}>
                      Add
                    </button>
                  </div>
                  <div className="candidate-profile-chip-grid">
                    {profil.competences.map((competence) => (
                      <span key={competence} className="candidate-profile-chip candidate-profile-chip-soft">
                        {competence}
                        {modeEdition ? (
                          <button type="button" onClick={() => retirerCompetence(competence)} aria-label={`Remove ${competence}`}>
                            x
                          </button>
                        ) : null}
                      </span>
                    ))}
                  </div>
                </div>

                <InfoField
                  label="Education"
                  value={profil.formation}
                  edit={modeEdition}
                  onChange={(value) => setProfil({ ...profil, formation: value })}
                  textarea
                />
              </div>

              <InfoField
                label="Experience"
                value={profil.experience}
                edit={modeEdition}
                onChange={(value) => setProfil({ ...profil, experience: value })}
                textarea
              />
            </div>
          </article>

          <article className="candidate-profile-card candidate-profile-section">
            <div className="candidate-profile-card-head">
              <strong>Upload documents</strong>
            </div>
            <div className="candidate-profile-stack">
              <label className="candidate-profile-upload">
                <span>Disability card</span>
                <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(event) => setCarteFile(event.target.files?.[0] || null)} />
              </label>
              <label className="candidate-profile-upload">
                <span>Video CV</span>
                <input type="file" accept="video/*" onChange={(event) => setVideoFile(event.target.files?.[0] || null)} />
              </label>
              <button type="button" className="candidate-profile-button candidate-profile-button-primary" onClick={envoyerDocuments}>
                Upload documents
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

async function convertirPhotoPourSauvegarde(file: File): Promise<string> {
  const dataUrl = await lireFichierEnDataUrl(file);
  const image = await chargerImage(dataUrl);

  const maxSize = 512;
  const ratio = Math.min(1, maxSize / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * ratio));
  const height = Math.max(1, Math.round(image.height * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    return dataUrl;
  }

  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

function lireFichierEnDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function chargerImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to load selected image."));
    image.src = src;
  });
}

function InfoField({
  label,
  value,
  onChange,
  edit,
  textarea,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  edit: boolean;
  textarea?: boolean;
}) {
  return (
    <div className="candidate-profile-field">
      <span className="candidate-profile-label">{label}</span>
      {edit ? (
        textarea ? (
          <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={4} className="candidate-profile-input candidate-profile-input-area" />
        ) : (
          <input type="text" value={value} onChange={(event) => onChange(event.target.value)} className="candidate-profile-input" />
        )
      ) : (
        <p>{value || "Not provided yet"}</p>
      )}
    </div>
  );
}
