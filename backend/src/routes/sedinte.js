import { Router } from "express";
import { parseId, valideazaSedinta } from "../validation.js";

const router = Router();

// Etapa 9: datele stau în memorie și se pierd la repornire (Etapa 10 le mută în MariaDB)
let sedinte = [
  { id: 1, titlu: "Kinetoterapie - Recuperare ligament", efectuata: false, tip: "kinetoterapie" },
  { id: 2, titlu: "Terapie Laser - Dureri lombare", efectuata: true, tip: "electroterapie" },
  { id: 3, titlu: "Terapie Tecar - Tendinită umăr", efectuata: false, tip: "masaj" },
];
let nextId = 4;

// Validează :id și găsește elementul, sau răspunde cu 400 / 404
function gasesteIndex(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return -1;
  }
  const index = sedinte.findIndex((s) => s.id === id);
  if (index === -1) {
    res.status(404).json({ error: "Ședința nu există" });
  }
  return index;
}

// GET /sedinte
router.get("/", (req, res) => {
  res.json(sedinte);
});

// GET /sedinte/:id
router.get("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;
  res.json(sedinte[index]);
});

// POST /sedinte
router.post("/", (req, res) => {
  const { erori, date } = valideazaSedinta(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  const sedinta = { id: nextId++, ...date };
  sedinte.push(sedinta);
  res.status(201).json(sedinta);
});

// PATCH /sedinte/:id (modificare parțială)
router.patch("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;

  const { erori, date } = valideazaSedinta(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }
  sedinte[index] = { ...sedinte[index], ...date };
  res.json(sedinte[index]);
});

// DELETE /sedinte/:id
router.delete("/:id", (req, res) => {
  const index = gasesteIndex(req, res);
  if (index === -1) return;

  sedinte.splice(index, 1);
  res.status(204).end();
});

export default router;