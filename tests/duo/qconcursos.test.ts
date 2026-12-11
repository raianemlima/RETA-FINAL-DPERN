import { describe, expect, it } from "vitest";
import { qconcursosFilterLabel, qconcursosHref } from "@/lib/questions/qconcursos";

const BASE = "https://www.qconcursos.com/questoes-de-concursos/questoes?discipline_ids%5B%5D=9";

describe("qconcursosFilterLabel", () => {
  it("mostra a banca e os anos do filtro do cronograma", () => {
    expect(qconcursosFilterLabel(`${BASE}&examining_board_ids%5B%5D=2&job_ids%5B%5D=175&publication_year%5B%5D=2026&publication_year%5B%5D=2024&publication_year%5B%5D=2025`)).toBe("Qconcursos: Direito Penal · Cebraspe · 2024 a 2026");
  });
  it("sem banca no filtro: todas as bancas", () => {
    expect(qconcursosFilterLabel(`${BASE}&publication_year%5B%5D=2023&publication_year%5B%5D=2026`)).toBe("Qconcursos: Direito Penal · todas as bancas · 2023 a 2026");
    expect(qconcursosFilterLabel(BASE)).toBe("Qconcursos: Direito Penal · todas as bancas");
    expect(qconcursosFilterLabel("https://www.qconcursos.com/questoes-de-concursos/questoes?discipline_ids%5B%5D=3&discipline_ids%5B%5D=2")).toBe("Qconcursos: Constitucional e Administrativo · todas as bancas");
    expect(qconcursosFilterLabel("https://www.qconcursos.com/questoes-de-concursos/questoes?discipline_ids%5B%5D=77")).toBe("Qconcursos · todas as bancas");
  });
  it("banca desconhecida ou várias bancas", () => {
    expect(qconcursosFilterLabel(`${BASE}&examining_board_ids%5B%5D=99&publication_year%5B%5D=2025`)).toBe("Qconcursos: Direito Penal · banca do filtro · 2025");
    expect(qconcursosFilterLabel(`${BASE}&examining_board_ids%5B%5D=2&examining_board_ids%5B%5D=3`)).toBe("Qconcursos: Direito Penal · 2 bancas");
  });
  it("outros sites e endereços inválidos ficam de fora", () => {
    expect(qconcursosFilterLabel("https://scon.stj.jus.br/SCON/jt/jt.jsp")).toBeNull();
    expect(qconcursosFilterLabel("https://www.qconcursos.com/")).toBeNull();
    expect(qconcursosFilterLabel("wa.me/5588996086665")).toBeNull();
  });
});

describe("qconcursosHref", () => {
  it("tira a página do link e mantém o filtro", () => {
    expect(qconcursosHref(`${BASE}&page=2&per_page=20&sort=newest`)).toBe(`${BASE}&per_page=20&sort=newest`);
    expect(qconcursosHref(`${BASE}&per_page=20&page=2`)).toBe(`${BASE}&per_page=20`);
    expect(qconcursosHref("https://www.qconcursos.com/questoes-de-concursos/questoes?page=3")).toBe("https://www.qconcursos.com/questoes-de-concursos/questoes");
  });
  it("não mexe em links sem página nem em outros sites", () => {
    expect(qconcursosHref(`${BASE}&per_page=20`)).toBe(`${BASE}&per_page=20`);
    expect(qconcursosHref("https://a.com/x?page=2")).toBe("https://a.com/x?page=2");
  });
});
