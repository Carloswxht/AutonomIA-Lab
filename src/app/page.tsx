import { Apps, Garantia } from "@/components/Apps";
import { MarcaConLema } from "@/components/Marca";
import { enlaceWhatsApp } from "@/lib/contacto";
import { PERFILES } from "@/lib/servicios";
import { ReenviarEnlace } from "./ReenviarEnlace";
import styles from "./page.module.css";

function IconoWhatsApp() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.whatsapp}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.9-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.2-.2-.4-.3Z" />
    </svg>
  );
}

const WHATSAPP = enlaceWhatsApp("Hola, me gustaría hablar con un asesor de autonomIA Lab.");

// Cabecera decidida por Carlos el 31 dic. La quinta ventaja será «Ayuda a cualquier hora» (asistente las 24 horas)
// cuando el asistente de IA funcione y avise de que es una IA; mientras tanto, ayuda por WhatsApp.
const VENTAJAS = [
  {
    titulo: "Sabes en qué punto está todo.",
    texto:
      "Cada cliente, cada trabajo y cada empleado, al día y en línea. Y los informes que necesitas, desde tu móvil, estés donde estés.",
  },
  {
    titulo: "Fácil desde el primer día.",
    texto: "No necesitas conocimientos técnicos: son herramientas potentísimas y muy sencillas de usar.",
  },
  { titulo: "Precio claro y sin permanencia.", texto: "Sabes lo que pagas cada mes y te vas cuando quieras." },
  { titulo: "Tus datos son tuyos.", texto: "Si un día te vas, te los llevas." },
  { titulo: "Ayuda rápida por WhatsApp.", texto: "Escríbenos y te ayudamos a resolver tus dudas." },
];

// Portada (Carlos, 26 oct): primero qué hacemos y las apps para probar; el acceso de miembros pasa al pie.
export default function Portada() {
  return (
    <>
      <ReenviarEnlace />
      <header className={styles.arriba}>
        <MarcaConLema />
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.halo} aria-hidden="true" />
          <div className={`${styles.wrap} ${styles.heroDentro}`}>
            <h1>Trabaja como una gran empresa, sin pagar como una.</h1>
            <p className={styles.lema}>
              Herramientas potentes para autónomos y pymes. Hechas para tu forma de trabajar.
            </p>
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
            <div className={styles.botones}>
              <a className={styles.asesor} href={WHATSAPP} target="_blank" rel="noopener noreferrer">
                <IconoWhatsApp />
                Escríbenos por WhatsApp
              </a>
              <a className={styles.verApps} href="#apps">
                Ver ejemplos
              </a>
            </div>
          </div>
        </section>

        <div className={styles.wrap}>
          <Apps />
          <Garantia />

          <section className={styles.servicios} aria-labelledby="t-servicios">
            <h2 id="t-servicios">Nuestros servicios</h2>
            <p className={styles.nota}>Inteligencia artificial y aplicaciones a medida</p>
            <ul className={styles.perfiles}>
              {PERFILES.map((p) => (
                <li key={p.clave}>
                  <a href={`/servicios/?para=${p.clave}`} className={styles.perfil}>
                    <span className={styles.perfilTexto}>
                      <strong>{p.boton}</strong>
                      <span>{p.detalle}</span>
                    </span>
                    <span className={styles.flecha} aria-hidden="true">
                      →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </>
  );
}
