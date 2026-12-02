import Image from "next/image";
import Link from "next/link";
import { AppTips } from "@/components/AppTips";
import { Avisos } from "@/components/Avisos";
import { HomeFlashcards } from "@/components/flashcards/HomeFlashcards";
import { StudyPlan } from "@/components/StudyPlan";
import { COURSE } from "@/lib/course";
import { avisosGerais, EDITAL_SITE, proximosPrazos } from "@/lib/avisos";
import { fraseDoDia } from "@/lib/frases";
import { daysUntilExam, EXAM_LABEL, examCountdown } from "@/lib/exam";
import { lastRead, listDisciplines } from "@/lib/reader/queries";
import { studentSession } from "@/lib/reader/session";
import { isVadeDiscipline } from "@/lib/vade";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { supabase, userId } = await studentSession();
  // Os Vade Espertos publicados no leitor ficam na página Vade Esperto, não na lista de ebooks.
  const disciplines = (await listDisciplines(supabase, userId)).filter((discipline) => !isVadeDiscipline(discipline.slug));
  const fresh = disciplines.filter((discipline) => discipline.updatedSinceLastVisit);
  // "Continuar" é a ação mais comum: a disciplina lida por último ganha destaque.
  const resume = lastRead(disciplines);
  const others = disciplines.filter((discipline) => discipline !== resume);
  const now = new Date(), days = daysUntilExam(now), prazos = proximosPrazos(now);
  return <div className="home">
    {/* Faixa de capa no estilo da capa dos ebooks do Reta Final (fundo escuro, RETA FINAL em vermelho, RN em branco), como na DPE-SP. */}
    <header className="sp-cover">
      <h1 className="visually-hidden">Início</h1>
      <span className="sp-cover-title" aria-hidden="true">Reta<br />Final</span>
      <span className="sp-cover-band">Defensoria Pública do</span>
      <span className="sp-cover-state" aria-label="Rio Grande do Norte">RN</span>
    </header>
    <section className="exam-card" aria-label="Contagem para a prova">
      {days !== null && days > 1 && <span className="exam-days">{days}</span>}
      <div>
        <p><strong>{days !== null && days > 1 ? `dias para a prova objetiva da ${COURSE.defensoria}` : examCountdown(now)}</strong></p>
        <p className="muted">{EXAM_LABEL ? `Prova objetiva: ${EXAM_LABEL}${days !== null && days > 13 ? ` · ${Math.floor(days / 7)} semanas e ${days % 7} ${days % 7 === 1 ? "dia" : "dias"}` : ""}` : `Banca: ${COURSE.banca}. A data entra aqui assim que o edital sair.`}</p>
      </div>
      {prazos.length > 0 && <details className="edital-dates">
        <summary>Próximas datas do edital</summary>
        <ul>{prazos.map((prazo) => <li key={prazo.id} className={prazo.agora ? "is-now" : undefined}><strong>{prazo.titulo}</strong><span className="muted">{prazo.quando}</span>{prazo.detalhe && <span className="muted">{prazo.detalhe}</span>}</li>)}</ul>
        <p className="muted">Datas previstas no Anexo I do edital, que podem mudar por edital posterior. Confira sempre no <a href={EDITAL_SITE} target="_blank" rel="noopener noreferrer">site do Cebraspe ↗</a>.</p>
      </details>}
    </section>
    <Avisos avisos={avisosGerais(now)} />
    {/* Frase do dia: a mesma para todos, muda à meia-noite. */}
    <p className="frase-card"><span aria-hidden="true">💬</span> <span><span className="eyebrow">Frase do dia</span>{fraseDoDia(now)}</span></p>
    {/* O cronograma vem primeiro: é por ele que o aluno sabe o que estudar hoje. */}
    <HomeFlashcards />
    <StudyPlan />
    <h2 className="section-title">Ebooks</h2>
    {fresh.length > 0 && <p className="new-banner" role="status">🆕 Material novo: {fresh.map((discipline, index) => <span key={discipline.id}>{index > 0 && ", "}<Link href={`/disciplinas/${discipline.slug}`}>{discipline.title}</Link></span>)}. O PDF original está disponível dentro da disciplina.</p>}
    {!disciplines.length && <p className="empty">O material ainda está sendo publicado. Volte em breve.</p>}
    {resume && <Link className="resume-card" href={`/disciplinas/${resume.slug}`}>
      <span className="eyebrow">Continuar de onde parei</span>
      <span className="resume-title">{resume.title}</span>
      <span className="resume-meta">{resume.versionLabel}{resume.updatedSinceLastVisit ? " · Atualizado" : ""}</span>
      <span className="resume-action">Continuar a leitura →</span>
    </Link>}
    {others.length > 0 && <>
      <h2 className="section-title">{resume ? "Outras disciplinas" : "Todas as disciplinas"}</h2>
      <ul className="discipline-grid">{others.map((discipline) => <li key={discipline.id}>
        <Link className="discipline-card" href={`/disciplinas/${discipline.slug}`}>
          <span className="discipline-head"><span className="disc-dot"><Image src="/brand/pena-branca.png" width={26} height={26} alt="" /></span><span className="discipline-title">{discipline.title}</span></span>
          <span className="discipline-meta">{discipline.versionLabel}{discipline.updatedSinceLastVisit && <span className="badge">Atualizado</span>}</span>
          <span className="discipline-action">Começar a ler →</span>
        </Link>
      </li>)}</ul>
    </>}
    <AppTips />
  </div>;
}
