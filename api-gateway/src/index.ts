import express from "express";
import type { Request, Response } from "express";
import morgan from "morgan";
import cors from "cors";
import { createProxyMiddleware } from "http-proxy-middleware";
import { creerMiddlewareJwt, JwtConfig } from "@handitalents/contracts";

// Config rapide (à externaliser en .env)
const PORT = process.env.GATEWAY_PORT ? Number(process.env.GATEWAY_PORT) : 8080;
const JWT_SECRET = process.env.JWT_SECRET || "change_me_gateway";
const AUTH_TARGET = process.env.AUTH_URL || "http://localhost:4000";
const PROFILES_TARGET = process.env.PROFILES_URL || "http://localhost:4000";
const ADMIN_TARGET = process.env.ADMIN_URL || "http://localhost:4000";

const app = express();
app.use(cors());
app.use(morgan("tiny"));

// Middleware JWT commun (sauf pour les routes d'auth publique)
const jwtMw = creerMiddlewareJwt({ secret: JWT_SECRET } as JwtConfig);

// Routes publiques (login/inscription)
app.use(
  "/api/auth",
  createProxyMiddleware({
    target: AUTH_TARGET,
    changeOrigin: true
  })
);

// Profiles protégés
app.use(
  "/api/profiles",
  jwtMw,
  createProxyMiddleware({
    target: PROFILES_TARGET,
    changeOrigin: true
  })
);

// Admin protégés
app.use(
  "/api/admin",
  jwtMw,
  createProxyMiddleware({
    target: ADMIN_TARGET,
    changeOrigin: true
  })
);

app.get("/health", (_req: Request, res: Response) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`[gateway] listening on ${PORT}`);
  console.log(`[gateway] AUTH -> ${AUTH_TARGET}`);
  console.log(`[gateway] PROFILES -> ${PROFILES_TARGET}`);
  console.log(`[gateway] ADMIN -> ${ADMIN_TARGET}`);
});
