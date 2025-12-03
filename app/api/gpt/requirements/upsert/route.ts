import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import {
  assertGptInternalAuth,
  getDefaultUserId,
  UnauthorizedError,
} from "@/lib/authGpt";
import type {
  UpsertRequirementRequest,
  UpsertRequirementResponse,
  ErrorResponse,
  RequirementRow,
} from "@/lib/types";

/**
 * POST /api/gpt/requirements/upsert
 * 1 プロジェクトにつき 1 行の「要件マスタ」を upsert する
 * 同じ project_id に対して呼ばれた場合は update とみなす
 */
export async function POST(
  req: Request
): Promise<NextResponse<UpsertRequirementResponse | ErrorResponse>> {
  try {
    // 1. 認証チェック
    assertGptInternalAuth(req);

    // 2. リクエストボディを取得
    const body: UpsertRequirementRequest = await req.json();

    // 3. バリデーション
    if (!body.projectId || typeof body.projectId !== "string") {
      return NextResponse.json(
        { error: "projectId is required and must be a string" },
        { status: 400 }
      );
    }

    if (!body.summary || typeof body.summary !== "string") {
      return NextResponse.json(
        { error: "summary is required and must be a string" },
        { status: 400 }
      );
    }

    // 4. user_id を取得
    const userId = getDefaultUserId();

    // 5. 現在時刻を取得
    const now = new Date().toISOString();

    // 6. requirements テーブルに upsert
    // project_id をユニークキーとして upsert する
    const { data, error } = await supabaseAdmin
      .from("requirements")
      .upsert(
        {
          user_id: userId,
          conversation_key: body.projectId, // project_id を conversation_key としても使用
          project_id: body.projectId,
          title: body.title ?? null,
          summary: body.summary,
          status: body.status ?? "in_progress",
          updated_at: now,
        },
        {
          onConflict: "project_id",
          ignoreDuplicates: false,
        }
      )
      .select()
      .single<RequirementRow>();

    if (error) {
      console.error("Supabase upsert error:", error);
      return NextResponse.json(
        { error: `Database error: ${error.message}` },
        { status: 500 }
      );
    }

    // 7. レスポンスを返す
    const response: UpsertRequirementResponse = {
      id: data.id,
      projectId: data.project_id ?? body.projectId,
      title: data.title,
      status: data.status,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }

    console.error("Unexpected error in POST /api/gpt/requirements/upsert:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
