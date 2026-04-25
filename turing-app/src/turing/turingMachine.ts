/**
 * Cinta `CURSO#N#` y transiciones hasta parada; se añade `posicion` (cabeza) para la visualización.
 */
export const Estado = {
  INICIO: "INICIO",
  LEYENDO_NUMERO: "LEYENDO_NUMERO",
  EVALUANDO_URGENTE: "EVALUANDO_URGENTE",
  EVALUANDO_MEDIO: "EVALUANDO_MEDIO",
  CATEGORIA_BAJA: "CATEGORIA_BAJA",
  CATEGORIA_MEDIA: "CATEGORIA_MEDIA",
  CATEGORIA_URGENTE: "CATEGORIA_URGENTE",
  ESCRITURA_RESULTADO: "ESCRITURA_RESULTADO",
  PARADA: "PARADA",
} as const;

export type EstadoId = (typeof Estado)[keyof typeof Estado];

export type Prioridad = "urgente" | "medio" | "bajo";

export type PasoSimulacion = {
  estado: EstadoId;
  posicion: number;
  cinta: string;
  nota: string;
  cursoLeido: string;
  pendientes: number | null;
  prioridad: Prioridad | null;
};

export type ReglaUmbrales = {
  minUrgente: number;
  minMedio: number;
};

export const defaultUmbrales = (): ReglaUmbrales => ({
  minUrgente: 8,
  minMedio: 3,
});

export function validarUmbrales(u: ReglaUmbrales): string | null {
  if (u.minMedio < 0) return "El mínimo para medio no puede ser negativo.";
  if (u.minUrgente <= u.minMedio) return "Debe cumplirse: min Medio < min Urgente.";
  return null;
}

function indicePrimerDigito(s: string): number {
  const h = s.indexOf("#");
  if (h < 0) return 0;
  return h + 1;
}

export class ClasificadorTuring {
  umbrales: ReglaUmbrales;
  cinta: string[] = [];
  posicion = 0;
  estado: EstadoId = Estado.INICIO;
  cursoActual = "";
  pendientes: number | null = null;
  categoria: Prioridad | null = null;
  historial: PasoSimulacion[] = [];

  constructor(umbrales: ReglaUmbrales) {
    this.umbrales = { ...umbrales };
  }

  private cintaStr(): string {
    return this.cinta.join("");
  }

  private registrar(nota: string, posOverride?: number) {
    const pos =
      posOverride !== undefined
        ? posOverride
        : this.posicion;
    this.historial.push({
      estado: this.estado,
      posicion: pos,
      cinta: this.cintaStr(),
      nota,
      cursoLeido: this.cursoActual,
      pendientes: this.pendientes,
      prioridad: this.categoria,
    });
  }

  cargarCurso(nombre: string, actividadesPendientes: number) {
    if (actividadesPendientes < 0) {
      throw new Error("Las actividades pendientes no pueden ser negativas.");
    }
    const bloque = `${nombre}#${actividadesPendientes}#`;
    this.cinta = [...bloque];
    this.posicion = 0;
    this.estado = Estado.INICIO;
    this.cursoActual = "";
    this.pendientes = null;
    this.categoria = null;
    this.historial = [];
    this.registrar("Cinta cargada; la cabeza inicia a la izquierda del dato.");
  }

