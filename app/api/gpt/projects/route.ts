import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import {
  assertGptInternalAuth,
  getDefaultUserId,
  UnauthorizedError,
} from "@/lib/authGpt";
import type {
  CreateProjectRequest,
  CreateProjectResponse,
  ErrorResponse,
  ProjectRow,
} from "@/lib/types";

/**
 * POST /api/gpt/projects
 * 新しいプロジェクト（会話単位）を作成する
 */
export async function POST(
  req: Request
): Promise<NextResponse<CreateProjectResponse | ErrorResponse>> {
  try {
    // 1. 認証チェック
    assertGptInternalAuth(req);

    // 2. リクエストボディを取得
    const body: CreateProjectRequest = await req.json();

    // 3. バリデーション
    if (!body.key || typeof body.key !== "string") {
      return NextResponse.json(
        { error: "key is required and must be a string" },
        { status: 400 }
      );
    }

    // 4. user_id を取得
    const userId = getDefaultUserId();

    // 5. projects テーブルに insert
    const { data, error } = await supabaseAdmin
      .from("projects")
      .insert({
        user_id: userId,
        key: body.key,
        name: body.name ?? null,
      })
      .select()
      .single<ProjectRow>();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: `Database error: ${error.message}` },
        { status: 500 }
      );
    }

    // 6. レスポンスを返す
    const response: CreateProjectResponse = {
      projectId: data.id,
      key: data.key,
      name: data.name,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }

    console.error("Unexpected error in POST /api/gpt/projects:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
