"use client";

import { useEffect, useState } from "react";
import { construireUrlApi } from "@/lib/config";
import { ModalCreationTest } from "./modal-creation-test";
import { ModalEditionTest } from "./modal-edition-test";
import { ModalStatistiques } from "./modal-statistiques";

interface TestPsychologique {
  id_test: string;
  titre: string;
  description: string;
  type_test: string;
  duree_minutes: number;
  statut: string;
  score_total: number;
  date_debut_validite: string;
  date_fin_validite: string;
  created_at: string;
  createur: string;
}

export function GestionTestsPsychologiques() {
  const [tests, setTests] = useState<TestPsychologique[]>([]);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [modeCreation, setModeCreation] = useState(false);
  const [testSelectionne, setTestSelectionne] = useState<TestPsychologique | null>(null);
  const [modeEdition, setModeEdition] = useState(false);
  const [modeStatistiques, setModeStatistiques] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const testsParPage = 10;

  useEffect(() => {
    void chargerTests();
  }, [page]);

  const chargerTests = async () => {
    setChargement(true);

    try {
      const token = localStorage.getItem("token_auth");
      const response = await fetch(
        construireUrlApi(`/api/tests-psychologiques/admin/tests?page=${page}&limit=${testsParPage}`),
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        setTests(data.donnees.tests || []);
        setTotalPages(data.donnees.pagination?.totalPages || 1);
      } else {
        setErreur("Unable to load tests.");
      }
    } catch {
      setErreur("Connection error.");
    } finally {
      setChargement(false);
    }
  };

  const supprimerTest = async (id: string) => {
    if (!confirm("Are you sure you want to delete this test?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token_auth");
      const response = await fetch(construireUrlApi(`/api/tests-psychologiques/admin/tests/${id}`), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        setMessage("Test deleted successfully.");
        await chargerTests();
      } else {
        const resultat = await response.json();
        setErreur(resultat.message || "Unable to delete the test.");
      }
    } catch {
      setErreur("Connection error.");
    }
  };

  const changerStatut = async (id: string, nouveauStatut: string) => {
    try {
      const token = localStorage.getItem("token_auth");
      const response = await fetch(construireUrlApi(`/api/tests-psychologiques/admin/tests/${id}`), {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ statut: nouveauStatut }),
      });

      if (response.ok) {
        setMessage(`Test ${nouveauStatut === "actif" ? "activated" : "deactivated"} successfully.`);
        await chargerTests();
      } else {
        const resultat = await response.json();
        setErreur(resultat.message || "Unable to change the test status.");
      }
    } catch {
      setErreur("Connection error.");
    }
  };

  const getStatutBadge = (statut: string) => {
    const styles = {
      actif: "bg-green-100 text-green-800",
      inactif: "bg-gray-100 text-gray-800",
      brouillon: "bg-yellow-100 text-yellow-800",
    };
    return styles[statut as keyof typeof styles] || "bg-gray-100 text-gray-800";
  };

  const getTypeBadge = (type: string) => {
    const styles = {
      soft_skills: "bg-blue-100 text-blue-800",
      personnalite: "bg-purple-100 text-purple-800",
      competences: "bg-orange-100 text-orange-800",
    };
    return styles[type as keyof typeof styles] || "bg-gray-100 text-gray-800";
  };

  const traduireStatut = (statut: string) => {
    const labels: Record<string, string> = {
      actif: "Active",
      inactif: "Inactive",
      brouillon: "Draft",
    };
    return labels[statut] || statut;
  };

  const traduireType = (type: string) => {
    const labels: Record<string, string> = {
      soft_skills: "Soft skills",
      personnalite: "Personality",
      competences: "Skills",
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-6">
      {message && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-md">
          {message}
          <button onClick={() => setMessage(null)} className="float-right text-green-600 hover:text-green-800">
            x
          </button>
        </div>
      )}
      {erreur && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md">
          {erreur}
          <button onClick={() => setErreur(null)} className="float-right text-red-600 hover:text-red-800">
            x
          </button>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Assessment management</h2>
          <button
            onClick={() => setModeCreation(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2"
          >
            <span>+</span>
            <span>New test</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Psychological tests ({tests.length})</h3>
        </div>

        {chargement ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Test
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Validity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tests.map((test) => (
                  <tr key={test.id_test} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{test.titre}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">{test.description}</div>
                        <div className="text-xs text-gray-400">Max score: {test.score_total}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeBadge(test.type_test)}`}>
                        {traduireType(test.type_test)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {test.duree_minutes} min
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatutBadge(test.statut)}`}>
                        {traduireStatut(test.statut)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>From {new Date(test.date_debut_validite).toLocaleDateString("en-US")}</div>
                      <div>To {new Date(test.date_fin_validite).toLocaleDateString("en-US")}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => {
                          setTestSelectionne(test);
                          setModeEdition(true);
                        }}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          setTestSelectionne(test);
                          setModeStatistiques(true);
                        }}
                        className="text-green-600 hover:text-green-900"
                      >
                        Stats
                      </button>
                      {test.statut === "actif" ? (
                        <button
                          onClick={() => void changerStatut(test.id_test, "inactif")}
                          className="text-orange-600 hover:text-orange-900"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => void changerStatut(test.id_test, "actif")}
                          className="text-green-600 hover:text-green-900"
                        >
                          Activate
                        </button>
                      )}
                      <button onClick={() => void supprimerTest(test.id_test)} className="text-red-600 hover:text-red-900">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Page {page} of {totalPages}
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {modeCreation && (
        <ModalCreationTest
          onSave={() => {
            setModeCreation(false);
            void chargerTests();
            setMessage("Test created successfully.");
          }}
          onCancel={() => setModeCreation(false)}
        />
      )}

      {modeEdition && testSelectionne && (
        <ModalEditionTest
          test={testSelectionne}
          onSave={() => {
            setModeEdition(false);
            setTestSelectionne(null);
            void chargerTests();
            setMessage("Test updated successfully.");
          }}
          onCancel={() => {
            setModeEdition(false);
            setTestSelectionne(null);
          }}
        />
      )}

      {modeStatistiques && testSelectionne && (
        <ModalStatistiques
          test={testSelectionne}
          onClose={() => {
            setModeStatistiques(false);
            setTestSelectionne(null);
          }}
        />
      )}
    </div>
  );
}
