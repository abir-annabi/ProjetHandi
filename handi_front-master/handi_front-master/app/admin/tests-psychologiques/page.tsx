"use client";

import { RouteProtegee } from "@/components/route-protegee";
import { GestionTestsPsychologiques } from "@/components/gestion-tests-psychologiques";
import { PageHeader } from "@/components/ui/layout";

export default function TestsPsychologiquesAdminPage() {
  return (
    <RouteProtegee rolesAutorises={["admin"]}>
      <div className="app-page">
        <PageHeader
          badge="Assessment library"
          title="Manage evaluation flows with the same updated design system."
          description="Admin tools now share the same colors, buttons, rounded cards, and spacing as the rest of the platform."
        />
        <GestionTestsPsychologiques />
      </div>
    </RouteProtegee>
  );
}
