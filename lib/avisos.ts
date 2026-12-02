import { daysUntilExam } from "@/lib/exam";
import type { PlanChoice } from "@/lib/study-plan";

// Avisos aos alunos depois do edital (Edital nº 1 – DPE/RN – Defensor, de 1º/12/2026, DOE/RN de 2/12/2026) e dos
// cronogramas pós-edital. Tudo aqui é calculado pela data de hoje no calendário de Brasília: um aviso some sozinho
// quando o prazo dele passa. O id entra na memória do navegador quando o aluno fecha o aviso; mude o id para que um
// aviso reescrito apareça de novo para todos.
export type Aviso = { id: string; icone: string; titulo: string; texto: string; urgente?: boolean; link?: { href: string; rotulo: string } };

export const EDITAL_SITE = "https://www.cebraspe.org.br/concursos/dpe_rn_26_defensor";

// Anexo I do edital (cronograma previsto). As datas podem mudar por edital posterior: confira sempre o site do Cebraspe.
export type Prazo = { id: string; titulo: string; inicio?: string; fim: string; detalhe?: string };
export const PRAZOS: Prazo[] = [
  { id: "inscricoes", titulo: "Inscrições e pedidos de isenção da taxa", inicio: "2026-12-15", fim: "2027-01-13", detalhe: "das 10h de 15/12/2026 às 18h de 13/1/2027 (horário de Brasília)" },
  { id: "foto", titulo: "Conferir a foto enviada na inscrição (e reenviar, se recusada)", inicio: "2027-01-14", fim: "2027-01-15", detalhe: "das 10h de 14/1 às 18h de 15/1/2027" },
  { id: "isencao", titulo: "Resultado provisório dos pedidos de isenção", fim: "2027-01-26" },
  { id: "taxa", titulo: "Último dia para pagar a taxa de inscrição", fim: "2027-02-16" },
  { id: "inscricao-deferida", titulo: "Relação provisória das inscrições deferidas", fim: "2027-03-03" },
  { id: "locais", titulo: "Edital da consulta aos locais de prova", fim: "2027-03-22" },
  { id: "objetiva", titulo: "Prova escrita objetiva", fim: "2027-04-04" },
  { id: "gabarito", titulo: "Gabaritos preliminares da objetiva", inicio: "2027-04-06", fim: "2027-04-08", detalhe: "consulta individual a partir das 19h de 6/4/2027" },
  { id: "resultado-objetiva", titulo: "Resultado final da objetiva e convocação para as discursivas", fim: "2027-05-04" },
  { id: "discursivas", titulo: "Provas escritas discursivas", fim: "2027-05-16" },
];

const br = (iso: string) => { const [year, month, day] = iso.split("-"); return `${Number(day)}/${Number(month)}/${year}`; };
const emDias = (days: number) => (days === 0 ? "hoje" : days === 1 ? "amanhã" : `em ${days} dias`);

export type PrazoAgora = Prazo & { quando: string; agora: boolean; dias: number };
// Prazos que ainda não passaram, do mais próximo ao mais distante.
export function proximosPrazos(now: Date): PrazoAgora[] {
  return PRAZOS.flatMap((prazo) => {
    const ate = daysUntilExam(now, prazo.fim)!; const desde = prazo.inicio ? daysUntilExam(now, prazo.inicio)! : ate;
    if (ate < 0) return [];
    const agora = desde <= 0 && Boolean(prazo.inicio);
    const data = prazo.inicio ? `${br(prazo.inicio)} a ${br(prazo.fim)}` : br(prazo.fim);
    const quando = agora ? `${data} · em andamento, termina ${emDias(ate)}` : `${data} · ${emDias(desde)}`;
    return [{ ...prazo, quando, agora, dias: desde }];
  });
}

