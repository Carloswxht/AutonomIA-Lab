import styles from "./Marca.module.css";

/** Marca en pantalla: [autonomIA Lab] con cursor parpadeante; las «a» son redondas, como en toda la web (Carlos, 16 dic). */
export function Marca() {
  return (
    <span className={styles.marca} aria-label="autonomIA Lab">
      autonomIA Lab
      <span className={styles.cursor} aria-hidden="true" />
    </span>
  );
}

/** Lema de la marca (Carlos, 3 dic: como en Facebook, «autonomIA Lab | Compite como los grandes»). */
export const LEMA = "Compite como los grandes";

/** Marca con el lema debajo, como un sello: portada y pie. */
export function MarcaConLema() {
  return (
    <span className={styles.conLema}>
      <Marca />
      <span className={styles.lema}>{LEMA}</span>
    </span>
  );
}
