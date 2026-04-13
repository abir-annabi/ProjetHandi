"use client";

import { AuthenticatedWorkspace } from "@/components/authenticated-workspace";
import { PageHeader } from "@/components/ui/layout";
import { useAuth } from "@/hooks/useAuth";
import { ProfilAdmin } from "@/components/profil-admin";
import { ProfilCandidat } from "@/components/profil-candidat";
import { ProfilEntreprise } from "@/components/profil-entreprise";

export default function ProfilPage() {
  return (
    <AuthenticatedWorkspace>
      <ProfilContent />
    </AuthenticatedWorkspace>
  );
}

function ProfilContent() {
  const { utilisateur } = useAuth();

  if (!utilisateur) {
    return null;
  }

  const renderProfilComponent = () => {
    switch (utilisateur.role) {
      case "candidat":
        return <ProfilCandidat utilisateur={utilisateur} />;
      case "entreprise":
        return <ProfilEntreprise utilisateur={utilisateur} />;
      case "admin":
      case "inspecteur":
      case "aneti":
        return <ProfilAdmin utilisateur={utilisateur} />;
      default:
        return (
          <div className="empty-state">
            <strong>Unknown account type</strong>
            <p>We could not match this profile to a supported workspace.</p>
          </div>
        );
    }
  };

  return (
    <div className="app-page">
      {utilisateur.role === "candidat" ? (
        renderProfilComponent()
      ) : (
        <>
          <PageHeader
            badge="Profile workspace"
            title="Manage your account details with the same shared visual system."
            description="Profile editing now sits inside the same colors, rounded surfaces, buttons, and spacing used across the refreshed platform."
          />
          {renderProfilComponent()}
        </>
      )}
    </div>
  );
}
