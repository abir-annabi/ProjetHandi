"use client";

import { useEffect, useState, type ReactNode } from "react";
import { construireUrlApi } from "@/lib/config";
import { UtilisateurConnecte } from "@/types/api";

interface ProfilEntrepriseProps {
  utilisateur: UtilisateurConnecte;
}

interface ProfilEntrepriseData {
  nom: string;
  email: string;
  telephone: string;
  addresse: string;
  nom_entreprise: string;
  secteur_activite: string;
  taille_entreprise: string;
  siret: string;
  site_web: string;
  description: string;
  politique_handicap: string;
  contact_rh_nom: string;
  contact_rh_email: string;
  contact_rh_telephone: string;
}

const secteursActivite = [
  "Technology / Software",
  "Healthcare / Medical",
  "Finance / Banking",
  "Education / Training",
  "Retail / Sales",
  "Industry / Manufacturing",
  "Services / Consulting",
  "Transport / Logistics",
  "Tourism / Hospitality",
  "Agriculture / Food",
  "Other",
];

const taillesEntreprise = [
  "1-10 employees",
  "11-50 employees",
  "51-200 employees",
  "201-500 employees",
  "501-1000 employees",
  "More than 1000 employees",
];

export function ProfilEntreprise({ utilisateur }: ProfilEntrepriseProps) {
  const [profil, setProfil] = useState<ProfilEntrepriseData>({
    nom: utilisateur.nom || "",
    email: utilisateur.email || "",
    telephone: "",
    addresse: "",
    nom_entreprise: "",
    secteur_activite: "",
    taille_entreprise: "",
    siret: "",
    site_web: "",
    description: "",
    politique_handicap: "",
    contact_rh_nom: "",
    contact_rh_email: "",
    contact_rh_telephone: "",
  });

  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [modeEdition, setModeEdition] = useState(false);

  useEffect(() => {
    void chargerProfil();
  }, []);

  const chargerProfil = async () => {
    try {
      const token = localStorage.getItem("token_auth");
      const response = await fetch(construireUrlApi(`/api/entreprises/profil/${utilisateur.id_utilisateur}`), {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.donnees) {
          setProfil((prev) => ({ ...prev, ...data.donnees }));
        }
      }
    } catch (cause) {
      console.error("Unable to load the company profile:", cause);
    }
  };

  const sauvegarderProfil = async () => {
    setChargement(true);
    setMessage(null);
    setErreur(null);

    try {
      const token = localStorage.getItem("token_auth");
      const response = await fetch(construireUrlApi("/api/entreprises/profil"), {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profil),
      });

      const resultat = await response.json();

      if (response.ok) {
        setMessage("Profile updated successfully.");
        setModeEdition(false);

        const utilisateurData = localStorage.getItem("utilisateur_connecte");
        if (utilisateurData) {
          const utilisateurParse = JSON.parse(utilisateurData);
          utilisateurParse.nom = profil.nom;
          utilisateurParse.email = profil.email;
          localStorage.setItem("utilisateur_connecte", JSON.stringify(utilisateurParse));
        }
      } else {
        setErreur(resultat.message || "Unable to update the profile.");
      }
    } catch {
      setErreur("Connection error.");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="space-y-6">
      {message && <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-md">{message}</div>}
      {erreur && <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md">{erreur}</div>}

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Contact information</h2>
          <button
            onClick={() => setModeEdition(!modeEdition)}
            className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 border border-blue-300 rounded-md hover:bg-blue-50"
          >
            {modeEdition ? "Cancel" : "Edit"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <EditableField label="Contact name" value={profil.nom} edit={modeEdition} onChange={(value) => setProfil((prev) => ({ ...prev, nom: value }))} />
          <EditableField label="Email" value={profil.email} edit={modeEdition} onChange={(value) => setProfil((prev) => ({ ...prev, email: value }))} />
          <EditableField label="Phone" value={profil.telephone} edit={modeEdition} onChange={(value) => setProfil((prev) => ({ ...prev, telephone: value }))} />
          <EditableField label="Address" value={profil.addresse} edit={modeEdition} textarea onChange={(value) => setProfil((prev) => ({ ...prev, addresse: value }))} />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Company information</h2>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <EditableField label="Company name" value={profil.nom_entreprise} edit={modeEdition} onChange={(value) => setProfil((prev) => ({ ...prev, nom_entreprise: value }))} />
            <EditableField label="SIRET" value={profil.siret} edit={modeEdition} placeholder="14 digits" onChange={(value) => setProfil((prev) => ({ ...prev, siret: value }))} />

            <EditableSelect
              label="Business sector"
              value={profil.secteur_activite}
              edit={modeEdition}
              options={secteursActivite}
              placeholder="Select a sector"
              onChange={(value) => setProfil((prev) => ({ ...prev, secteur_activite: value }))}
            />

            <EditableSelect
              label="Company size"
              value={profil.taille_entreprise}
              edit={modeEdition}
              options={taillesEntreprise}
              placeholder="Select a company size"
              onChange={(value) => setProfil((prev) => ({ ...prev, taille_entreprise: value }))}
            />

            <EditableField
              label="Website"
              value={profil.site_web}
              edit={modeEdition}
              type="url"
              placeholder="https://www.example.com"
              fullWidth
              onChange={(value) => setProfil((prev) => ({ ...prev, site_web: value }))}
              renderValue={
                profil.site_web ? (
                  <a href={profil.site_web} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {profil.site_web}
                  </a>
                ) : (
                  "Not provided"
                )
              }
            />
          </div>

          <EditableField
            label="Company description"
            value={profil.description}
            edit={modeEdition}
            textarea
            placeholder="Describe your company, its values, and its mission..."
            onChange={(value) => setProfil((prev) => ({ ...prev, description: value }))}
          />

          <EditableField
            label="Disability inclusion policy"
            value={profil.politique_handicap}
            edit={modeEdition}
            textarea
            placeholder="Describe your inclusion and accessibility policy..."
            onChange={(value) => setProfil((prev) => ({ ...prev, politique_handicap: value }))}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Human resources contact</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <EditableField label="HR contact name" value={profil.contact_rh_nom} edit={modeEdition} onChange={(value) => setProfil((prev) => ({ ...prev, contact_rh_nom: value }))} />
          <EditableField label="HR email" value={profil.contact_rh_email} edit={modeEdition} type="email" onChange={(value) => setProfil((prev) => ({ ...prev, contact_rh_email: value }))} />
          <EditableField label="HR phone" value={profil.contact_rh_telephone} edit={modeEdition} onChange={(value) => setProfil((prev) => ({ ...prev, contact_rh_telephone: value }))} />
        </div>
      </div>

      {modeEdition && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-end space-x-4">
            <button onClick={() => setModeEdition(false)} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50">
              Cancel
            </button>
            <button
              onClick={sauvegarderProfil}
              disabled={chargement}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {chargement ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function EditableField({
  label,
  value,
  onChange,
  edit,
  textarea,
  type = "text",
  placeholder,
  fullWidth,
  renderValue,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  edit: boolean;
  textarea?: boolean;
  type?: string;
  placeholder?: string;
  fullWidth?: boolean;
  renderValue?: ReactNode;
}) {
  return (
    <div className={fullWidth ? "md:col-span-2" : undefined}>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      {edit ? (
        textarea ? (
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            rows={4}
            placeholder={placeholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        ) : (
          <input
            type={type}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )
      ) : (
        <p className="text-gray-900 whitespace-pre-wrap">{renderValue ?? value ?? "Not provided"}</p>
      )}
    </div>
  );
}

function EditableSelect({
  label,
  value,
  onChange,
  edit,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  edit: boolean;
  options: string[];
  placeholder: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      {edit ? (
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <p className="text-gray-900">{value || "Not provided"}</p>
      )}
    </div>
  );
}
