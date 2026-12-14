import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaSedinta } from "../validation.js";

const router = Router();

// JOIN cu categorii, ca răspunsul să conțină și numele categoriei
const SELECT_SEDINTA = `
  SELECT s.id, s.titlu, s.efectuata, s.tip, s.categorie_id,
         c.nume AS categorie_nume, s.created_at
  FROM sedinte s
  LEFT JOIN categorii c ON c.id = s.categorie_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1
function mapSedinta(row) {
  return { ...row, efectuata: Boolean(row.efectuata) };
}

async function getSedinta(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_SEDINTA} WHERE s.id = ? AND s.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapSedinta(rows[0]) : null;
}

// Validează :id și încarcă elementul utilizatorului curent, sau răspunde cu 400 / 404
async function loadSedinta(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }

  const sedinta = await getSedinta(id, req.user.id);
  if (!sedinta) {
    res.status(404).json({ error: "Ședința nu există" });
    return null;
  }

  return sedinta;
}

// GET /sedinte
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_SEDINTA} WHERE s.user_id = ? ORDER BY s.efectuata ASC, s.created_at DESC, s.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapSedinta));
});

// GET /sedinte/:id
router.get("/:id", async (req, res) => {
  const sedinta = await loadSedinta(req, res);
  if (sedinta) res.json(sedinta);
});

// POST /sedinte
router.post("/", async (req, res) => {
  const { erori, date } = valideazaSedinta(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  // Semnele de întrebare țin datele în afara textului SQL: fără SQL injection
  const [result] = await pool.query(
    `INSERT INTO sedinte (user_id, categorie_id, titlu, efectuata, tip)
     VALUES (?, ?, ?, ?, ?)`,
    [req.user.id, date.categorie_id, date.titlu, date.efectuata, date.tip]
  );

  res.status(201).json(await getSedinta(result.insertId, req.user.id));
});

// PATCH /sedinte/:id (modificare parțială)
router.patch("/:id", async (req, res) => {
  const sedinta = await loadSedinta(req, res);
  if (!sedinta) return;

  const { erori, date } = valideazaSedinta(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = Object.keys(date); // doar câmpurile acceptate de valideazaSedinta
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE sedinte SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), sedinta.id, req.user.id]
  );

  res.json(await getSedinta(sedinta.id, req.user.id));
});

// DELETE /sedinte/:id
router.delete("/:id", async (req, res) => {
  const sedinta = await loadSedinta(req, res);
  if (!sedinta) return;

  await pool.query("DELETE FROM sedinte WHERE id = ? AND user_id = ?", [
    sedinta.id,
    req.user.id,
  ]);
  res.status(204).end();
});

export default router;