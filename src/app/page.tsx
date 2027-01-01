import Link from "next/link";
import { MarcaConLema } from "@/components/Marca";
import { IconoWhatsApp } from "@/components/IconoWhatsApp";
import { enlaceWhatsApp } from "@/lib/contacto";
import { ReenviarEnlace } from "./ReenviarEnlace";
import styles from "./page.module.css";

const WHATSAPP = enlaceWhatsApp("Hola, me gustaría hablar con un asesor de autonomIA Lab.");

// Cabecera decidida por Carlos el 31 dic. La quinta ventaja será «Ayuda a cualquier hora» (asistente las 24 horas)
// cuando el asistente de IA funcione y avise de que es una IA; mientras tanto, ayuda por WhatsApp.
const VENTAJAS = [
  {
    titulo: "Sabes en qué punto está todo.",
    texto: "Clientes, trabajos, empleados y equipos, en línea desde tu móvil.",
  },
  {
    titulo: "Fácil desde el primer día.",
    texto: "No necesitas conocimientos técnicos: son herramientas potentísimas y muy sencillas de usar.",
  },
  { titulo: "Precio claro y sin permanencia.", texto: "Sabes lo que pagas cada mes y te vas cuando quieras." },
  { titulo: "Tus datos son tuyos.", texto: "Si un día te vas, te los llevas." },
  { titulo: "Ayuda rápida por WhatsApp.", texto: "Escríbenos y te ayudamos a resolver tus dudas." },
];

// «¿Cuál es tu caso?» (Carlos, 31 dic): diseño editorial, sin cajas ni iconos; cada fila lleva a su página.
const CASOS = [
  {
    href: "/autonomos/",
    etiqueta: "Autónomos",
    frase: "Lo hago todo yo.",
    texto: "Deja de apagar fuegos. Tu día organizado y bajo control, para que todo marche.",
  },
  {
    href: "/pymes/",
    etiqueta: "Pymes",
    frase: "Tengo gente trabajando conmigo.",
    texto: "Tu equipo coordinado: sabes quién hace qué y qué está hecho.",
  },
];

// Portada (Carlos, 26 oct): primero qué hacemos y las apps para probar; el acceso de miembros pasa al pie.
export default function Portada() {
  return (
    <>
      <ReenviarEnlace />
      <main>
        <div className="fondo-marca">
          {/* Barra de arriba (Carlos, 1 ene): icono de la marca a la izquierda e «Iniciar sesión» a la derecha. */}
          <nav className={styles.barra} aria-label="Cuenta">
            <Link className={styles.icono} href="/" aria-label="autonomIA Lab, inicio">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/iconos/icono-pequeno.svg" alt="" width={32} height={32} />
            </Link>
            <Link className={styles.entrar} href="/entrar/">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="7" r="3.2" />
                <path d="M3.8 16.6c1.1-2.9 3.5-4.4 6.2-4.4s5.1 1.5 6.2 4.4" />
              </svg>
              Iniciar sesión
            </Link>
          </nav>
          <header className={styles.arriba}>
            <MarcaConLema />
          </header>

          <section className={styles.hero}>
            <div className={`${styles.wrap} ${styles.heroDentro}`}>
              {/* Titular en dos colores (Carlos, 1 ene): el beneficio en azul. */}
              <h1>
                Trabaja como una gran empresa, <span className={styles.destacado}>sin pagar como una.</span>
              </h1>
              <p className={styles.lema}>
                Herramientas potentes para autónomos y pymes. Hechas para tu forma de trabajar.
              </p>
              <div className={styles.botones}>
                <a className={styles.asesor} href={WHATSAPP} target="_blank" rel="noopener noreferrer">
                  <IconoWhatsApp className={styles.whatsapp} />
                  Escríbenos por WhatsApp
                </a>
              </div>
              <ul className={styles.ventajas}>
                {VENTAJAS.map((v) => (
                  <li key={v.titulo}>
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M3.5 8.5l3 3 6-7" />
                    </svg>
                    <span>
                      <strong>{v.titulo}</strong> {v.texto}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <div className={styles.wrap}>
          <section className={styles.servicios} aria-labelledby="t-servicios">
            <h2 id="t-servicios">¿Cuál es tu caso?</h2>
            <ul className={styles.perfiles}>
              {CASOS.map((c) => (
                <li key={c.href}>
                  <a href={c.href} className={styles.perfil}>
                    <span className={styles.etiquetaCaso}>{c.etiqueta}</span>
                    <span className={styles.frase}>«{c.frase}»</span>
                    <span className={styles.textoCaso}>{c.texto}</span>
                    <span className={styles.verPrecios}>
                      Ver precios y herramientas <span aria-hidden="true">→</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className={`fondo-marca ${styles.cierre}`} aria-labelledby="t-cierre">
          <div className={styles.wrap}>
            <h2 id="t-cierre">Tu negocio merece funcionar como el de los grandes.</h2>
            <div className={styles.botones}>
              <a className={styles.asesor} href={WHATSAPP} target="_blank" rel="noopener noreferrer">
                <IconoWhatsApp className={styles.whatsapp} />
                Cuéntanos tu caso por WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
