"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { EmptyState, LoadingState } from "@/components/ui/layout";
import { useSupervisionQuery } from "@/components/supervision/use-supervision-query";
import { SupervisedCompaniesMapResponse } from "@/lib/supervision";

function buildMapsQuery(company?: { company_name: string; address: string; region: string } | null, fallbackRegion?: string | null) {
  if (company) {
    return `${company.company_name}, ${company.address || company.region}, Tunisie`;
  }

  return `${fallbackRegion || "Tunisie"}, Tunisie`;
}

function buildEmbedUrl(query: string) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=11&output=embed`;
}

export function RegionalCompaniesMap() {
  const companiesResource = useSupervisionQuery<SupervisedCompaniesMapResponse>("/companies-map");
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);

  const companies = useMemo(() => companiesResource.data?.companies ?? [], [companiesResource.data]);

  const selectedCompany = useMemo(
    () => companies.find((company) => company.company_id === selectedCompanyId) ?? companies[0] ?? null,
    [companies, selectedCompanyId]
  );

  if (companiesResource.loading) {
    return <LoadingState title="Chargement de la carte regionale" description="Preparation des entreprises visibles pour votre territoire." />;
  }

  if (companiesResource.error || !companiesResource.data) {
    return (
      <EmptyState
        title="Carte indisponible"
        description={companiesResource.error || "Les entreprises de votre territoire ne peuvent pas etre chargees pour le moment."}
      />
    );
  }

  const mapQuery = buildMapsQuery(selectedCompany, companiesResource.data.scope.region);
  const embedUrl = buildEmbedUrl(mapQuery);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_1fr] gap-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Carte des entreprises supervisees</h2>
            <p className="text-sm text-gray-600">
              La carte est centree sur la delegation de l&apos;inspecteur ou sur l&apos;entreprise selectionnee.
            </p>
          </div>
          <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            {companies.length} entreprise{companies.length > 1 ? "s" : ""} visible{companies.length > 1 ? "s" : ""}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
          <iframe
            title="Carte des entreprises"
            src={embedUrl}
            className="h-[420px] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <p className="text-xs text-gray-500">
          L&apos;affichage cartographique s&apos;appuie sur la region ou l&apos;adresse enregistree de l&apos;entreprise.
        </p>
      </Card>

      <Card className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Entreprises de la region</h2>
          <p className="text-sm text-gray-600">
            Selectionnez une entreprise pour recentrer la carte sur son adresse.
          </p>
        </div>

        {companies.length === 0 ? (
          <p className="text-sm text-gray-600">Aucune entreprise n&apos;est encore visible dans ce territoire.</p>
        ) : (
          <div className="space-y-3">
            {companies.map((company) => {
              const active = company.company_id === selectedCompanyId;
              return (
                <button
                  key={company.company_id}
                  type="button"
                  onClick={() => setSelectedCompanyId(company.company_id)}
                  className={[
                    "w-full rounded-xl border px-4 py-3 text-left transition",
                    active ? "border-emerald-500 bg-emerald-50" : "border-gray-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/40",
                  ].join(" ")}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-gray-900">{company.company_name}</p>
                      <p className="text-sm text-gray-500">{company.region}</p>
                      <p className="mt-1 text-xs text-gray-500">{company.address || "Adresse non renseignee"}</p>
                    </div>
                    <div className="text-right text-xs text-gray-600">
                      <p>{company.offers_count} offres</p>
                      <p>{company.applications_count} candidatures</p>
                      <p>{company.hired_count} recrutes</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
