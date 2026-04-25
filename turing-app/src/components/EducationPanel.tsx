import styles from "./EducationPanel.module.css";

export function EducationPanel() {
  return (
    <section className={styles.root} id="poder-turing" aria-labelledby="poder-turing-h2">
      <h2 id="poder-turing-h2" className={styles.title}>
        Qué aporta (de verdad) el modelo de máquina de Turing
      </h2>

      <div className={styles.sections}>
        <article className={styles.block}>
          <h3>Qué estás viendo en esta simulación</h3>
          <p>
            Cada <strong>curso</strong> y su <strong>cantidad de tareas pendientes</strong> se
            representan en una <strong>cinta de símbolos</strong> (por ejemplo:{" "}
            <code className={styles.kbd}>Matemáticas#10#</code>). Un <strong>autómata de control
            (estado finito)</strong> aplica <strong>transiciones</strong>: según el estado actual
            y el contenido, decide la siguiente acción, hasta una <strong>parada
            aceptadora</strong>. Eso conecta con la idea de “máquina de Turing” aunque aquí el
            número se toma de forma legible: la idea de principios es leer, comparar, escribir y
            <strong> extender</strong> la cinta a la derecha.
          </p>
        </article>

        <article className={styles.block}>
          <h3>En qué consiste su “poder” (lenguajes y tesis de Church–Turing)</h3>
          <p>
            La definición de máquina de Turing aporta <strong>un límite y un estándar</strong>: lo
            que, de forma informal, <strong>es algoritmizable</strong> (intuitivamente: con pasos
            mecánicos) se identifica, en la
            práctica, con “lo computable con una MT”. Tesis de Church–Turing: todo lo
            algorítmicamente computable (intuición) coincide con lo computable por el modelo MT
            (u otros formalismos equivalentes), salvo cuestiones de <strong>en tiempo y recursos
            reales</strong> en un ordenador.
          </p>
          <p>
            Lo importante no es <em>usar cinta física</em> hoy, sino que <strong>lo que puedes
            implementar con estados, memoria creciente y bucles (como hace un programa) encaja
            con esa clase de cómputo</strong>. Cualquier lenguaje de programación con variables,
            aritmética, condicionales e iteración/recursión (un subconjunto fiel de
            algoritmos) reproduce la idea de <strong>completitud Turing (Turing-completo)</strong>:
            “suficientemente expresivo para ser equivalente, en qué se puede programar, a la MT
            (salvo trucos técnicos y límites por tiempo/memoria)”.
          </p>
        </article>

        <article className={styles.block}>
          <h3>Relación con este clasificador de prioridades</h3>
          <p>
            Clasificar por umbrales es un <strong>algoritmo sencillo</strong>: encaja con “lo
            programable en cualquier lenguaje general”. No es, por sí solo, un resultado profundo
            de “qué lenguaje formal describe este problema” (casi nada, si lo codificas en binario
            con separadores, es una función total sobre cadenas finitas). Sí enseña el <strong>flujo
            de un cómputo en pasos</strong>: cinta, estados, transición, halting — la misma
            “filosofía” con la que se estudian problemas indecidibles, reducciones, etc. en
            <strong> teoría de la computación</strong>.
          </p>
        </article>
      </div>
    </section>
  );
}
