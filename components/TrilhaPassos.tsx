"use client";

import { passoKey, type TrilhaPasso } from "@/lib/trilhas";

// Trilha Inteligente em passos: o progresso, o próximo passo em destaque e a lista para marcar cada passo feito.
// O HTML de cada passo vem do servidor já limpo (só formatação, tabelas e links http/https).
export function TrilhaPassos({ trilha, intro, passos, feitos, salvando, erro, onToggle }: { trilha: string; intro: string; passos: TrilhaPasso[]; feitos: Set<string>; salvando: string | null; erro?: string; onToggle: (passo: TrilhaPasso) => void }) {
  const done = (passo: TrilhaPasso) => feitos.has(passoKey(trilha, passo.numero));
  const total = passos.filter(done).length;
  const proximo = passos.find((passo) => !done(passo));
  return <section className="trilha" aria-label="Passos da trilha">
    <div className="plan-progress">
      <div className="plan-progress-row"><strong>{total === passos.length ? "Trilha concluída! Volte ao Passo 1 e revise. 🎉" : `${total} de ${passos.length} passos feitos`}</strong></div>
      <div className="plan-progress-bar" role="progressbar" aria-label="Passos feitos" aria-valuemin={0} aria-valuemax={passos.length} aria-valuenow={total}><span style={{ width: `${Math.round((100 * total) / passos.length)}%` }} /></div>
      {erro && <p className="auth-error" role="alert">{erro}</p>}
    </div>
    {intro.trim() && <div className="plan-html" dangerouslySetInnerHTML={{ __html: intro }} />}
    <ol className="trilha-passos">
      {passos.map((passo) => {
        const key = passoKey(trilha, passo.numero); const feito = done(passo); const next = passo === proximo;
        return <li key={key} className={`trilha-passo${feito ? " is-done" : ""}${next ? " is-next" : ""}`}>
          <details open={next}>
            <summary><span className="trilha-passo-n">{feito ? "✓" : passo.numero}</span><span className="trilha-passo-title"><span className="eyebrow">{next ? `Próximo · Passo ${passo.numero}` : `Passo ${passo.numero}`}</span>{passo.titulo || `Passo ${passo.numero}`}</span></summary>
            <div className="plan-html" dangerouslySetInnerHTML={{ __html: passo.html }} />
          </details>
          <button type="button" className={`plan-check${feito ? " is-on" : ""}`} aria-pressed={feito} disabled={salvando === key} onClick={() => onToggle(passo)}>
            <span className="plan-check-box" aria-hidden="true">{feito ? "✓" : ""}</span>Passo {passo.numero} feito
          </button>
        </li>;
      })}
    </ol>
  </section>;
}