// Avisos para todos os alunos, na tela inicial.
export function avisosGerais(now: Date): Aviso[] {
  const avisos: Aviso[] = [];
  const prova = daysUntilExam(now, "2027-04-04")!;
  const inscricoes = { abre: daysUntilExam(now, "2026-12-15")!, fecha: daysUntilExam(now, "2027-01-13")! };
  const taxa = daysUntilExam(now, "2027-02-16")!;

  // Prazo do candidato vem primeiro: perder a inscrição ou a taxa tira o aluno do concurso.
  if (inscricoes.abre > 0) avisos.push({ id: "inscricoes-abrem", icone: "📝", titulo: `Inscrições abrem ${emDias(inscricoes.abre)}: 15/12/2026, às 10h`, texto: "Vão até as 18h de 13/1/2027 (horário de Brasília), no site do Cebraspe, junto com o pedido de isenção da taxa. Quem vai concorrer às vagas reservadas indica isso na própria inscrição (pessoas com deficiência enviam o laudo no mesmo período).", link: { href: EDITAL_SITE, rotulo: "Página do concurso no Cebraspe" } });
  else if (inscricoes.fecha >= 0) avisos.push({ id: "inscricoes-abertas", icone: "📝", urgente: inscricoes.fecha <= 7, titulo: inscricoes.fecha === 0 ? "Inscrições terminam hoje, às 18h" : `Inscrições abertas: terminam ${emDias(inscricoes.fecha)} (13/1, às 18h)`, texto: "Não deixe para o último dia. Depois, de 14 a 15/1, confira se a sua foto foi aceita e, se não foi, envie outra.", link: { href: EDITAL_SITE, rotulo: "Fazer a inscrição no Cebraspe" } });
  else if (taxa >= 0) avisos.push({ id: "taxa", icone: "💳", urgente: taxa <= 7, titulo: taxa === 0 ? "Hoje é o último dia para pagar a taxa" : `Pague a taxa de inscrição até 16/2/2027 (${emDias(taxa)})`, texto: "Inscrição sem pagamento (ou sem isenção deferida) não vale. Guarde o comprovante.", link: { href: EDITAL_SITE, rotulo: "Área do candidato no Cebraspe" } });

  if (prova >= 0) avisos.push({ id: "edital-publicado", icone: "📣", titulo: "Saiu o edital! Prova objetiva em 4 de abril de 2027", texto: "III Concurso para Defensor Público Substituto da DPE-RN, pelo Cebraspe: 10 vagas, prova objetiva no domingo, 4/4/2027, e discursivas em 16/5/2027, em Natal. O conteúdo programático é idêntico ao do regulamento de 2025: nada do que você estudou foi perdido.", link: { href: EDITAL_SITE, rotulo: "Edital e cronograma no Cebraspe" } });
  if (prova >= 0) avisos.push({ id: "cronogramas-pos-edital", icone: "📅", titulo: "Cronogramas pós-edital já estão no app", texto: "Os cronogramas de 3h, 4h e 6h por dia foram atualizados para o edital. Se você começou antes, continue de onde parou: as mudanças estão marcadas em vermelho no cronograma. Siga por 9 semanas; quando faltar um mês para a prova, chega um cronograma novo com as 100 apostas, sem custo adicional." });
  if (prova > 0) avisos.push({ id: "simulados-domingo", icone: "⏱️", titulo: "Começaram os simulados de domingo", texto: "Todo domingo, 3h de simulado + correção, nesta ordem: DPE/MA 2026, DPE/MT 2026, DPE/SC 2026, DPE/BA 2026, DPE/RJ 2026 e DPE/SP 2027, cada prova dividida em duas metades (12 simulados). Anote os erros: é por eles que você descobre a disciplina que pede mais atenção." });
  return avisos;
}

// Aviso de cada cronograma oficial, na escolha do cronograma e na tela "o que estudar hoje".
const PLANOS: Record<Exclude<PlanChoice, "proprio">, Aviso> = {
  "3h": { id: "plano-3h-pos-edital", icone: "🕒", titulo: "Seu cronograma de 3h foi atualizado para o edital", texto: "De segunda a sexta: 30 min de questões, a trilha principal do dia (1h30), a segunda trilha (1h) e 10 min de súmulas. Sábado: questões, Trilha de Processo Civil, Temas Repetitivos (1h) e Trilha dos Informativos 2025/2026 (3h). Domingo virou dia de simulado (3h) + 30 min de Informativos novos do STJ e do STF. Se faltar tempo, não acumule: compense no domingo ou na semana seguinte." },
  "4h": { id: "plano-4h-pos-edital", icone: "🕓", titulo: "Seu cronograma de 4h foi atualizado para o edital", texto: "De segunda a sexta: 30 min de questões, dois blocos de Vade Esperto de 30 min (leia cada Vade Esperto duas vezes até a prova), a trilha principal (1h30), a segunda trilha (1h) e 10 min de súmulas. Sábado: questões, Vade Esperto e Trilha de Processo Civil, Temas Repetitivos (1h) e Trilha dos Informativos 2025/2026 (3h). Domingo é dia de simulado (3h) + 30 min de Informativos novos." },
  "6h": { id: "plano-6h-pos-edital", icone: "🕕", titulo: "Seu cronograma de 6h foi atualizado para o edital", texto: "De segunda a sexta: 1h de questões, dois blocos de Vade Esperto de 30 min, trilha principal de 2h, segunda trilha de 1h30, 10 min de súmulas e 10 min de Temas Repetitivos. Sábado fecha com a Trilha dos Informativos 2025/2026 (3h). Domingo é dia de simulado (3h) + 30 min de Informativos novos." },
};
export function avisoDoPlano(plano: PlanChoice | string | null | undefined): Aviso | null {
  if (plano === "proprio") return { id: "plano-proprio-pos-edital", icone: "📌", titulo: "Saiu o edital: confira o seu cronograma", texto: "A prova objetiva é em 4/4/2027 e as discursivas em 16/5/2027. Se o seu cronograma foi feito antes do edital, vale incluir os simulados de domingo. Os cronogramas oficiais de 3h, 4h e 6h já estão atualizados, se preferir trocar." };
  return plano && Object.hasOwn(PLANOS, plano) ? PLANOS[plano as keyof typeof PLANOS] : null;
}
