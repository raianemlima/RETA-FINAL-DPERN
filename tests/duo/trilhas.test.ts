import { beforeEach, describe, expect, it, vi } from "vitest";
import { isPasso, isTrilhaKey, passoKey, passoNumber, trilhaDoPlano, trilhaKey } from "@/lib/trilhas";
import { passosOf, splitByWeekday } from "@/lib/study-plan-view";

// O anexo de uma trilha como o Word do cronograma vira HTML: uma tabela "PASSO n | título" por passo.
const passo = (n: number | string, titulo: string) => `<table><tr><td><p><strong>PASSO ${n}</strong></p></td><td><p><strong>${titulo} </strong></p></td></tr></table>`;
const TRILHA = `<table><tr><td><p><strong>ATENÇÃO Caminhe no seu ritmo</strong></p></td><td></td></tr></table>`
  + passo(1, "Doutrina") + `<p>Leia o Ebook de Reta Final.</p>`
  + passo(2, "Revisão de base") + `<p>Revise seus cadernos.</p><p><strong>Prof, eu não tenho?</strong> Pule.</p>`
  + passo(3, "Letra da lei") + `<ol><li><a href="https://www.planalto.gov.br/emc141.htm">planalto.gov.br ↗</a></li></ol>`;

describe("Trilhas Inteligentes em passos", () => {
  it("a chave da trilha vem do título e é a mesma com ou sem acento", () => {
    expect(trilhaKey("DIREITO CONSTITUCIONAL")).toBe("direito-constitucional");
    expect(trilhaKey("PRINCÍPIOS INSTITUCIONAIS DA DPE")).toBe("principios-institucionais-da-dpe");
    expect(trilhaKey("Direito do Consumidor e Difusos e Coletivos ")).toBe("direito-do-consumidor-e-difusos-e-coletivos");
    expect(isTrilhaKey(trilhaKey("DIREITO DA CRIANÇA E DO ADOLESCENTE"))).toBe(true);
    expect(passoKey("direito-penal", 4)).toBe("direito-penal|4");
  });
  it("cada cronograma tem a sua marcação (a ordem dos passos muda entre o de 3h e o de 4h)", () => {
    expect(trilhaDoPlano("3h", "direito-penal")).toBe("3h-direito-penal");
    expect(trilhaDoPlano("4h", "direito-penal")).not.toBe(trilhaDoPlano("3h", "direito-penal"));
    expect(isTrilhaKey(trilhaDoPlano("proprio", trilhaKey("DIREITO DA CRIANÇA E DO ADOLESCENTE")))).toBe(true);
  });
  it("reconhece só a célula 'PASSO n'", () => {
    expect(passoNumber(" PASSO  12 ")).toBe(12);
    expect(passoNumber("Passo 1")).toBe(1);
    expect(passoNumber("PASSO 1: Doutrina")).toBeNull();
    expect(passoNumber("ATIVIDADE 1")).toBeNull();
    expect(passoNumber("PASSO 0")).toBeNull();
  });
  it("separa a introdução e cada passo com o seu conteúdo", () => {
    const parsed = passosOf(TRILHA)!;
    expect(parsed.intro).toContain("Caminhe no seu ritmo");
    expect(parsed.passos.map(({ numero, titulo }) => [numero, titulo])).toEqual([[1, "Doutrina"], [2, "Revisão de base"], [3, "Letra da lei"]]);
    expect(parsed.passos[0].html).toBe("<p>Leia o Ebook de Reta Final.</p>");
    expect(parsed.passos[1].html).toContain("Pule.");
    expect(parsed.passos[2].html).toContain('href="https://www.planalto.gov.br/emc141.htm"');
    expect(parsed.passos.some((item) => item.html.includes("PASSO"))).toBe(false);
  });
  it("anexo sem passos (ou com um só) continua texto corrido", () => {
    expect(passosOf("<p>Semana 1</p><table><tr><td>ATIVIDADE 1</td></tr></table>")).toBeNull();
    expect(passosOf(passo(1, "Doutrina") + "<p>texto</p>")).toBeNull();
  });
  it("passo repetido no Word não vira dois", () => {
    expect(passosOf(passo(1, "A") + "<p>a</p>" + passo(1, "A de novo") + "<p>b</p>" + passo(2, "B"))!.passos.map((item) => item.numero)).toEqual([1, 2]);
  });
  it("no cronograma, as trilhas depois dos dias ficam disponíveis como anexos", () => {
    const view = splitByWeekday(`<p>SEGUNDA FEIRA</p><p>dia</p><h1>DIREITO CONSTITUCIONAL</h1>${TRILHA}`);
    expect(view.anexos[0].titulo).toBe("DIREITO CONSTITUCIONAL");
    expect(passosOf(view.anexos[0].html)?.passos).toHaveLength(3);
  });
  it("valida a chave e o número do passo", () => {
    expect(isTrilhaKey("direito-penal")).toBe(true);
    for (const bad of ["", "Direito Penal", "direito--penal", "-penal", "x".repeat(81), 3]) expect(isTrilhaKey(bad)).toBe(false);
    expect(isPasso(1)).toBe(true);
    for (const bad of [0, 201, 1.5, "1"]) expect(isPasso(bad)).toBe(false);
  });
});

