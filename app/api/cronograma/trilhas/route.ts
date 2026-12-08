import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/server/auth";
import { ApiError, handleRoute, readJson } from "@/lib/server/http";
import { isPasso, isTrilhaKey, passoKey } from "@/lib/trilhas";

export const dynamic = "force-dynamic";

// Tabela ainda não criada (migração 0025 não aplicada): a tela mostra a trilha sem a marcação, em vez de dar erro.
const missingTable = (error: { code?: string; message?: string }) => error.code === "42P01" || error.code === "PGRST205" || (/trilha_passos/.test(error.message ?? "") && /(does not exist|could not find)/i.test(error.message ?? ""));

// Passos das Trilhas Inteligentes que o aluno já fez ("direito-constitucional|3").
export function GET() {
  return handleRoute("trilhas.passos", async () => {
    const { supabase, user } = await requireStudent();
    const { data, error } = await supabase.from("trilha_passos").select("trilha, passo").eq("user_id", user.id);
    if (error) {
      if (missingTable(error)) return NextResponse.json({ disponivel: false, feitos: [] });
      throw new Error(`Falha ao ler os passos das trilhas: ${error.message}`);
    }
    return NextResponse.json({ disponivel: true, feitos: (data ?? []).map((row) => passoKey(row.trilha as string, row.passo as number)) }, { headers: { "cache-control": "private, no-store" } });
  });
}

// Marca ou desmarca um passo de uma trilha.
export function PUT(request: Request) {
  return handleRoute("trilhas.marcar", async () => {
    const { supabase, user } = await requireStudent();
    const body = await readJson(request);
    if (!isTrilhaKey(body.trilha) || !isPasso(body.passo)) throw new ApiError(400, "invalid_request", "Passo de trilha inválido.");
    if (typeof body.feito !== "boolean") throw new ApiError(400, "invalid_request", "Informe se o passo foi feito.");
    const { error } = body.feito
      ? await supabase.from("trilha_passos").upsert({ user_id: user.id, trilha: body.trilha, passo: body.passo, feito_em: new Date().toISOString() }, { onConflict: "user_id,trilha,passo" })
      : await supabase.from("trilha_passos").delete().eq("user_id", user.id).eq("trilha", body.trilha).eq("passo", body.passo);
    if (error) {
      if (missingTable(error)) throw new ApiError(503, "unavailable", "A marcação dos passos ainda não está disponível.");
      throw new Error(`Falha ao salvar o passo: ${error.message}`);
    }
    return NextResponse.json({ trilha: body.trilha, passo: body.passo, feito: body.feito });
  });
}
