// ============================================
// Database Row Types (Supabase テーブルの行に対応)
// ============================================

/**
 * projects テーブルの行
 */
export interface ProjectRow {
  id: string;
  user_id: string;
  key: string;
  name: string | null;
  created_at: string;
}

/**
 * requirements テーブルの行
 */
export interface RequirementRow {
  id: string;
  user_id: string;
  conversation_key: string;
  project_id: string | null;
  title: string | null;
  summary: string | null;
  status: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * tasks テーブルの行
 */
export interface TaskRow {
  id: string;
  user_id: string;
  conversation_key: string;
  project_id: string | null;
  title: string;
  description: string | null;
  status: "todo" | "doing" | "done";
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

// ============================================
// API Request Body Types
// ============================================

/**
 * POST /api/gpt/projects のリクエストボディ
 */
export interface CreateProjectRequest {
  key: string;
  name?: string;
}

/**
 * POST /api/gpt/requirements/upsert のリクエストボディ
 */
export interface UpsertRequirementRequest {
  projectId: string;
  title?: string;
  summary: string;
  status?: string;
}

/**
 * POST /api/gpt/tasks のリクエストボディ
 */
export interface CreateTaskRequest {
  projectId: string;
  title: string;
  description?: string;
  status?: "todo" | "doing" | "done";
  dueDate?: string; // YYYY-MM-DD 形式
}

// ============================================
// API Response Types
// ============================================

/**
 * POST /api/gpt/projects のレスポンス
 */
export interface CreateProjectResponse {
  projectId: string;
  key: string;
  name: string | null;
}

/**
 * POST /api/gpt/requirements/upsert のレスポンス
 */
export interface UpsertRequirementResponse {
  id: string;
  projectId: string;
  title: string | null;
  status: string | null;
}

/**
 * POST /api/gpt/tasks のレスポンス
 */
export interface CreateTaskResponse {
  id: string;
  projectId: string;
  title: string;
  status: "todo" | "doing" | "done";
}

/**
 * エラーレスポンス
 */
export interface ErrorResponse {
  error: string;
}
