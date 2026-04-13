// Shared HandiTalents contracts (enums, lightweight DTOs, JWT middleware)

import jwt from "jsonwebtoken";

export enum RoleUtilisateur {
  ADMIN = "admin",
  CANDIDAT = "candidat",
  ENTREPRISE = "entreprise"
}

export enum StatutUtilisateur {
  EN_ATTENTE = "en_attente",
  APPROUVE = "approuve",
  ACTIF = "actif",
  REFUSE = "refuse",
  SUSPENDU = "suspendu",
  INACTIF = "inactif"
}

export interface ReponseApi<T = unknown> {
  message: string;
  donnees?: T;
}

export interface UtilisateurToken {
  id_utilisateur: string;
  email: string;
  role: RoleUtilisateur;
}

export interface JwtConfig {
  secret: string;
}

type JwtRequestLike = {
  headers: {
    authorization?: string;
  };
  utilisateur?: UtilisateurToken;
};

type JwtResponseLike = {
  status: (code: number) => {
    json: (body: { message: string }) => unknown;
  };
};

type NextLike = () => void;

export const creerMiddlewareJwt = (config: JwtConfig) => {
  return (req: JwtRequestLike, res: JwtResponseLike, next: NextLike) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Token manquant" });
    }

    const token = header.slice(7);

    try {
      const payload = jwt.verify(token, config.secret) as UtilisateurToken;
      req.utilisateur = payload;
      return next();
    } catch {
      return res.status(401).json({ message: "Token invalide" });
    }
  };
};
