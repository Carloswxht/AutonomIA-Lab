import styles from "./Marca.module.css";

/** Marca en pantalla: [autonomIA Lab] con cursor parpadeante; la primera «a» es la redonda (Carlos, 16 dic). */
export function Marca() {
  return (
    <span className={styles.marca} aria-label="autonomIA Lab">
      <span className={styles.aRedonda} aria-hidden="true">a</span>
      <span aria-hidden="true">utonomIA Lab</span>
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
