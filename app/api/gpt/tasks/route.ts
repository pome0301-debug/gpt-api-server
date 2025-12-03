import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import {
  assertGptInternalAuth,
  getDefaultUserId,
  UnauthorizedError,
} from "@/lib/authGpt";
import type {
  CreateTaskRequest,
  CreateTaskResponse,
  ErrorResponse,
  TaskRow,
} from "@/lib/types";

/**
 * POST /api/gpt/tasks
 * プロジェクトに紐づくタスクを追加する
 */
export async function POST(
  req: Request
): Promise<NextResponse<CreateTaskResponse | ErrorResponse>> {
  try {
    // 1. 認証チェック
    assertGptInternalAuth(req);

    // 2. リクエストボディを取得
    const body: CreateTaskRequest = await req.json();

    // 3. バリデーション
    if (!body.projectId || typeof body.projectId !== "string") {
      return NextResponse.json(
        { error: "projectId is required and must be a string" },
        { status: 400 }
      );
    }

    if (!body.title || typeof body.title !== "string") {
      return NextResponse.json(
        { error: "title is required and must be a string" },
        { status: 400 }
      );
    }

    // status のバリデーション
    const validStatuses = ["todo", "doing", "done"] as const;
    const status = body.status ?? "todo";
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "status must be one of: todo, doing, done" },
        { status: 400 }
      );
    }

    // dueDate のバリデーション（指定されている場合のみ）
    if (body.dueDate) {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(body.dueDate)) {
        return NextResponse.json(
          { error: "dueDate must be in YYYY-MM-DD format" },
          { status: 400 }
        );
      }
    }

    // 4. user_id を取得
    const userId = getDefaultUserId();

    // 5. tasks テーブルに insert
    const { data, error } = await supabaseAdmin
      .from("tasks")
      .insert({
        user_id: userId,
        conversation_key: body.projectId, // project_id を conversation_key としても使用
        project_id: body.projectId,
        title: body.title,
        description: body.description ?? null,
        status: status,
        due_date: body.dueDate ?? null,
      })
      .select()
      .single<TaskRow>();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: `Database error: ${error.message}` },
        { status: 500 }
      );
    }

    // 6. レスポンスを返す
    const response: CreateTaskResponse = {
      id: data.id,
      projectId: data.project_id ?? body.projectId,
      title: data.title,
      status: data.status,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }

    console.error("Unexpected error in POST /api/gpt/tasks:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
