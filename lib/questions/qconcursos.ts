// Link de filtro do Qconcursos no cronograma: o endereço traz o filtro (banca, anos), e o app mostra isso no botão,
// em vez de só "qconcursos.com" e "qconcursos.com (2)", para o aluno saber qual dos dois filtros do material abre.
// Códigos de banca do Qconcursos que aparecem nos cronogramas.
const BANCAS: Record<string, string> = { "2": "Cebraspe" };

export function qconcursosFilterLabel(href: string): string | null {
  let url: URL;
  try { url = new URL(href); } catch { return null; }
  if (!/(^|\.)qconcursos\.com$/i.test(url.hostname) || !url.pathname.includes("/questoes")) return null;
  const bancas = url.searchParams.getAll("examining_board_ids[]");
  const anos = url.searchParams.getAll("publication_year[]").map(Number).filter(Number.isInteger).sort((a, b) => a - b);
  const banca = bancas.length === 0 ? "todas as bancas" : bancas.length === 1 ? (BANCAS[bancas[0]] ?? "banca do filtro") : `${bancas.length} bancas`;
  const periodo = anos.length === 0 ? "" : anos.length === 1 ? ` · ${anos[0]}` : ` · ${anos[0]} a ${anos.at(-1)}`;
  return `Qconcursos · ${banca}${periodo}`;
}

// "page=2" no link do material abre a 2ª página do resultado e pula as 20 primeiras questões do filtro: o app abre o
// mesmo filtro desde a 1ª página. O resto do endereço fica como está no cronograma.
export function qconcursosHref(href: string): string {
  let url: URL;
  try { url = new URL(href); } catch { return href; }
  if (!/(^|\.)qconcursos\.com$/i.test(url.hostname) || !url.searchParams.has("page")) return href;
  return href.replace(/([?&])page=\d*(&|$)/, (_match, before: string, after: string) => (after ? before : "")).replace(/\?$/, "");
}
