import type { ReactNode } from "react";
import type { Prioridad } from "../turing/turingMachine";
import styles from "./TapeView.module.css";

type Props = {
  cinta: string;
  posicion: number;
  prioridadDetectada: Prioridad | null;
};

function charKind(ch: string, inTag: boolean): "normal" | "hash" | "tag" {
  if (inTag) return "tag";
  if (ch === "#") return "hash";
  return "normal";
}

export function TapeView({ cinta, posicion, prioridadDetectada }: Props) {
  if (cinta.length === 0) {
    return (
      <div className={styles.wrap}>
        <p className="muted" style={{ fontSize: "0.85rem" }}>
          (Cinta vacía: aún no hay datos.)
        </p>
      </div>
    );
  }
  const cells: { ch: string; i: number; kind: "normal" | "hash" | "tag" }[] = [];
  let inTag = false;
  for (let i = 0; i < cinta.length; i++) {
    const ch = cinta[i]!;
    if (ch === "[") inTag = true;
    const kind = charKind(ch, inTag);
    cells.push({ ch, i, kind });
    if (ch === "]") inTag = false;
  }

  return (
    <div className={styles.wrap} role="img" aria-label="Cinta de la máquina de Turing">
      <p className={styles.caption}>
        Cada celda es un símbolo; la <strong>cab</strong> señala dónde “lee” o “escribe”
        (modelo con cinta unidimensional infinita a izquierda y derecha; aquí acotada al
        fragmento con datos y resultado).
      </p>
      <div className={styles.track}>
        {cells.map(({ ch, i, kind }) => {
          const isHead = i === posicion;
          const isUnder =
            isHead && kind === "tag" && prioridadDetectada
              ? prioridadHighlight(prioridadDetectada)
              : undefined;
          return (
            <div key={`${i}-${ch}`} className={styles.cellWrap}>
              {isHead && <span className={styles.head} aria-hidden title="Cabeza (cabezal)">▲</span>}
              <div
                className={[
                  styles.cell,
                  kind === "hash" && styles.hash,
                  kind === "tag" && styles.tag,
                  isHead && styles.headCell,
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={isUnder ? { borderColor: isUnder, boxShadow: `0 0 0 1px ${isUnder}` } : undefined}
              >
                <span className={styles.cellChar} title={`Índice ${i}`}>
                  {ch === " " ? "␣" : ch}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function prioridadHighlight(p: Prioridad): string {
  if (p === "urgente") return "var(--urgent)";
  if (p === "medio") return "var(--medium)";
  return "var(--low)";
}

export function StateBadge({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <span className={styles.badge} data-state={id}>
      {children}
    </span>
  );
}
