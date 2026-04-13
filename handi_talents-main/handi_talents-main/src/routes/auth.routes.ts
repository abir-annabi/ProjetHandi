import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const routeur = Router();
const controleur = new AuthController();

routeur.post("/inscription/candidat", controleur.inscriptionCandidat);
routeur.post("/inscription/entreprise", controleur.inscriptionEntreprise);
routeur.post("/connexion", controleur.connexion);
routeur.get("/activer/:token", controleur.activation);
routeur.post("/demander-reset", controleur.demanderReset);
routeur.post("/reset", controleur.resetMotDePasse);
routeur.post("/changer-mdp", authMiddleware, controleur.changerMotDePasse);
routeur.post("/logout", authMiddleware, controleur.logout);
routeur.delete("/supprimer", authMiddleware, controleur.supprimerCompte);
routeur.post("/2fa/activer", authMiddleware, controleur.activer2FA);
routeur.post("/2fa/verifier", authMiddleware, controleur.verifier2FA);

export const authRoutes = routeur;
