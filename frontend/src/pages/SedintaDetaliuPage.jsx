import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import SedintaForm from "../components/SedintaForm.jsx";
import {
  deleteSedinta,
  fetchCategorii,
  fetchSedinta,
  updateSedinta,
} from "../api.js";
import { ETICHETA_TIP } from "../constants.js";
import styles from "./SedintaDetaliuPage.module.css";

export default function SedintaDetaliuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sedinta, setSedinta] = useState(null);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editare, setEditare] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([fetchSedinta(id), fetchCategorii()])
      .then(([dateSedinta, dateCategorii]) => {
        if (!ignore) {
          setSedinta(dateSedinta);
          setCategorii(dateCategorii);
          setError(null);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  // „Modifică” din CRUD
  async function handleSave(modificari) {
    const actualizata = await updateSedinta(sedinta.id, modificari);
    setSedinta(actualizata);
    setEditare(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Ștergi „${sedinta.titlu}”?`)) return;
    try {
      await deleteSedinta(sedinta.id);
      navigate("/"); // înapoi la listă după ștergere
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <p className="info" data-testid="loading">
        Se încarcă...
      </p>
    );
  }

  if (error && !sedinta) {
    return (
      <section className="panel">
        <p className="error" data-testid="error">
          Ședința nu a putut fi încărcată: {error}
        </p>
        <Link to="/">Înapoi la listă</Link>
      </section>
    );
  }

  return (
    <section className={`panel ${styles.detail}`} data-testid="detail">
      <Link to="/" className={styles.back}>
        Înapoi la listă
      </Link>

      {editare ? (
        <>
          <h2>Editează ședința</h2>
          <SedintaForm
            categorii={categorii}
            initial={sedinta}
            onSubmit={handleSave}
            submitLabel="Salvează"
            resetDupaSalvare={false}
            arataStatus
          />
          <button
            type="button"
            className={styles.cancel}
            onClick={() => setEditare(false)}
          >
            Renunță
          </button>
        </>
      ) : (
        <>
          <h2
            className={sedinta.efectuata ? styles.done : undefined}
            data-testid="detail-title"
          >
            {sedinta.titlu}
          </h2>
          <dl className={styles.fields}>
            <dt>Tip terapie</dt>
            <dd>
              <span className={`badge badge-${sedinta.tip}`}>
                {ETICHETA_TIP[sedinta.tip] || sedinta.tip}
              </span>
            </dd>
            <dt>Categorie</dt>
            <dd>{sedinta.categorie_nume ?? "Fără categorie"}</dd>
            <dt>Status</dt>
            <dd>{sedinta.efectuata ? "Efectuată" : "Programată"}</dd>
            <dt>Creat la</dt>
            <dd>{new Date(sedinta.created_at).toLocaleString("ro-RO")}</dd>
          </dl>

          {error && (
            <p className="error" data-testid="error">
              {error}
            </p>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              className="btn"
              onClick={() => setEditare(true)}
              data-testid="detail-edit"
            >
              Editează
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={handleDelete}
              data-testid="detail-delete"
            >
              Șterge
            </button>
          </div>
        </>
      )}
    </section>
  );
}