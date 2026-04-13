## Migration microservices – plan opérationnel (pragmatique)

Objectif : passer du monolithe actuel à 3 services métiers + 1 gateway, sans big‑bang, avec un package de contrats partagé.

### Cible architecture (v1)
- **Gateway** (Node/Express ou Nest “api-gateway”)  
  - Vérifie JWT (middleware partagé)  
  - Route `/api/auth` → service Auth, `/api/profiles` → service Profiles, `/api/admin` → service Admin  
  - (Optionnel) rate‑limit, CORS, logging
- **Auth service**  
  - Inscription/activation/login, statuts utilisateur, email d’activation/2FA  
  - Expose API interne `/internal/users/:id` (lecture des statuts/role)
- **Profiles service**  
  - Profils candidat/entreprise/admin, préférences accessibilité, visibilités, références documents (file_id)  
  - Ne gère plus la table utilisateur : dépend d’Auth pour l’identité/statut
- **Admin service**  
  - Validation des demandes (candidat/entreprise), motifs, stats  
  - Consomme Auth (statuts) + Profiles (infos) via API interne
- **Package partagé `@handitalents/contracts`**  
  - Enums (Role, Statut), DTO (request/response), erreurs standard, middleware JWT

### Découpage progressif (sans casser l’existant)
1) **Contrats & Gateway (mvp)**
   - Créer `packages/contracts` avec enums/DTO/middleware JWT.  
   - Mettre une gateway fine (Express) devant le monolithe existant : elle valide JWT puis forwarde vers les routes actuelles (réécriture d’URL).  
   - But : habituer le front à passer par la gateway sans changer la logique.
2) **Extraction Auth**
   - Copier les routes/services auth actuels dans `services/auth`.  
   - Gateway route `/api/auth/**` vers ce service.  
   - Le reste continue d’appeler la DB user actuelle (schéma commun) → premier découplage logique.
3) **Extraction Profiles**
   - Déplacer routes/profil et tables profil_* dans `services/profiles`.  
   - Profiles lit les users via API interne Auth (ou accès DB partagé transitoire), mais n’écrit plus les statuts.  
   - Gateway route `/api/profiles/**`.
4) **Extraction Admin**
   - Déplacer `/api/admin/*` dans `services/admin`, qui appelle Auth/Profiles via HTTP interne.  
   - Gateway route `/api/admin/**`.
5) **Durcissement données & stockage fichiers (optionnel mais recommandé)**
   - Introduire service `files` + bucket S3/MinIO avec URLs signées.  
   - Profiles ne stocke plus d’URL publique, seulement `file_id`.
6) **Base de données**
   - Étape transitoire : même Postgres mais schémas logiques séparés (auth.*, profiles.*, admin.*).  
   - Étape suivante : DB par service, migrations dédiées.
7) **Communication inter‑services**
   - Court terme : HTTP interne (via gateway ou réseau privé).  
   - Moyen terme : events (`user.approved`, `user.activated`, `profile.updated`) sur Redis Streams/RabbitMQ pour limiter le couplage.

### Priorités immédiates (actionnables)
1) Créer `packages/contracts` (enums, DTO, middleware JWT) et l’utiliser dans le code existant pour préparer l’extraction.  
2) Poser une **api-gateway** minimale qui fait : auth JWT + routage vers le monolithe actuel (pas d’extraction encore).  
3) Extraire **Auth** dans `services/auth` (copie du code actuel) et pointer la gateway dessus.

### Bénéfices attendus
- Contrats stables et versionnés (limite la casse front/back).  
- Découplage progressif sans downtime.  
- Préparation au scaling séparé (auth vs profiles vs admin).  
- Surface d’attaque réduite (gateway + middleware JWT centralisé).

### Next steps si validé
- Générer le squelette `packages/contracts` + `api-gateway` Express (fichiers de base + scripts npm).  
- Ajouter un `docker-compose` léger pour lancer gateway + monolithe (phase transitoire), puis services déportés.  
- Écrire des tests contract (Pact ou supertest) pour `/api/auth` et `/api/profiles`.
