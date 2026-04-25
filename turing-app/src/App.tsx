import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import {
  type ReglaUmbrales,
  type PasoSimulacion,
  validarUmbrales,
  defaultUmbrales,
  simularUnCurso,
  clasificacionResumida,
} from "./turing/turingMachine";
import { TapeView, StateBadge } from "./components/TapeView";
import { EducationPanel } from "./components/EducationPanel";
import styles from "./App.module.css";

type CursoRow = { id: string; nombre: string; pend: number };

const id = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : String(Math.random()).slice(2);

const EJEMPLO: CursoRow[] = [
  { id: id(), nombre: "Matemáticas", pend: 10 },
  { id: id(), nombre: "Historia", pend: 4 },
  { id: id(), nombre: "Inglés", pend: 1 },
  { id: id(), nombre: "Física", pend: 7 },
];

function prioridadLabel(p: string) {
  if (p === "urgente") return "Urgente (alta)";
  if (p === "medio") return "Medio";
  return "Bajo";
}

function prioridadClass(p: string) {
  if (p === "urgente") return styles.pUrg;
  if (p === "medio") return styles.pMed;
  return styles.pBaj;
}

export default function App() {
  const [umbrales, setUmbrales] = useState<ReglaUmbrales>(defaultUmbrales);
  const [cursos, setCursos] = useState<CursoRow[]>(EJEMPLO);
  const [umbralErr, setUmbralErr] = useState<string | null>(null);
  const [cursoId, setCursoId] = useState(() => cursos[0]!.id);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const errU = validarUmbrales(umbrales);

  const historial: PasoSimulacion[] = useMemo(() => {
    const c = cursos.find((x) => x.id === cursoId);
    if (!c || errU) return [];
    return simularUnCurso(c.nombre, c.pend, umbrales);
  }, [cursos, cursoId, umbrales, errU]);

  const hasHist = historial.length > 0;
  const lastIdx = hasHist ? historial.length - 1 : 0;
  const safeStep = hasHist ? Math.min(step, lastIdx) : 0;
  const paso = hasHist ? historial[safeStep] : undefined;

  const resumen = useMemo(() => {
    if (errU) return [];
    return clasificacionResumida(
      cursos.map((c) => ({ nombre: c.nombre, pend: c.pend })),
      umbrales,
    );
  }, [cursos, umbrales, errU]);

  const resetStep = useCallback(() => {
    setStep(0);
    setPlaying(false);
  }, []);

  const next = useCallback(() => {
    setStep((s) => Math.min(s + 1, lastIdx));
    setPlaying(false);
  }, [lastIdx]);

  const prev = useCallback(() => {
    setStep((s) => Math.max(0, s - 1));
    setPlaying(false);
  }, []);

  const goEnd = useCallback(() => {
    setStep(lastIdx);
    setPlaying(false);
  }, [lastIdx]);

  useEffect(() => {
    if (errU) return;
    setStep(0);
  }, [cursoId, umbrales, cursos, errU]);

  useEffect(() => {
    if (cursos.length > 0 && !cursos.some((c) => c.id === cursoId)) {
      setCursoId(cursos[0]!.id);
    }
  }, [cursos, cursoId]);

  useEffect(() => {
    if (!playing) return;
    if (!hasHist) {
      setPlaying(false);
      return;
    }
    const t = setInterval(() => {
      setStep((s) => (s >= lastIdx ? s : s + 1));
    }, 1000);
    return () => clearInterval(t);
  }, [playing, hasHist, lastIdx]);

  useEffect(() => {
    if (playing && hasHist && step >= lastIdx) {
      setPlaying(false);
    }
  }, [step, lastIdx, playing, hasHist]);

  function onUmbralesChange(
    e: ChangeEvent<HTMLInputElement>,
    key: keyof ReglaUmbrales,
  ) {
    const v = Math.max(0, parseInt(e.target.value, 10) || 0);
    setUmbrales((u) => ({ ...u, [key]: v }));
    setUmbralErr(null);
  }

  function onValidarUmbrales() {
    const e = validarUmbrales(umbrales);
    setUmbralErr(e);
  }

  function addRow() {
    setCursos((r) => [...r, { id: id(), nombre: "Nuevo", pend: 0 }]);
  }

  function removeRow(cId: string) {
    setCursos((r) => {
      const n = r.filter((x) => x.id !== cId);
      if (cursoId === cId && n[0]) setCursoId(n[0].id);
      return n;
    });
  }

  function updateRow(
    cId: string,
    key: "nombre" | "pend",
    e: ChangeEvent<HTMLInputElement>,
  ) {
    const v = e.target.value;
    setCursos((r) =>
      r.map((row) => {
        if (row.id !== cId) return row;
        if (key === "pend") {
          return { ...row, pend: Math.max(0, parseInt(v, 10) || 0) };
        }
        return { ...row, nombre: v };
      }),
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <h1>Simulador: máquina de Turing y prioridad de tareas</h1>
        <p className="muted">
          Cada <strong>curso</strong> y el número de <strong>actividades pendientes</strong> se
          codifican en una cinta. La <strong>cabeza (cab)</strong> y los <strong>estados
          discretos</strong> explican el cálculo: leer, comparar con <strong>umbrales
          ajustables</strong>, y escribir al final (urgente / medio / bajo) hasta parada.
        </p>
        <p className={styles.legendP}>
          <span className={styles.legU}>Urgente</span>
          <span className={styles.legM}>Medio</span>
          <span className={styles.legB}>Bajo</span>
        </p>
      </header>

      <div className="grid-2">
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Rangos (ajusta según tu criterio académico)</h2>
          <div className={styles.bunch}>
            <div>
              <label htmlFor="minU">Mínimo para urgente (inclusive)</label>
              <input
                id="minU"
                type="number"
                min={0}
                value={umbrales.minUrgente}
                onChange={(e) => onUmbralesChange(e, "minUrgente")}
              />
            </div>
            <div>
              <label htmlFor="minM">Mínimo para mediano (y menos que urgente)</label>
              <input
                id="minM"
                type="number"
                min={0}
                value={umbrales.minMedio}
                onChange={(e) => onUmbralesChange(e, "minMedio")}
              />
            </div>
          </div>
          <p className="muted" style={{ fontSize: "0.85rem", margin: "0.5rem 0" }}>
            Regla: <strong>urgente</strong> si pendiente ≥ {umbrales.minUrgente};{" "}
            <strong>medio</strong> si {umbrales.minMedio} ≤ pendiente &lt; {umbrales.minUrgente}
            ; <strong>bajo</strong> si pendiente &lt; {umbrales.minMedio}.
          </p>
          <div className={styles.aBut}>
            <button type="button" className="ghost" onClick={onValidarUmbrales}>
              Validar coherencia
            </button>
            {(umbralErr || errU) && (
              <span className={styles.err} role="alert">
                {umbralErr ?? errU}
              </span>
            )}
            {!umbralErr && !errU && (
              <span className="muted" style={{ fontSize: "0.85rem" }}>
                Estructura: 0 ≤ min mediano &lt; min urgente.
              </span>
            )}
          </div>
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0 }}>Materias y pendientes (entrada a la cinta)</h2>
          <p className="muted" style={{ fontSize: "0.88rem" }}>
            Formato lógico de la cinta: <code className={styles.kbdCode}>NOMBRE#N#</code> — el
            simulador aplica el mismo criterio que el script de consola.
          </p>
          <ul className={styles.cursos}>
            {cursos.map((c) => (
              <li key={c.id} className={styles.cRow}>
                <div className={styles.cCell}>
                  <label htmlFor={`n-${c.id}`}>Curso</label>
                  <input
                    id={`n-${c.id}`}
                    value={c.nombre}
                    onChange={(e) => updateRow(c.id, "nombre", e)}
                  />
                </div>
                <div className={styles.cCellN}>
                  <label htmlFor={`p-${c.id}`}>Pend.</label>
                  <input
                    id={`p-${c.id}`}
                    type="number"
                    min={0}
                    value={c.pend}
                    onChange={(e) => updateRow(c.id, "pend", e)}
                  />
                </div>
                <button
                  type="button"
                  className="ghost"
                  onClick={() => removeRow(c.id)}
                  title="Quitar"
                  style={{ marginTop: "1.1rem" }}
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="primary" onClick={addRow} style={{ marginTop: 8 }}>
            Añadir curso
          </button>
        </div>
      </div>

      <div className={`card ${styles.sim}`}>
        <h2 style={{ marginTop: 0 }}>Evolución de la cinta (paso a paso)</h2>
        {errU && (
          <p className={styles.err} role="alert">
            Corrige los umbrales para simular.
          </p>
        )}
        {!errU && cursos.length === 0 && (
          <p className="muted">Añade al menos un curso arriba para simular la cinta.</p>
        )}
        {!errU && cursos.length > 0 && (
          <>
            <div className={styles.picker}>
              <label htmlFor="cursoSel" className={styles.inlineLabel}>
                Simular ahora:
              </label>
              <select
                id="cursoSel"
                className={styles.sel}
                value={cursos.some((c) => c.id === cursoId) ? cursoId : cursos[0]!.id}
                onChange={(e) => setCursoId(e.target.value)}
              >
                {cursos.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre} ({c.pend} pend.)
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.tapeRow}>
              {paso && (
                <TapeView
                  cinta={paso.cinta}
                  posicion={Math.min(paso.posicion, Math.max(0, paso.cinta.length - 1))}
                  prioridadDetectada={paso.prioridad}
                />
              )}
            </div>

            {paso && (
              <div className={styles.stateRow}>
                <div>
                  <h3>Estado actual</h3>
                  <StateBadge id={paso.estado}>
                    {paso.estado.replace(/_/g, " ")}
                  </StateBadge>
                </div>
                <div className={styles.nota} role="status">
                  <h3>Transición / nota</h3>
                  <p className="muted" style={{ fontSize: "0.9rem" }}>
                    {paso.nota}
                  </p>
                </div>
              </div>
            )}

            <div className={styles.controls}>
              <button type="button" className="ghost" onClick={resetStep} disabled={step === 0}>
                Inicio
              </button>
              <button
                type="button"
                className="ghost"
                onClick={prev}
                disabled={step === 0}
              >
                ← Paso
              </button>
              <button
                type="button"
                className="ghost"
                onClick={next}
                disabled={step >= lastIdx}
              >
                Paso →
              </button>
              <button type="button" className="ghost" onClick={goEnd} disabled={step >= lastIdx}>
                Ir al final
              </button>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  if (playing) {
                    setPlaying(false);
                    return;
                  }
                  if (step >= lastIdx) {
                    setStep(0);
                  }
                  setPlaying(true);
                }}
                disabled={!hasHist}
              >
                {playing ? "Pausa" : "Reproducir (auto, 1 s/paso)"}
              </button>
            </div>
            {hasHist && paso && (
              <p className="muted" style={{ fontSize: "0.82rem", margin: "0.4rem 0 0" }}>
                Paso {safeStep + 1} de {lastIdx + 1}
              </p>
            )}
          </>
        )}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2 style={{ marginTop: 0 }}>Resumen: todas las filas (después de parada aceptadora)</h2>
        {errU ? (
          <p className="muted">Revisa los umbrales.</p>
        ) : resumen.length === 0 ? (
          <p className="muted">Añade al menos un curso.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.tbl} aria-label="Resumen de prioridades">
              <thead>
                <tr>
                  <th>Curso</th>
                  <th>Pend.</th>
                  <th>Prioridad</th>
                  <th>Cinta final (lectura/escritura)</th>
                </tr>
              </thead>
              <tbody>
                {resumen.map((r) => (
                  <tr key={`${r.nombre}-${r.pend}`}>
                    <td>{r.nombre}</td>
                    <td style={{ textAlign: "right" }}>{r.pend}</td>
                    <td>
                      <span className={prioridadClass(r.prioridad)}>
                        {prioridadLabel(r.prioridad)}
                      </span>
                    </td>
                    <td>
                      <code className={styles.cintaCode}>{r.cintaFinal}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <EducationPanel />
      </div>

      <footer className="muted" style={{ fontSize: "0.85rem", margin: "1.5rem 0" }}>
        React + Vite; la lógica está en <code>src/turing/turingMachine.ts</code>. En la
        terminal: ir a <code>turing-app</code> y ejecutar{" "}
        <code>npm run dev</code>.
      </footer>
    </div>
  );
}
