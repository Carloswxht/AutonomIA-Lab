import { describe, expect, it } from "vitest";
import { resumenMiembro } from "./miembro";
import type { Yo } from "./sesion";

const cliente = (tipo: string, productos: string[], slug: string | null = "timon") =>
  ({
    tipo: "miembro",
    nombre: "Ana",
    email: "ana@ejemplo.test",
    cliente: {
      negocio_id: 1,
      nombre: "Timón",
      tipo,
      rol: "admin",
      productos,
      slug,
    },
  }) as unknown as Yo;

describe("resumenMiembro · Tus aplicaciones (bases v30)", () => {
  it("enseña todas las apps encendidas de la empresa, con la principal la primera", () => {
    const r = resumenMiembro(cliente("turnos", ["multibar", "suelos", "turnos"]));
    expect(r.aplicaciones.map((p) => p.clave)).toEqual(["turnos", "multibar", "suelos"]);
    expect(r.negocio).toBe("Timón");
    expect(r.accesoTotal).toBe(true);
  });

  it("no enseña una app que aún no está en el registro de productos", () => {
    const r = resumenMiembro(cliente("turnos", ["rutas", "turnos"]));
    expect(r.aplicaciones.map((p) => p.clave)).toEqual(["turnos"]);
  });

  it("sin apps encendidas, la lista sale vacía", () => {
    expect(resumenMiembro(cliente("turnos", [])).aplicaciones).toEqual([]);
  });

  it("cada app abre con el enlace de la empresa (su nombre, colores y logo)", () => {
    const r = resumenMiembro(cliente("turnos", ["gymbro", "multibar", "suelos", "turnos"]));
    expect(r.aplicaciones.map((p) => p.url)).toEqual([
      "https://turnos.autonomialab.es/?e=timon",
      "https://gymbro.autonomialab.es/?g=timon",
      "https://carta.autonomialab.es/panel/?bar=timon",
      "https://suelos.autonomialab.es/panel.html?empresa=timon",
    ]);
  });

  it("sin slug, o con uno raro, abre la dirección general (nunca la imagen de otra empresa)", () => {
    expect(resumenMiembro(cliente("turnos", ["turnos"], null)).aplicaciones[0].url).toBe(
      "https://turnos.autonomialab.es",
    );
    expect(resumenMiembro(cliente("turnos", ["turnos"], "a&b=c")).aplicaciones[0].url).toBe(
      "https://turnos.autonomialab.es",
    );
  });
  it("Fichaje, ya registrado, sale y abre con el enlace de su empresa", () => {
    const r = resumenMiembro(cliente("fichaje", ["fichaje"], "prueba"));
    expect(r.aplicaciones.map((p) => [p.nombre, p.url])).toEqual([["Fichaje", "https://fichaje.autonomialab.es/?e=prueba"]]);
  });
});
