// Validare pe server: datele de la client nu sunt niciodată de încredere.
export const TIPURI = ["kinetoterapie", "electroterapie", "masaj"];
const TITLU_MAX = 100;

// partial = true pentru PATCH (se verifică doar câmpurile trimise)
export function valideazaSedinta(body, { partial = false } = {}) {
  const erori = [];
  const date = {};

  if (!partial || body.titlu !== undefined) {
    if (typeof body.titlu !== "string" || body.titlu.trim() === "") {
      erori.push("titlu este obligatoriu");
    } else if (body.titlu.trim().length > TITLU_MAX) {
      erori.push(`titlu are maximum ${TITLU_MAX} de caractere`);
    } else {
      date.titlu = body.titlu.trim();
    }
  }

  if (!partial || body.tip !== undefined) {
    const t = body.tip ?? "kinetoterapie";
    if (!TIPURI.includes(t)) {
      erori.push(`tip trebuie să fie una din: ${TIPURI.join(", ")}`);
    } else {
      date.tip = t;
    }
  }

  if (body.efectuata !== undefined) {
    if (typeof body.efectuata !== "boolean") {
      erori.push("efectuata trebuie să fie true sau false");
    } else {
      date.efectuata = body.efectuata;
    }
  } else if (!partial) {
    date.efectuata = false;
  }

  return { erori, date };
}

// Id-urile din adresă vin ca text; se acceptă doar numere întregi pozitive
export function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}