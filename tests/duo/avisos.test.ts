import { describe, expect, it } from "vitest";
import { avisoDoPlano, avisosGerais, proximosPrazos } from "@/lib/avisos";
import { daysUntilExam, examShort } from "@/lib/exam";

// Datas do Anexo I do Edital nº 1 – DPE/RN – Defensor (1º/12/2026). Meio-dia em Brasília = 15h UTC.
const at = (day: string) => new Date(`${day}T15:00:00Z`);
const ids = (day: string) => avisosGerais(at(day)).map((aviso) => aviso.id);

describe("contagem para a prova da DPE-RN", () => {
  it("conta até a objetiva de 4/4/2027", () => {
    expect(daysUntilExam(at("2026-12-02"))).toBe(123);
    expect(examShort(at("2026-12-02"))).toBe("Prova em 04/04/2027 · faltam 123 dias");
  });
});

describe("avisos do edital", () => {
  it("antes das inscrições avisa quando abrem, o edital, os cronogramas e os simulados", () => {
    expect(ids("2026-12-02")).toEqual(["inscricoes-abrem", "edital-publicado", "cronogramas-pos-edital", "simulados-domingo"]);
    expect(avisosGerais(at("2026-12-02"))[0].titulo).toBe("Inscrições abrem em 13 dias: 15/12/2026, às 10h");
  });
  it("durante as inscrições, fica urgente na última semana", () => {
    const [primeiro] = avisosGerais(at("2026-12-20"));
    expect(primeiro).toMatchObject({ id: "inscricoes-abertas", urgente: false });
    expect(avisosGerais(at("2027-01-10"))[0]).toMatchObject({ id: "inscricoes-abertas", urgente: true, titulo: "Inscrições abertas: terminam em 3 dias (13/1, às 18h)" });
    expect(avisosGerais(at("2027-01-13"))[0].titulo).toBe("Inscrições terminam hoje, às 18h");
  });
  it("depois das inscrições lembra a taxa, e depois da prova não sobra aviso", () => {
    expect(avisosGerais(at("2027-02-12"))[0]).toMatchObject({ id: "taxa", urgente: true });
    expect(ids("2027-02-20")).toEqual(["edital-publicado", "cronogramas-pos-edital", "simulados-domingo"]);
    expect(ids("2027-04-04")).toEqual(["edital-publicado", "cronogramas-pos-edital"]);
    expect(ids("2027-04-05")).toEqual([]);
  });
});

describe("próximas datas do edital", () => {
  it("mostra só o que não passou, com o período em andamento marcado", () => {
    const prazos = proximosPrazos(at("2026-12-20"));
    expect(prazos[0]).toMatchObject({ id: "inscricoes", agora: true, quando: "15/12/2026 a 13/1/2027 · em andamento, termina em 24 dias" });
    expect(prazos.at(-1)).toMatchObject({ id: "discursivas", quando: "16/5/2027 · em 147 dias" });
    expect(proximosPrazos(at("2027-04-05")).map((prazo) => prazo.id)).toEqual(["gabarito", "resultado-objetiva", "discursivas"]);
    expect(proximosPrazos(at("2027-05-17"))).toEqual([]);
  });
});

describe("aviso de cada cronograma", () => {
  it("é específico para 3h, 4h, 6h e para o cronograma próprio", () => {
    expect(avisoDoPlano("3h")?.id).toBe("plano-3h-pos-edital");
    expect(avisoDoPlano("4h")?.texto).toContain("Vade Esperto");
    expect(avisoDoPlano("3h")?.texto).not.toContain("Vade Esperto");
    expect(avisoDoPlano("6h")?.texto).toContain("1h de questões");
    expect(avisoDoPlano("proprio")?.id).toBe("plano-proprio-pos-edital");
    expect(avisoDoPlano(null)).toBeNull();
    expect(avisoDoPlano("toString")).toBeNull();
  });
});
