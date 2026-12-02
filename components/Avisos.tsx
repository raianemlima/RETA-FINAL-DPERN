"use client";

import { useSyncExternalStore } from "react";
import type { Aviso } from "@/lib/avisos";

// Avisos fechados neste aparelho (memória do navegador). Sem memória (aba anônima, dados bloqueados), o aviso fecha
// só nesta visita: o fallback em memória guarda a lista até a página recarregar.
const KEY = "duo:avisos-fechados";
const listeners = new Set<() => void>();
let fallback = "[]";
const readClosed = () => { try { return window.localStorage.getItem(KEY) ?? fallback; } catch { return fallback; } };
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
function parse(raw: string): string[] { try { const list = JSON.parse(raw); return Array.isArray(list) ? list : []; } catch { return []; } }
function closeAviso(id: string) {
  fallback = JSON.stringify([...parse(readClosed()).filter((item) => item !== id), id].slice(-50));
  try { window.localStorage.setItem(KEY, fallback); } catch { /* sem memória: vale só nesta visita */ }
  listeners.forEach((listener) => listener());
}

// "Entendi" fecha o aviso; aviso urgente (prazo na última semana) não fecha. No servidor, todos aparecem.
export function Avisos({ avisos, label = "Avisos" }: { avisos: Aviso[]; label?: string }) {
  const closed = new Set(parse(useSyncExternalStore(subscribe, readClosed, () => "[]")));
  const visible = avisos.filter((aviso) => aviso.urgente || !closed.has(aviso.id));
  if (!visible.length) return null;
  return <section className="avisos" aria-label={label}>
    {visible.map((aviso) => <article key={aviso.id} className={`aviso${aviso.urgente ? " is-urgent" : ""}`}>
      <span className="aviso-icon" aria-hidden="true">{aviso.icone}</span>
      <div className="aviso-body">
        <p className="aviso-title">{aviso.titulo}</p>
        <p>{aviso.texto}</p>
        {(aviso.link || !aviso.urgente) && <div className="aviso-actions">
          {aviso.link && <a href={aviso.link.href} target="_blank" rel="noopener noreferrer">{aviso.link.rotulo} ↗</a>}
          {!aviso.urgente && <button type="button" className="button ghost" onClick={() => closeAviso(aviso.id)}>Entendi</button>}
        </div>}
      </div>
    </article>)}
  </section>;
}
