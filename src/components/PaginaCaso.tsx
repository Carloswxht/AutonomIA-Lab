import Link from "next/link";
import { IconoWhatsApp } from "@/components/IconoWhatsApp";
import { MarcaConLema } from "@/components/Marca";
import { Preguntas } from "@/components/Preguntas";
import { enlaceWhatsApp } from "@/lib/contacto";
import styles from "./caso.module.css";

// Páginas de cada caso (Autónomos y Pymes, textos de Carlos, 31 dic): misma estructura; cambian la cabecera,
// «¿Te suena?», «Así cambia tu día» y los ejemplos. Mismo enlace de WhatsApp que la portada.
const WHATSAPP = enlaceWhatsApp("Hola, me gustaría hablar con un asesor de autonomIA Lab.");

export type Caso = {
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  teSuena: string[];
  cambia: string[];
  /** Son demos: no se presentan como clientes ni llevan testimonios. */
  ejemplos: { nombre: string; texto: string; url: string }[];
};

const PASOS = [
  "Nos cuentas por WhatsApp qué te quita tiempo.",
  "Te preparamos una prueba funcionando.",
  "Si te convence, la usas. Sin permanencia.",
];

const PRECIOS = [
  { titulo: "Herramientas listas para usar", precio: "Desde 19 €/mes" },
  { titulo: "Herramientas a medida", precio: "Presupuesto cerrado y sin compromiso" },
];

export const EJEMPLOS = [
  { nombre: "Gymbro", texto: "Rutinas y seguimiento de clientes.", url: "https://gymbro.autonomialab.es" },
  { nombre: "MultiBar", texto: "Carta y pedidos por QR.", url: "https://carta.autonomialab.es" },
  { nombre: "SueloPro", texto: "Presupuestos, obras y cobros.", url: "https://suelos.autonomialab.es" },
];

function BotonWhatsApp() {
  return (
    <a className={styles.boton} href={WHATSAPP} target="_blank" rel="noopener noreferrer">
      <IconoWhatsApp className={styles.icono} />
      Cuéntanos tu caso por WhatsApp
    </a>
  );
}

export function PaginaCaso({ caso }: { caso: Caso }) {
  return (
    <>
      <main>
        <div className="fondo-marca">
          <header className={styles.arriba}>
            <Link href="/" aria-label="Ir a la portada">
              <MarcaConLema />
            </Link>
          </header>

          <section className={styles.hero}>
            <div className={`${styles.wrap} ${styles.heroDentro}`}>
              <p className={styles.etiqueta}>{caso.etiqueta}</p>
              <h1>{caso.titulo}</h1>
              <p className={styles.lema}>{caso.subtitulo}</p>
              <div className={styles.centro}>
                <BotonWhatsApp />
              </div>
            </div>
          </section>
        </div>

        <div className={styles.wrap}>
          <section className={styles.bloque} aria-labelledby="t-suena">
            <h2 id="t-suena">¿Te suena?</h2>
            <ul className={`${styles.lista} ${styles.aspas}`}>
              {caso.teSuena.map((t) => (
                <li key={t}>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
                  </svg>
                  {t}
                </li>
              ))}
            </ul>
            <p className={styles.destacada}>No es culpa tuya. Es que nadie te ha dado las herramientas.</p>
          </section>

          <section className={styles.bloque} aria-labelledby="t-cambia">
            <h2 id="t-cambia">Así cambia tu día</h2>
            <ul className={`${styles.lista} ${styles.checks}`}>
              {caso.cambia.map((t) => (
                <li key={t}>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                  {t}
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.bloque} aria-labelledby="t-funciona">
            <h2 id="t-funciona">Cómo funciona</h2>
            <ol className={styles.pasos}>
              {PASOS.map((t, i) => (
                <li key={t}>
                  <span className={styles.numero} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
          </section>

          <section className={styles.bloque} aria-labelledby="t-precios">
            <h2 id="t-precios">Precios</h2>
            <ul className={styles.tarjetas}>
              {PRECIOS.map((p) => (
                <li key={p.titulo} className={styles.tarjeta}>
                  <h3>{p.titulo}</h3>
                  <p className={styles.precio}>{p.precio}</p>
                </li>
              ))}
            </ul>
            <p className={styles.pequena}>Sin permanencia · Sin costes ocultos · Prueba antes de pagar</p>
          </section>

          <section className={styles.bloque} aria-labelledby="t-ejemplos">
            <h2 id="t-ejemplos">Ejemplos de lo que hacemos</h2>
            <ul className={styles.tarjetas}>
              {caso.ejemplos.map((e) => (
                <li key={e.nombre} className={styles.tarjeta}>
                  <h3>{e.nombre}</h3>
                  <p>{e.texto}</p>
                  <a
                    href={e.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.demo}
                    aria-label={`Probar demo de ${e.nombre}`}
                  >
                    Probar demo <span aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.bloque} aria-labelledby="t-preguntas">
            <h2 id="t-preguntas">Lo que más nos preguntan</h2>
            <Preguntas />
          </section>
        </div>

        <section className={`fondo-marca ${styles.cierre}`} aria-labelledby="t-cierre">
          <div className={styles.wrap}>
            <h2 id="t-cierre">Tu negocio merece funcionar como el de los grandes.</h2>
            <div className={styles.centro}>
              <BotonWhatsApp />
            </div>
          </div>
        </section>
      </main>

      <a
        className={styles.flotante}
        href={WHATSAPP}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbenos por WhatsApp"
      >
        <IconoWhatsApp className={styles.iconoFlotante} />
      </a>
    </>
  );
}
