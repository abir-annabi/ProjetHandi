"use client";

import { useState } from "react";
import { construireUrlApi } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/ui/layout";

export default function TwoFAPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const verifier = async () => {
    setLoading(true);
    setMessage(null);
    setErreur(null);

    try {
      const token = localStorage.getItem("token_auth");
      if (!token) throw new Error("Sign in first.");

      const res = await fetch(construireUrlApi("/api/auth/2fa/verifier"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Something went wrong.");
      setMessage("Two-factor authentication has been verified and enabled.");
    } catch (e: any) {
      setErreur(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      badge="Extra security"
      title="Validate your code in the same updated experience used across the whole app."
      description="Two-factor verification now matches the rest of the product: cleaner spacing, softer cards, and consistent actions."
    >
      <div className="stack-lg">
        <div>
          <h2 className="page-title page-title-sm">Two-factor verification</h2>
          <p className="page-description" style={{ margin: "12px 0 0" }}>
            Enter the code sent to you by email or SMS to confirm your secure access.
          </p>
        </div>

        <div className="bloc-principal">
          <div className="groupe-champ">
            <label htmlFor="code">Verification code</label>
            <input
              id="code"
              type="text"
              className="champ"
              placeholder="6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          <div style={{ marginTop: 24 }}>
            <Button onClick={verifier} disabled={loading || code.length < 4} fullWidth>
              {loading ? "Checking..." : "Validate code"}
            </Button>
          </div>

          {message ? <div className="message message-info">{message}</div> : null}
          {erreur ? <div className="message message-erreur">{erreur}</div> : null}
        </div>
      </div>
    </AuthShell>
  );
}
