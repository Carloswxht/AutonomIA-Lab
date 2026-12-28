import { afterEach, describe, expect, it, vi } from "vitest";
import { googleEncendido, leerVueltaGoogle } from "./google";

describe("leerVueltaGoogle", () => {
  it("lee las llaves que deja Google", () => {
    expect(leerVueltaGoogle("#access_token=a.b.c&expires_in=3600&refresh_token=r1&token_type=bearer")).toEqual({
      access_token: "a.b.c",
      refresh_token: "r1",
    });
  });
  it("lee el error", () => {
    expect(leerVueltaGoogle("#error=access_denied&error_description=Usuario+cancel%C3%B3")).toEqual({
      error: "Usuario canceló",
    });
  });
  it("sin nada de Google, null", () => {
    expect(leerVueltaGoogle("")).toBeNull();
    expect(leerVueltaGoogle("#apps")).toBeNull();
    expect(leerVueltaGoogle("#access_token=solo")).toBeNull();
  });
});

describe("googleEncendido", () => {
  afterEach(() => vi.unstubAllGlobals());
  const conAjustes = (cuerpo: unknown, ok = true) =>
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok, json: async () => cuerpo })),
    );

  it("sí cuando Supabase lo tiene encendido", async () => {
    conAjustes({ external: { google: true } });
    expect(await googleEncendido()).toBe(true);
  });
  it("no cuando está apagado, falla o no hay conexión", async () => {
    conAjustes({ external: { google: false } });
    expect(await googleEncendido()).toBe(false);
    conAjustes({}, false);
    expect(await googleEncendido()).toBe(false);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new Error("sin red"))),
    );
    expect(await googleEncendido()).toBe(false);
  });
});
