"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { useAuth } from "@/hooks/useAuth";
import { LoadingState } from "@/components/ui/layout";

export default function EntrepriseLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { utilisateur, chargement } = useAuth();

  useEffect(() => {
    if (chargement) return;
    if (!utilisateur) {
      router.push("/connexion");
      return;
    }
    if (utilisateur.role !== "entreprise") {
      router.push("/");
    }
  }, [chargement, utilisateur, router]);

  if (chargement || !utilisateur) {
    return (
      <main className="page-centree section-page app-theme">
        <LoadingState title="Loading your workspace" description="Checking your session and opening the company area." />
      </main>
    );
  }

  return <AppShell utilisateur={utilisateur}>{children}</AppShell>;
}
