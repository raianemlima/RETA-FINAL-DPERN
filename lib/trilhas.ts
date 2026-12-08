// Trilhas Inteligentes do cronograma (Reta Final DPE-RN): cada trilha de disciplina é uma sequência de passos
// ("PASSO 1 | Doutrina", "PASSO 2 | Revisão de base"…) que o aluno segue no próprio ritmo. O app separa os passos e
// o aluno marca os que já fez; a atividade do dia mostra o próximo passo da trilha.
export type TrilhaPasso = { numero: number; titulo: string; html: string };

export const MAX_TRILHA_KEY = 80;
export const MAX_PASSO = 200;

// Chave da trilha, pelo título do anexo ("DIREITO CONSTITUCIONAL" → "direito-constitucional").
export function trilhaKey(title: string): string {
  return title.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, MAX_TRILHA_KEY);
}

// A marcação vale para a trilha do cronograma que o aluno segue: a ordem dos passos muda entre os cronogramas (no de
// 3h, o Passo 3 de Penal é "Letra da Lei"; no de 4h, "Jurisprudência"). Quem troca de cronograma começa a trilha
// do novo cronograma do zero, e os passos do anterior continuam guardados se voltar a ele.
export const trilhaDoPlano = (plano: string, trilha: string) => trilhaKey(`${plano} ${trilha}`);

export const passoKey = (trilha: string, numero: number) => `${trilha}|${numero}`;

export const isTrilhaKey = (value: unknown): value is string => typeof value === "string" && value.length > 0 && value.length <= MAX_TRILHA_KEY && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);
export const isPasso = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= MAX_PASSO;

// "PASSO 3" → 3; qualquer outro texto → null.
export function passoNumber(text: string): number | null {
  const match = /^passo\s*(\d{1,3})$/i.exec(text.replace(/\s+/g, " ").trim());
  const value = match ? Number(match[1]) : NaN;
  return isPasso(value) ? value : null;
}
