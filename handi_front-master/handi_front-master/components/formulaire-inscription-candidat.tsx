"use client";

import { FormEvent, useState } from "react";
import { construireUrlApi } from "@/lib/config";

const genreOptions = [
  { value: "homme", label: "Male" },
  { value: "femme", label: "Female" },
];

const etatInitial = {
  nom: "",
  email: "",
  telephone: "",
  mdp: "",
  addresse: "",
  genre: "homme",
  type_handicap: "",
  num_carte_handicap: "",
  date_expiration_carte_handicap: "",
  niveau_academique: "",
  description: "",
  secteur: "",
  type_licence: "",
  preference_communication: "",
  age: "",
};

export function FormulaireInscriptionCandidat() {
  const [formulaire, setFormulaire] = useState(etatInitial);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  const soumettre = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChargement(true);
    setMessage(null);
    setErreur(null);

    // Validation de la date d'expiration
    if (formulaire.date_expiration_carte_handicap) {
      const dateExpiration = new Date(formulaire.date_expiration_carte_handicap);
      const aujourdhui = new Date();
      aujourdhui.setHours(0, 0, 0, 0);
      
      if (dateExpiration < aujourdhui) {
        setErreur("The disability card expiration date cannot be in the past.");
        setChargement(false);
        return;
      }
    }

    try {
      const reponse = await fetch(construireUrlApi("/api/auth/inscription/candidat"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formulaire,
          age: Number(formulaire.age),
        }),
      });

      const resultat = await reponse.json();

      if (!reponse.ok) {
        throw new Error(resultat.message ?? "Unable to submit request.");
      }

      setMessage(resultat.message);
      setFormulaire(etatInitial);
    } catch (cause) {
      setErreur(cause instanceof Error ? cause.message : "An error occurred.");
    } finally {
      setChargement(false);
    }
  };

  return (
    <form className="bloc-principal" onSubmit={soumettre}>
      <div className="grille-formulaire">
        <Champ label="Name" valeur={formulaire.nom} onChange={(nom) => setFormulaire({ ...formulaire, nom })} />
        <Champ label="Email" type="email" valeur={formulaire.email} onChange={(email) => setFormulaire({ ...formulaire, email })} />
        <Champ label="Phone" valeur={formulaire.telephone} onChange={(telephone) => setFormulaire({ ...formulaire, telephone })} />
        <Champ label="Password" type="password" valeur={formulaire.mdp} onChange={(mdp) => setFormulaire({ ...formulaire, mdp })} />
        <Champ label="Address" valeur={formulaire.addresse} onChange={(addresse) => setFormulaire({ ...formulaire, addresse })} />
        <div className="groupe-champ">
          <label htmlFor="genre">Gender</label>
          <select
            id="genre"
            className="champ-select"
            value={formulaire.genre}
            onChange={(event) => setFormulaire({ ...formulaire, genre: event.target.value })}
          >
            {genreOptions.map((genre) => (
              <option key={genre.value} value={genre.value}>
                {genre.label}
              </option>
            ))}
          </select>
        </div>
        <Champ label="Disability Type" valeur={formulaire.type_handicap} onChange={(type_handicap) => setFormulaire({ ...formulaire, type_handicap })} />
        <Champ label="Disability Card Number" valeur={formulaire.num_carte_handicap} onChange={(num_carte_handicap) => setFormulaire({ ...formulaire, num_carte_handicap })} />
        <Champ 
          label="Card Expiration Date" 
          type="date" 
          valeur={formulaire.date_expiration_carte_handicap} 
          onChange={(date_expiration_carte_handicap) => setFormulaire({ ...formulaire, date_expiration_carte_handicap })}
          min={new Date().toISOString().split('T')[0]}
        />
        <Champ label="Academic Level" valeur={formulaire.niveau_academique} onChange={(niveau_academique) => setFormulaire({ ...formulaire, niveau_academique })} />
        <Champ label="Sector" valeur={formulaire.secteur} onChange={(secteur) => setFormulaire({ ...formulaire, secteur })} />
        <Champ label="License Type" valeur={formulaire.type_licence} onChange={(type_licence) => setFormulaire({ ...formulaire, type_licence })} />
        <Champ label="Communication Preference" valeur={formulaire.preference_communication} onChange={(preference_communication) => setFormulaire({ ...formulaire, preference_communication })} />
        <Champ label="Age" type="number" valeur={formulaire.age} onChange={(age) => setFormulaire({ ...formulaire, age })} />
        <div className="groupe-champ" style={{ gridColumn: "1 / -1" }}>
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            className="champ-zone"
            value={formulaire.description}
            onChange={(event) => setFormulaire({ ...formulaire, description: event.target.value })}
          />
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
        <button className="bouton-primaire" disabled={chargement} type="submit">
          {chargement ? "Submitting..." : "Submit Application"}
        </button>
      </div>

      {message ? <p className="message message-info">{message}</p> : null}
      {erreur ? <p className="message message-erreur">{erreur}</p> : null}
    </form>
  );
}

function Champ({
  label,
  valeur,
  onChange,
  type = "text",
  min,
  max,
}: {
  label: string;
  valeur: string;
  onChange: (valeur: string) => void;
  type?: string;
  min?: string;
  max?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className="groupe-champ">
      <label htmlFor={id}>{label}</label>
      <input 
        id={id} 
        className="champ" 
        type={type} 
        value={valeur} 
        onChange={(event) => onChange(event.target.value)} 
        required 
        min={min}
        max={max}
      />
    </div>
  );
}
