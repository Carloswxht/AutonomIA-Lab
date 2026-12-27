import { describe, expect, it } from "vitest";
import { resumenMiembro } from "./miembro";
import type { Yo } from "./sesion";

const cliente = (tipo: string, productos: string[]) =>
  ({
    tipo: "miembro",
    nombre: "Ana",
    email: "ana@ejemplo.test",
    cliente: { negocio_id: 1, nombre: "Timón", tipo, rol: "admin", productos },
  }) as unknown as Yo;

describe("resumenMiembro · Tus aplicaciones (bases v30)", () => {
  it("enseña todas las apps encendidas de la empresa, con la principal la primera", () => {
    const r = resumenMiembro(cliente("turnos", ["multibar", "suelos", "turnos"]));
    expect(r.aplicaciones.map((p) => p.clave)).toEqual(["turnos", "multibar", "suelos"]);
    expect(r.negocio).toBe("Timón");
    expect(r.accesoTotal).toBe(true);
  });

  it("no enseña una app que aún no está en el registro de productos", () => {
    const r = resumenMiembro(cliente("turnos", ["fichaje", "turnos"]));
    expect(r.aplicaciones.map((p) => p.clave)).toEqual(["turnos"]);
  });

  it("sin apps encendidas, la lista sale vacía", () => {
    expect(resumenMiembro(cliente("turnos", [])).aplicaciones).toEqual([]);
  });
});
