import { describe, expect, it } from "vitest";
import { appsDelNegocio, PRODUCTOS } from "./productos";

describe("appsDelNegocio", () => {
  it("enseña todas las apps del registro, la principal primero y luego las encendidas", () => {
    const apps = appsDelNegocio(
      [
        { producto: "turnos", activo: true, desde: "2026-12-13T10:00:00Z" },
        { producto: "suelos", activo: true, desde: "2026-12-20T10:00:00Z" },
        { producto: "gymbro", activo: false, desde: "2026-11-01T10:00:00Z" },
      ],
      "turnos",
    );
    expect(apps).toHaveLength(PRODUCTOS.length);
    expect(apps.map((a) => a.producto.clave).slice(0, 3)).toEqual(["turnos", "suelos", "gymbro"]);
    expect(apps[0]).toMatchObject({ principal: true, activa: true, registrada: true });
    expect(apps[2]).toMatchObject({ activa: false, desde: "2026-11-01T10:00:00Z" });
    expect(apps.find((a) => a.producto.clave === "multibar")).toMatchObject({ activa: null, desde: null, principal: false });
  });

  it("enseña una app antigua que está en la base, sin dejar cambiarla, y oculta las que no tiene", () => {
    const apps = appsDelNegocio([{ producto: "giralda", activo: false, desde: "2026-10-01T10:00:00Z" }], "suelos");
    const antigua = apps.find((a) => a.producto.clave === "giralda");
    expect(antigua).toMatchObject({ registrada: false, activa: false });
    expect(apps[0].producto.clave).toBe("suelos");
    expect(apps[0].activa).toBeNull();
  });
});
