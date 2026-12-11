// Link de filtro do Qconcursos no cronograma: o endereço traz o filtro (disciplinas, banca, anos), e o app mostra isso
// no botão, em vez de só "qconcursos.com", para o aluno ver de que assunto é cada filtro e qual dos dois do dia abre.
// Códigos de banca do Qconcursos que aparecem nos cronogramas.
const BANCAS: Record<string, string> = { "2": "Cebraspe" };
// Disciplinas de cada filtro do cronograma da DPE-RN (o código do Qconcursos de cada dia, com as disciplinas do dia).
const DISCIPLINAS: Record<string, string> = {
  "2,3": "Constitucional e Administrativo",
  "9": "Direito Penal",
  "8,76,89,186,188,211,497,519,534,579,593": "Civil, Consumidor e Difusos",
  "10,214": "Processo Penal e Direitos Humanos",
  "233,246": "ECA e Princípios Institucionais",
  "560": "Processo Civil",
};

export function qconcursosFilterLabel(href: string): string | null {
  let url: URL;
  try { url = new URL(href); } catch { return null; }
  if (!/(^|\.)qconcursos\.com$/i.test(url.hostname) || !url.pathname.includes("/questoes")) return null;
  const bancas = url.searchParams.getAll("examining_board_ids[]");
  const anos = url.searchParams.getAll("publication_year[]").map(Number).filter(Number.isInteger).sort((a, b) => a - b);
  const banca = bancas.length === 0 ? "todas as bancas" : bancas.length === 1 ? (BANCAS[bancas[0]] ?? "banca do filtro") : `${bancas.length} bancas`;
  const periodo = anos.length === 0 ? "" : anos.length === 1 ? ` · ${anos[0]}` : ` · ${anos[0]} a ${anos.at(-1)}`;
  const ids = [...new Set(url.searchParams.getAll("discipline_ids[]"))].sort((a, b) => Number(a) - Number(b)).join(",");
  const assunto = DISCIPLINAS[ids];
  return `Qconcursos${assunto ? `: ${assunto}` : ""} · ${banca}${periodo}`;
}

// "page=2" no link do material abre a 2ª página do resultado e pula as 20 primeiras questões do filtro: o app abre o
// mesmo filtro desde a 1ª página. O resto do endereço fica como está no cronograma.
export function qconcursosHref(href: string): string {
  let url: URL;
  try { url = new URL(href); } catch { return href; }
  if (!/(^|\.)qconcursos\.com$/i.test(url.hostname) || !url.searchParams.has("page")) return href;
  return href.replace(/([?&])page=\d*(&|$)/, (_match, before: string, after: string) => (after ? before : "")).replace(/\?$/, "");
}
