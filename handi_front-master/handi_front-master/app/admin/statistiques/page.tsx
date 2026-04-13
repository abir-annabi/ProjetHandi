"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { construireUrlApi } from "@/lib/config";

type StatParStatut = { statut: string; count: number };
type EntrepriseActive = { entreprise_nom: string; nombre_offres: number; nombre_candidatures: number };

type StatistiquesAdmin = {
  stats_par_statut: StatParStatut[];
  taux_recrutement: number;
  temps_moyen_traitement_jours: number;
  total_candidatures: number;
  entreprises_actives: EntrepriseActive[];
};

type WorkflowPoint = {
  date: string;
  nouvelles: number;
  shortlistees: number;
  entretiens: number;
  acceptees: number;
  refusees: number;
};

export default function StatistiquesAdminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<StatistiquesAdmin | null>(null);
  const [workflow, setWorkflow] = useState<WorkflowPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const utilisateurStr = localStorage.getItem("utilisateur_connecte");
    const token = localStorage.getItem("token_auth");
    if (!utilisateurStr || !token) {
      router.push("/connexion");
      return;
    }

    const utilisateur = JSON.parse(utilisateurStr);
    if (!["admin", "inspecteur", "aneti"].includes(utilisateur.role)) {
      alert("Access is restricted to authorized accounts.");
      router.push("/");
      return;
    }

    void chargerDonnees(token);
  }, [router]);

  const chargerDonnees = async (token: string) => {
    setLoading(true);
    setError(null);

    try {
      const [statsRes, workflowRes] = await Promise.all([
        fetch(construireUrlApi("/api/admin/candidatures/statistiques-globales"), {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(construireUrlApi("/api/admin/workflow-recrutement?periode=30"), {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (!statsRes.ok) throw new Error("Unable to load statistics.");
      if (!workflowRes.ok) throw new Error("Unable to load the workflow.");

      const statsJson = await statsRes.json();
      const workflowJson = await workflowRes.json();

      setStats(statsJson.donnees ?? statsJson);
      setWorkflow(workflowJson.donnees ?? workflowJson);
    } catch (cause: any) {
      setError(cause.message || "Unknown error.");
    } finally {
      setLoading(false);
    }
  };

  const totalParStatut = (statut: string) =>
    stats?.stats_par_statut.find((item) => item.statut === statut)?.count ?? 0;

  return (
    <main className="page-centree section-page">
      <header className="entete-page">
        <div>
          <p className="badge">Administration</p>
          <h1 style={{ margin: 0 }}>Platform statistics</h1>
          <p className="texte-secondaire">
            Review applications, hiring performance, and recent platform activity over the last 30 days.
          </p>
        </div>
        <button
          className="bouton-secondaire"
          onClick={() => {
            localStorage.removeItem("token_auth");
            localStorage.removeItem("utilisateur_connecte");
            router.push("/connexion");
          }}
        >
          Sign out
        </button>
      </header>

      {loading && <div className="bg-white p-6 rounded-lg shadow-md text-center">Loading statistics...</div>}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md mb-4">{error}</div>
      )}

      {!loading && !error && stats && (
        <div className="space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <KpiCard label="Total applications" value={stats.total_candidatures} color="blue" />
            <KpiCard label="Hiring rate" value={`${stats.taux_recrutement.toFixed(1)} %`} color="green" />
            <KpiCard label="Average time (days)" value={stats.temps_moyen_traitement_jours.toFixed(1)} color="orange" />
            <KpiCard label="Pending" value={totalParStatut("pending")} color="purple" />
          </section>

          <section className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Status breakdown</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats.stats_par_statut.map((item) => (
                <div key={item.statut} className="border rounded-lg p-4">
                  <div className="text-sm text-gray-600">{item.statut}</div>
                  <div className="text-2xl font-bold">{item.count}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-xl font-semibold">Workflow (last 30 days)</h2>
              <span className="text-sm text-gray-500">New applications, shortlists, interviews, and more.</span>
            </div>
            {workflow.length === 0 ? (
              <p className="text-gray-500">No recent data yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-600">
                      <th className="py-2 pr-4">Date</th>
                      <th className="py-2 pr-4">New</th>
                      <th className="py-2 pr-4">Shortlisted</th>
                      <th className="py-2 pr-4">Interviews</th>
                      <th className="py-2 pr-4">Accepted</th>
                      <th className="py-2 pr-4">Rejected</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workflow.map((point) => (
                      <tr key={point.date} className="border-t">
                        <td className="py-2 pr-4">{point.date}</td>
                        <td className="py-2 pr-4">{point.nouvelles}</td>
                        <td className="py-2 pr-4">{point.shortlistees}</td>
                        <td className="py-2 pr-4">{point.entretiens}</td>
                        <td className="py-2 pr-4">{point.acceptees}</td>
                        <td className="py-2 pr-4">{point.refusees}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Top companies by activity</h2>
            {stats.entreprises_actives.length === 0 ? (
              <p className="text-gray-500">No company activity data yet.</p>
            ) : (
              <div className="space-y-3">
                {stats.entreprises_actives.map((entreprise) => (
                  <div
                    key={entreprise.entreprise_nom}
                    className="flex justify-between items-center border rounded-lg px-4 py-3"
                  >
                    <div>
                      <div className="font-semibold text-gray-900">{entreprise.entreprise_nom}</div>
                      <div className="text-sm text-gray-500">
                        {entreprise.nombre_offres} roles · {entreprise.nombre_candidatures} applications
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

function KpiCard({ label, value, color }: { label: string; value: string | number; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-green-50 text-green-700",
    orange: "bg-orange-50 text-orange-700",
    purple: "bg-purple-50 text-purple-700",
  };

  return (
    <div className={`${colors[color] || "bg-gray-50 text-gray-700"} rounded-lg p-4`}>
      <div className="text-sm">{label}</div>
      <div className="text-3xl font-bold">{value}</div>
    </div>
  );
}
