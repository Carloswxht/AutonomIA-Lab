import type { Metadata } from "next";
import Link from "next/link";
import { IconoWhatsApp } from "@/components/IconoWhatsApp";
import { MarcaConLema } from "@/components/Marca";
import { enlaceWhatsApp } from "@/lib/contacto";
import { Preguntas } from "./Preguntas";
import styles from "./autonomos.module.css";

export const metadata: Metadata = {
  title: "Autónomos — autonomIA Lab",
  alternates: { canonical: "/autonomos/" },
  description:
    "Herramientas para autónomos: clientes, trabajos, presupuestos y cobros al día desde tu móvil. Desde 19 €/mes, sin permanencia y prueba antes de pagar.",
};

// Página de Autónomos (textos de Carlos, 31 dic). Mismo enlace de WhatsApp que la portada.
const WHATSAPP = enlaceWhatsApp("Hola, me gustaría hablar con un asesor de autonomIA Lab.");

const TE_SUENA = [
  "Vas de un lado a otro resolviendo imprevistos.",
  "Te llaman mientras trabajas y se te olvidan cosas.",
  "Pierdes tiempo buscando presupuestos y mensajes.",
  "No sabes bien quién te debe dinero.",
  "Llegas a casa sin saber qué has dejado hecho.",
];

const CAMBIA = [
  "Empiezas sabiendo qué toca hoy.",
  "Trabajos, clientes y citas en orden y a mano. Todo marcha.",
  "Al acabar, sabes todo lo que has resuelto.",
];

const PASOS = [
  "Nos cuentas por WhatsApp qué te quita tiempo.",
  "Te preparamos una prueba funcionando.",
  "Si te convence, la usas. Sin permanencia.",
];

const PRECIOS = [
  { titulo: "Herramientas listas para usar", precio: "Desde 19 €/mes" },
  { titulo: "Herramientas a medida", precio: "Presupuesto cerrado y sin compromiso" },
];

// Son demos: no se presentan como clientes ni llevan testimonios.
const EJEMPLOS = [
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

export default function Autonomos() {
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
              <p className={styles.etiqueta}>Autónomos</p>
              <h1>Deja de apagar fuegos todo el día.</h1>
              <p className={styles.lema}>
                Organiza tu jornada para que todo marche. Y al acabar, sabrás todo lo que has resuelto.
              </p>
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
              {TE_SUENA.map((t) => (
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
              {CAMBIA.map((t) => (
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
              {EJEMPLOS.map((e) => (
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
