"use client";

import { useI18n } from "@/components/i18n-provider";
import { FormulaireInscriptionCandidat } from "@/components/formulaire-inscription-candidat";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";

export default function InscriptionCandidatPage() {
  const { t } = useI18n();

  return (
    <main className="app-theme">
      <section className="auth-shell" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: "40px 20px" }}>
        <Card className="auth-panel" padding="lg" style={{ maxWidth: "1200px", width: "100%", margin: "0 auto" }}>
          <div className="stack-lg">
            <ButtonLink href="/inscription" variant="ghost" size="sm">
              {t("signup.backToChoice")}
            </ButtonLink>
            <div>
              <h2 className="page-title page-title-sm">{t("signup.candidateTitle")}</h2>
              <p className="page-description" style={{ margin: "12px 0 0" }}>
                {t("signup.candidateDescription")}
              </p>
            </div>
            <FormulaireInscriptionCandidat />
          </div>
        </Card>
      </section>
    </main>
  );
}