  unPaso(): boolean {
    if (this.estado === Estado.PARADA) return false;

    if (this.estado === Estado.INICIO) {
      this.estado = Estado.LEYENDO_NUMERO;
      this.registrar(
        "Transición: buscar el separador y leer el número de pendientes.",
        0,
      );
      return true;
    }

    if (this.estado === Estado.LEYENDO_NUMERO) {
      const s = this.cintaStr();
      const idxHash = s.indexOf("#");
      if (idxHash < 0) {
        this.estado = Estado.PARADA;
        this.registrar("Error: no hay separador # en la cinta.");
        return false;
      }
      this.cursoActual = s.slice(0, idxHash).trim() || "?";
      const resto = s.slice(idxHash + 1);
      const cierre = resto.indexOf("#");
      const numS = cierre >= 0 ? resto.slice(0, cierre) : resto.trim();
      if (!/^\d+$/.test(numS)) {
        this.estado = Estado.PARADA;
        this.registrar("Número de pendientes no válido.");
        return false;
      }
      this.pendientes = parseInt(numS, 10);
      this.estado = Estado.EVALUANDO_URGENTE;
      this.registrar(
        `Dato leído: curso='${this.cursoActual}', pendientes=${this.pendientes}. La cabeza se sitúa sobre el número (comparación).`,
        indicePrimerDigito(s),
      );
      return true;
    }

    if (this.pendientes === null) {
      this.estado = Estado.PARADA;
      this.registrar("Estado inválido: sin pendientes.");
      return false;
    }

    const p = this.pendientes;
    const { minUrgente: u, minMedio: m } = this.umbrales;
    const s0 = this.cintaStr();
    const headOnNum = indicePrimerDigito(s0);

    if (this.estado === Estado.EVALUANDO_URGENTE) {
      if (p >= u) {
        this.estado = Estado.CATEGORIA_URGENTE;
        this.categoria = "urgente";
        this.registrar(
          `Comprueba: ${p} >= ${u} (umbral urgente) → pasa a estado de categoría URGENTE.`,
          headOnNum,
        );
      } else {
        this.estado = Estado.EVALUANDO_MEDIO;
        this.registrar(
          `Comprueba: ${p} < ${u} → sigue al árbol de decisión hacia el umbral MÉDIO.`,
          headOnNum,
        );
      }
      return true;
    }

    if (this.estado === Estado.EVALUANDO_MEDIO) {
      if (p >= m) {
        this.estado = Estado.CATEGORIA_MEDIA;
        this.categoria = "medio";
        this.registrar(
          `Comprueba: ${m} <= ${p} < ${u} → categoría MEDIO (prioridad media).`,
          headOnNum,
        );
      } else {
        this.estado = Estado.CATEGORIA_BAJA;
        this.categoria = "bajo";
        this.registrar(
          `Comprueba: ${p} < ${m} → categoría BAJA (mínima presión inmediata).`,
          headOnNum,
        );
      }
      return true;
    }

    if (
      this.estado === Estado.CATEGORIA_URGENTE ||
      this.estado === Estado.CATEGORIA_MEDIA ||
      this.estado === Estado.CATEGORIA_BAJA
    ) {
      this.estado = Estado.ESCRITURA_RESULTADO;
      const tag = this.categoria
        ? `[${this.categoria.toUpperCase()}]`
        : "[?]";
      this.cinta = [...this.cinta, ...tag.split("")];
      this.posicion = this.cinta.length - 1;
      this.registrar(
        "Escribe el resultado al final: la cinta se extiende a la derecha (operación básica de una MT: leer, escribir, mover, extender).",
        this.posicion,
      );
      return true;
    }

    if (this.estado === Estado.ESCRITURA_RESULTADO) {
      this.estado = Estado.PARADA;
      this.registrar("Parada aceptadora. El cómputo termina; no hay más transiciones para este dato.");
      this.posicion = this.cinta.length - 1;
      return false;
    }

    this.estado = Estado.PARADA;
    this.registrar("Parada inesperada.");
    return false;
  }

  ejecutarHastaParada(): Prioridad {
    while (this.unPaso()) {
      /* avanza */
    }
    if (this.categoria === null) {
      throw new Error("No se obtuvo categoría.");
    }
    return this.categoria;
  }
}

export function simularUnCurso(
  nombre: string,
  pend: number,
  umbrales: ReglaUmbrales,
): PasoSimulacion[] {
  const m = new ClasificadorTuring(umbrales);
  m.cargarCurso(nombre, pend);
  m.ejecutarHastaParada();
  return m.historial;
}

export function clasificacionResumida(
  cursos: { nombre: string; pend: number }[],
  umbrales: ReglaUmbrales,
): { nombre: string; pend: number; prioridad: Prioridad; cintaFinal: string }[] {
  return cursos.map(({ nombre, pend }) => {
    const t = new ClasificadorTuring(umbrales);
    t.cargarCurso(nombre, pend);
    const prioridad = t.ejecutarHastaParada();
    return {
      nombre,
      pend,
      prioridad,
      cintaFinal: t.cinta.join(""),
    };
  });
}
