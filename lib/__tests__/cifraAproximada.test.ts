import { describe, expect, it } from "vitest";
import { cifraAproximada } from "@/lib/formato";

describe("cifraAproximada", () => {
  it("redondea hacia abajo a la decena si es menor de 1.000", () => {
    expect(cifraAproximada(857)).toBe("+850");
    expect(cifraAproximada(850)).toBe("+850");
    expect(cifraAproximada(999)).toBe("+990");
    expect(cifraAproximada(12)).toBe("+10");
  });
  it("redondea hacia abajo a la centena desde 1.000, con punto de miles", () => {
    expect(cifraAproximada(2961)).toBe("+2.900");
    expect(cifraAproximada(1000)).toBe("+1.000");
    expect(cifraAproximada(11777)).toBe("+11.700");
  });
  it("menos de 10 va exacta", () => {
    expect(cifraAproximada(7)).toBe("+7");
  });
});
