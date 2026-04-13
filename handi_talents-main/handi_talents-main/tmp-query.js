const { Pool } = require("pg");

const pool = new Pool({
  connectionString: "postgresql://postgres:nourraach@localhost:5432/handitalents",
});

async function main() {
  const tables = await pool.query(
    "select table_name from information_schema.tables where table_schema='public' order by table_name"
  );
  console.log("Tables:", tables.rows);

  const users = await pool.query("select id_utilisateur, email, role from utilisateur limit 5");
  console.log("Utilisateurs sample:", users.rows);

  const candidat = await pool.query(
    "select id_utilisateur, email, role, mdp from utilisateur where email = 'candidat@handitalents.com'"
  );
  console.log("Compte candidat par defaut:", candidat.rows);

  const offres = await pool.query("select id, titre, statut, id_entreprise from offre_emploi limit 5");
  console.log("Offres:", offres.rows);

  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
