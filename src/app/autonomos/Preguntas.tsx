import styles from "./autonomos.module.css";

const PREGUNTAS = [
  { p: "¿Y si no sé usarla?", r: "Te la dejamos montada y te enseñamos." },
  { p: "¿Y si me quiero ir?", r: "Te vas cuando quieras, y tus datos son tuyos." },
];

/** Preguntas desplegables con <details>: funcionan sin JavaScript y con el teclado. */
export function Preguntas() {
  return (
    <div className={styles.preguntas}>
      {PREGUNTAS.map((q) => (
        <details key={q.p} className={styles.pregunta}>
          <summary>{q.p}</summary>
          <p>{q.r}</p>
        </details>
      ))}
    </div>
  );
}
