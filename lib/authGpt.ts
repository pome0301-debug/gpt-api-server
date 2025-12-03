/**
 * GPT 専用内部トークン認証に失敗した場合のエラー
 */
export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

/**
 * GPT 専用 API の内部トークンを検証する
 * ヘッダ `x-internal-token` が環境変数 `GPT_INTERNAL_API_KEY` と一致しない場合はエラーを投げる
 *
 * @param req - Request オブジェクト
 * @throws UnauthorizedError トークンが無効または欠落している場合
 */
export function assertGptInternalAuth(req: Request): void {
  const token = req.headers.get("x-internal-token");
  const expectedToken = process.env.GPT_INTERNAL_API_KEY;

  if (!expectedToken) {
    throw new Error("Server misconfiguration: GPT_INTERNAL_API_KEY is not set");
  }

  if (!token) {
    throw new UnauthorizedError("Missing x-internal-token header");
  }

  if (token !== expectedToken) {
    throw new UnauthorizedError("Invalid x-internal-token");
  }
}

/**
 * DEFAULT_USER_ID を取得する
 * 環境変数が設定されていない場合はエラーを投げる
 *
 * @returns DEFAULT_USER_ID
 * @throws Error 環境変数が設定されていない場合
 */
export function getDefaultUserId(): string {
  const userId = process.env.DEFAULT_USER_ID;

  if (!userId) {
    throw new Error("Server misconfiguration: DEFAULT_USER_ID is not set");
  }

  return userId;
}
