"use client";

import { useEffect, useState } from "react";
import { construireUrlApi } from "@/lib/config";
import { UtilisateurConnecte } from "@/types/api";

interface ProfilAdminProps {
  utilisateur: UtilisateurConnecte;
}

interface ProfilAdminData {
  nom: string;
  email: string;
  telephone: string;
  addresse: string;
  poste: string;
  departement: string;
  date_embauche: string;
  notifications_email: boolean;
  notifications_sms: boolean;
}

const departements = [
  "Executive management",
  "Human resources",
  "Information technology",
  "Marketing / Communications",
  "Sales",
  "Finance / Accounting",
  "Customer support",
  "Engineering",
  "Other",
];

export function ProfilAdmin({ utilisateur }: ProfilAdminProps) {
  const [profil, setProfil] = useState<ProfilAdminData>({
    nom: utilisateur.nom || "",
    email: utilisateur.email || "",
    telephone: "",
    addresse: "",
    poste: "",
    departement: "",
    date_embauche: "",
    notifications_email: true,
    notifications_sms: false,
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
      const response = await fetch(construireUrlApi(`/api/admin/profil/${utilisateur.id_utilisateur}`), {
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
      console.error("Unable to load the admin profile:", cause);
    }
  };

  const sauvegarderProfil = async () => {
    setChargement(true);
    setMessage(null);
    setErreur(null);

    try {
      const token = localStorage.getItem("token_auth");
      const response = await fetch(construireUrlApi("/api/admin/profil"), {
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
          <h2 className="text-xl font-semibold text-gray-900">Personal information</h2>
          <button
            onClick={() => setModeEdition(!modeEdition)}
            className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 border border-blue-300 rounded-md hover:bg-blue-50"
          >
            {modeEdition ? "Cancel" : "Edit"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <EditableField label="Full name" value={profil.nom} edit={modeEdition} onChange={(value) => setProfil((prev) => ({ ...prev, nom: value }))} />
          <EditableField label="Email" value={profil.email} edit={modeEdition} onChange={(value) => setProfil((prev) => ({ ...prev, email: value }))} />
          <EditableField label="Phone" value={profil.telephone} edit={modeEdition} onChange={(value) => setProfil((prev) => ({ ...prev, telephone: value }))} />
          <EditableField label="Address" value={profil.addresse} edit={modeEdition} textarea onChange={(value) => setProfil((prev) => ({ ...prev, addresse: value }))} />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Work information</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <EditableField
            label="Job title"
            value={profil.poste}
            edit={modeEdition}
            placeholder="Example: Systems Administrator"
            onChange={(value) => setProfil((prev) => ({ ...prev, poste: value }))}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
            {modeEdition ? (
              <select
                value={profil.departement}
                onChange={(event) => setProfil((prev) => ({ ...prev, departement: event.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a department</option>
                {departements.map((departement) => (
                  <option key={departement} value={departement}>
                    {departement}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-gray-900">{profil.departement || "Not provided"}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hire date</label>
            {modeEdition ? (
              <input
                type="date"
                value={profil.date_embauche}
                onChange={(event) => setProfil((prev) => ({ ...prev, date_embauche: event.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-900">
                {profil.date_embauche ? new Date(profil.date_embauche).toLocaleDateString("en-US") : "Not provided"}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Notification preferences</h2>

        <div className="space-y-4">
          <PreferenceRow
            title="Email notifications"
            description="Receive important updates by email."
            enabled={profil.notifications_email}
            edit={modeEdition}
            onToggle={(checked) => setProfil((prev) => ({ ...prev, notifications_email: checked }))}
          />

          <PreferenceRow
            title="SMS notifications"
            description="Receive urgent alerts by text message."
            enabled={profil.notifications_sms}
            edit={modeEdition}
            onToggle={(checked) => setProfil((prev) => ({ ...prev, notifications_sms: checked }))}
          />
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
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  edit: boolean;
  textarea?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      {edit ? (
        textarea ? (
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            rows={3}
            placeholder={placeholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )
      ) : (
        <p className="text-gray-900 whitespace-pre-wrap">{value || "Not provided"}</p>
      )}
    </div>
  );
}

function PreferenceRow({
  title,
  description,
  enabled,
  edit,
  onToggle,
}: {
  title: string;
  description: string;
  enabled: boolean;
  edit: boolean;
  onToggle: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-sm font-medium text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      {edit ? (
        <label className="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" checked={enabled} onChange={(event) => onToggle(event.target.checked)} className="sr-only peer" />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      ) : (
        <span
          className={`px-2 py-1 text-xs font-semibold rounded-full ${
            enabled ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
          }`}
        >
          {enabled ? "Enabled" : "Disabled"}
        </span>
      )}
    </div>
  );
}