const student = vi.fn();
type Row = { user_id: string; trilha: string; passo: number };
let rows: Row[] = [];
let failure: { code?: string; message: string } | null = null;
const supabase = { from: () => {
  const filters: [string, unknown][] = [];
  let deleting = false;
  const query = {
    select: () => query,
    eq: (column: string, value: unknown) => {
      filters.push([column, value]);
      if (filters.length === 1 && !deleting) return Promise.resolve(failure ? { data: null, error: failure } : { data: rows.filter((row) => row.user_id === value), error: null });
      if (deleting && filters.length === 3) { rows = rows.filter((row) => !filters.every(([c, v]) => row[c as keyof Row] === v)); return Promise.resolve({ error: failure }); }
      return query;
    },
    upsert: async (row: Row) => { if (failure) return { error: failure }; rows = rows.filter((other) => !(other.user_id === row.user_id && other.trilha === row.trilha && other.passo === row.passo)); rows.push(row); return { error: null }; },
    delete: () => { deleting = true; return query; },
  };
  return query;
} };
vi.mock("@/lib/server/auth", () => ({ requireStudent: () => student() }));
import { GET, PUT } from "@/app/api/cronograma/trilhas/route";
const put = (body: unknown) => PUT(new Request("http://app/api/cronograma/trilhas", { method: "PUT", body: JSON.stringify(body) }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_PIPELINE_V2", "true");
  student.mockResolvedValue({ supabase, user: { id: "u1" } });
  rows = []; failure = null;
});

describe("API dos passos das trilhas", () => {
  it("marca, lista e desmarca, só do próprio aluno", async () => {
    expect((await put({ trilha: "direito-constitucional", passo: 1, feito: true })).status).toBe(200);
    await put({ trilha: "direito-constitucional", passo: 2, feito: true });
    await put({ trilha: "direito-penal", passo: 1, feito: true });
    expect(await (await GET()).json()).toEqual({ disponivel: true, feitos: ["direito-constitucional|1", "direito-constitucional|2", "direito-penal|1"] });
    await put({ trilha: "direito-constitucional", passo: 2, feito: false });
    expect((await (await GET()).json()).feitos).toEqual(["direito-constitucional|1", "direito-penal|1"]);
    expect(rows.every((row) => row.user_id === "u1")).toBe(true);
  });
  it("marcar duas vezes não duplica", async () => {
    await put({ trilha: "direito-civil", passo: 3, feito: true });
    await put({ trilha: "direito-civil", passo: 3, feito: true });
    expect(rows).toHaveLength(1);
  });
  it("recusa dados inválidos", async () => {
    expect((await put({ trilha: "Direito Civil", passo: 1, feito: true })).status).toBe(400);
    expect((await put({ trilha: "direito-civil", passo: "1", feito: true })).status).toBe(400);
    expect((await put({ trilha: "direito-civil", passo: 0, feito: true })).status).toBe(400);
    expect((await put({ trilha: "direito-civil", passo: 1, feito: "sim" })).status).toBe(400);
    expect(rows).toEqual([]);
  });
  it("sem a migração 0025, a tela recebe 'indisponível'", async () => {
    failure = { code: "PGRST205", message: "Could not find the table 'public.trilha_passos'" };
    expect(await (await GET()).json()).toEqual({ disponivel: false, feitos: [] });
    expect((await put({ trilha: "direito-penal", passo: 1, feito: true })).status).toBe(503);
  });
});
