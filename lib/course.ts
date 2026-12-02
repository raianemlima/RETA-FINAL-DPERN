// Identidade do curso: tudo o que muda de um Reta Final para outro (defensoria, banca, data da prova) fica aqui.
export const COURSE = {
  // Nome curto que aparece no topo das telas, no menu e no PDF do caderno.
  name: "Reta Final DPE-RN",
  defensoria: "DPE-RN",
  defensoriaNome: "Defensoria Pública do Estado do Rio Grande do Norte",
  // Banca do concurso (Edital nº 1 – DPE/RN – Defensor, de 1º/12/2026, publicado no DOE/RN de 2/12/2026).
  banca: "Cebraspe",
  // Data da prova objetiva (AAAA-MM-DD, horário de Brasília) e como ela aparece por extenso (Anexo I do edital).
  // Os demais prazos do edital (inscrições, taxa, discursivas) ficam em lib/avisos.ts.
  examDate: "2027-04-04" as string | null,
  examLabel: "domingo, 4 de abril de 2027" as string | null,
};
export const COURSE_TITLE = `Cursos DUO · ${COURSE.name}`;
