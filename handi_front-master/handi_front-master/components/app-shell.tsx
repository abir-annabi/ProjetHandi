"use client";

import { useState, type ReactNode } from "react";
import { Navbar } from "@/components/navbar";
import { UtilisateurConnecte } from "@/types/api";

export function AppShell({ utilisateur, children }: { utilisateur: UtilisateurConnecte; children: ReactNode }) {
  const roleClassName = `app-shell-${utilisateur.role}`;
  const [candidateSidebarCollapsed, setCandidateSidebarCollapsed] = useState(false);
  const isCandidate = utilisateur.role === "candidat";

  return (
    <div
      className={`app-shell app-theme ${roleClassName} ${
        isCandidate && candidateSidebarCollapsed ? "app-shell-candidat-collapsed" : ""
      }`}
    >
      <Navbar
        utilisateur={utilisateur}
        candidateSidebarCollapsed={candidateSidebarCollapsed}
        onToggleCandidateSidebar={() => setCandidateSidebarCollapsed((current) => !current)}
      />
      <main className={`app-main ${roleClassName}-main`}>{children}</main>
    </div>
  );
}
