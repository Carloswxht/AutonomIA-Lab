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

// «¿Cuál es tu caso?» (Carlos, 31 dic).
// Autónomos tiene su propia página desde el 31 dic; Pymes sigue en /servicios/ con su perfil.
const CASOS = [
  {
    clave: "autonomos",
    href: "/autonomos/",
    titulo: "Autónomos",
    pregunta: "¿Trabajas por tu cuenta?",
    texto: "Deja de apagar fuegos. Tu día organizado y bajo control, para que todo marche.",
  },
  {
    clave: "pymes",
    href: "/servicios/?para=pymes",
    titulo: "Pymes",
    pregunta: "¿Tienes varios empleados?",
    texto: "Tu equipo coordinado: sabes quién hace qué y qué está hecho.",
  },
];

/** Iconos de línea en azul: una persona (Autónomos) y un grupo (Pymes). */
function IconoCaso({ clave }: { clave: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.iconoCaso}>
      {clave === "autonomos" ? (
        <>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
        </>
      ) : (
        <>
          <circle cx="9" cy="8.5" r="3" />
          <path d="M3 19.5c0-3.1 2.7-5.2 6-5.2s6 2.1 6 5.2" />
          <circle cx="16.5" cy="7.5" r="2.5" />
          <path d="M15.6 12.9c.3 0 .6-.1.9-.1 2.6 0 4.5 1.7 4.5 4.3" />
        </>
      )}
    </svg>
  );
}

// Portada (Carlos, 26 oct): primero qué hacemos y las apps para probar; el acceso de miembros pasa al pie.
export default function Portada() {
  return (
    <>
      <ReenviarEnlace />
      <main>
        <div className="fondo-marca">
          <header className={styles.arriba}>
            <MarcaConLema />
          </header>

          <section className={styles.hero}>
            <div className={`${styles.wrap} ${styles.heroDentro}`}>
              <h1>Trabaja como una gran empresa, sin pagar como una.</h1>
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
                <li key={c.clave}>
                  <a href={c.href} className={styles.perfil}>
                    <IconoCaso clave={c.clave} />
                    <strong>{c.titulo}</strong>
                    <span className={styles.pregunta}>{c.pregunta}</span>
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
