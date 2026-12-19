import { festas, selo } from "@/lib/festas";

// Estrela de quatro pontas (a "estrela de Belém" em versão gráfica) e a silhueta das dunas do RN: tudo decorativo.
const Estrela = ({ className }: { className: string }) => <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z" /></svg>;
const Dunas = () => <svg className="festas-dunas" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path className="duna-fundo" d="M0 60V30C70 12 120 16 190 30S300 46 400 22V60Z" /><path className="duna-frente" d="M0 60V44C60 30 130 28 200 42S320 54 400 38V60Z" /></svg>;

// Cartão de fim de ano na tela inicial. Fora do período (lib/festas.ts) não aparece nada.
export function Festas({ now }: { now: Date }) {
  const f = festas(now);
  if (!f) return null;
  const prova = f.diasParaProva !== null && f.diasParaProva > 0 ? f.diasParaProva : null;
  return <section className={`festas festas-${f.fase}`} aria-label={f.fase === "natal" ? "Boas festas" : "Feliz Ano Novo"}>
    <span className="festas-ceu" aria-hidden="true" />
    <Estrela className="festas-estrela" />
    <div className="festas-texto">
      <p className="festas-eyebrow">{f.fase === "natal" ? "Natal em Natal" : "2026 → 2027"}</p>
      {f.fase === "natal" ? <>
        <h2 className="festas-titulo">A cidade da sua prova nasceu no dia de Natal.</h2>
        <p>Natal foi fundada em 25 de dezembro de 1599 e ganhou o nome da data. Em abril, é lá que você entra na sala de prova. Até lá, aproveite a ceia sem culpa: descanso também faz parte do plano.</p>
      </> : <>
        <h2 className="festas-titulo"><span className="festas-ano" aria-label="2027">202<span className="festas-digitos" aria-hidden="true"><s>6</s><b>7</b></span></span> é o ano da sua prova.</h2>
        <p>{prova ? `Mais ${prova} dias até a objetiva. ` : ""}Feche 2026 com uma revisão leve e comece janeiro com o cronograma em dia. Feliz Ano Novo!</p>
      </>}
      <p className="festas-selo">{selo(f)}</p>
    </div>
    <Dunas />
  </section>;
}

// Marca o <html> no período das festas, para os detalhes dourados do resto do app (globals.css, "Festas").
export const festasAtivas = (now: Date) => festas(now) !== null;
