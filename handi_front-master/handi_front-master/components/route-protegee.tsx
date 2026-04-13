"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { LoadingState } from "@/components/ui/layout";

interface RouteProtegeeProps {
  children: React.ReactNode;
  rolesAutorises?: string[];
}

export function RouteProtegee({ children, rolesAutorises }: RouteProtegeeProps) {
  const { utilisateur, chargement, estConnecte } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!chargement) {
      if (!estConnecte) {
        router.push("/connexion");
        return;
      }

      if (rolesAutorises && utilisateur && !rolesAutorises.includes(utilisateur.role)) {
        router.push("/home");
      }
    }
  }, [chargement, estConnecte, utilisateur, router, rolesAutorises]);

  if (chargement) {
    return (
      <main className="page-centree section-page app-theme">
        <LoadingState title="Loading your workspace" description="Checking your session before opening the requested page." />
      </main>
    );
  }

  if (!estConnecte) {
    return (
      <main className="page-centree section-page app-theme">
        <LoadingState title="Redirecting to sign in" description="This page requires an authenticated session." />
      </main>
    );
  }

  if (rolesAutorises && utilisateur && !rolesAutorises.includes(utilisateur.role)) {
    return (
      <main className="page-centree section-page app-theme">
        <LoadingState title="Redirecting" description="Your account does not have access to this section." />
      </main>
    );
  }

  return <>{children}</>;
}
