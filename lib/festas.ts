import { daysUntilExam } from "@/lib/exam";

// Decoração de fim de ano do DPE-RN ("Natal em Natal"): vale só de FESTAS_INICIO a FESTAS_FIM, no calendário de Brasília,
// e some sozinha no dia seguinte (as páginas são geradas a cada acesso; não precisa publicar nada em 1º de janeiro).
export const FESTAS_INICIO = "2026-12-01";
export const FESTAS_FIM = "2026-12-31";
const NATAL = "2026-12-25";
const ANO_NOVO = "2027-01-01";

export type Festas =
  | { fase: "natal"; diasParaNatal: number; diasParaProva: number | null }
  | { fase: "ano-novo"; diasParaAnoNovo: number; diasParaProva: number | null };

// Fase do dia: Natal até 25/12; virada de ano de 26 a 31/12; fora do período, null.
export function festas(now: Date): Festas | null {
  if (daysUntilExam(now, FESTAS_INICIO)! > 0 || daysUntilExam(now, FESTAS_FIM)! < 0) return null;
  const diasParaProva = daysUntilExam(now);
  const diasParaNatal = daysUntilExam(now, NATAL)!;
  if (diasParaNatal >= 0) return { fase: "natal", diasParaNatal, diasParaProva };
  return { fase: "ano-novo", diasParaAnoNovo: daysUntilExam(now, ANO_NOVO)!, diasParaProva };
}

export function selo(f: Festas): string {
  if (f.fase === "natal") return f.diasParaNatal === 0 ? "Feliz Natal!" : f.diasParaNatal === 1 ? "Amanhã é Natal" : `Faltam ${f.diasParaNatal} dias para o Natal`;
  return f.diasParaAnoNovo === 1 ? "Último dia de 2026" : `Faltam ${f.diasParaAnoNovo} dias para 2027`;
}
