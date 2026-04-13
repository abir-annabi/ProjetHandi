"use client";

import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RegionalCompaniesMap } from "@/components/supervision/regional-companies-map";
import { EmptyState, LoadingState, StatCard } from "@/components/ui/layout";
import { SupervisionShell } from "@/components/supervision/supervision-shell";
import { useSupervisionQuery } from "@/components/supervision/use-supervision-query";
import { PipelineResponse, SupervisionOverview } from "@/lib/supervision";

export function SupervisionDashboard() {
  const overview = useSupervisionQuery<SupervisionOverview>("/statistics/overview");
  const pipeline = useSupervisionQuery<PipelineResponse>("/pipeline");

  if (overview.loading || pipeline.loading) {
    return <LoadingState title="Loading supervision dashboard" description="Aggregating KPIs, pipeline totals, and compliance indicators." />;
  }

  if (overview.error || pipeline.error || !overview.data || !pipeline.data) {
    return (
      <EmptyState
        title="Supervision data unavailable"
        description={overview.error || pipeline.error || "The dashboard could not be loaded right now."}
        action={<ButtonLink href="/admin/supervision/reports" variant="secondary" size="sm">Open reports</ButtonLink>}
      />
    );
  }

  const topCompanies = pipeline.data.by_company.slice(0, 5);

  return (
    <SupervisionShell
      badge="Inclusive Supervision"
      title="Monitor inclusive recruitment across your supervision scope."
      description="Regional inspectors stay inside their territorial perimeter, while ANETI keeps a national view of compliance, offers, and hiring outcomes."
      actions={<ButtonLink href="/admin/supervision/export" size="sm">Export data</ButtonLink>}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Companies in scope" value={overview.data.totals.total_companies} hint={`${overview.data.totals.active_companies} active companies`} />
        <StatCard label="Open roles" value={overview.data.totals.total_offers} hint={`${overview.data.totals.total_applications} applications tracked`} />
        <StatCard label="Shortlisted candidates" value={overview.data.totals.shortlisted_candidates} hint={`${overview.data.rates.shortlist_rate}% of applications`} />
        <StatCard label="Hired candidates" value={overview.data.totals.hired_candidates} hint={`${overview.data.rates.hiring_rate}% hiring rate`} />
        <StatCard label="Compliance reports" value={overview.data.totals.total_reports} hint={`${overview.data.totals.submitted_reports} awaiting review`} />
        <StatCard label="Validated reports" value={overview.data.totals.validated_reports} hint={`${overview.data.rates.compliance_validation_rate}% validation rate`} />
        <StatCard label="Rejected reports" value={overview.data.totals.rejected_reports} hint="Rejected reports require recommendations." />
        <StatCard label="Visibility scope" value={overview.data.scope.visibility === "territorial" ? "Regional" : "National"} hint={overview.data.scope.region ? `Region: ${overview.data.scope.region}` : "All regions"} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Pipeline conversion</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Applications</p>
              <strong className="text-2xl text-gray-900">{pipeline.data.totals.applications_count}</strong>
            </div>
            <div>
              <p className="text-sm text-gray-500">Interviews</p>
              <strong className="text-2xl text-gray-900">{pipeline.data.totals.interviews_count}</strong>
            </div>
            <div>
              <p className="text-sm text-gray-500">Shortlisted</p>
              <strong className="text-2xl text-gray-900">{pipeline.data.totals.shortlisted_count}</strong>
            </div>
            <div>
              <p className="text-sm text-gray-500">Hired</p>
              <strong className="text-2xl text-gray-900">{pipeline.data.totals.hired_count}</strong>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Sensitive candidate data stays hidden in supervision views. Only stage, company, offer, and territory context are shown.
          </p>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Top supervised companies</h2>
          {topCompanies.length === 0 ? (
            <p className="text-sm text-gray-600">No companies are visible in the current supervision scope yet.</p>
          ) : (
            <div className="space-y-3">
              {topCompanies.map((company) => (
                <div key={company.company_id} className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
                  <div>
                    <p className="font-medium text-gray-900">{company.company_name}</p>
                    <p className="text-sm text-gray-500">{company.region}</p>
                  </div>
                  <div className="text-right text-sm text-gray-600">
                    <p>{company.applications_count} applications</p>
                    <p>{company.hired_count} hired</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <RegionalCompaniesMap />
    </SupervisionShell>
  );
}
