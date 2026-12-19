import { describe, expect, it } from "vitest";
import { festas, selo } from "@/lib/festas";

// Datas no horário de Brasília (UTC-3): 12h em Brasília = 15h UTC.
const at = (day: string, hour = "15:00") => new Date(`${day}T${hour}:00Z`);

describe("decoração de fim de ano do DPE-RN", () => {
  it("até o Natal: fase natal, com a contagem", () => {
    const f = festas(at("2026-12-19"))!;
    expect(f.fase).toBe("natal");
    expect(selo(f)).toBe("Faltam 6 dias para o Natal");
    expect(selo(festas(at("2026-12-24"))!)).toBe("Amanhã é Natal");
    expect(selo(festas(at("2026-12-25"))!)).toBe("Feliz Natal!");
  });
  it("de 26 a 31/12: virada do ano", () => {
    const f = festas(at("2026-12-26"))!;
    expect(f.fase).toBe("ano-novo");
    expect(selo(f)).toBe("Faltam 6 dias para 2027");
    expect(selo(festas(at("2026-12-31"))!)).toBe("Último dia de 2026");
  });
  it("some sozinha em 1º de janeiro (horário de Brasília), mesmo quando em UTC já é dia 1º", () => {
    expect(festas(at("2027-01-01", "02:59"))).not.toBeNull(); // 23h59 de 31/12 em Brasília
    expect(festas(at("2027-01-01", "03:00"))).toBeNull();     // 0h de 1º/1 em Brasília
    expect(festas(at("2027-01-15"))).toBeNull();
    expect(festas(at("2026-11-30"))).toBeNull();
  });
});
