import { z } from "zod";

/**
 * 検証ライブラリのラッパー。利用側へ公開するのは、実際に使う操作だけに絞る。
 * ライブラリを差し替える場合はこのファイルだけを変更する。
 * （Orval が生成するスキーマは生成物のため対象外。）
 */

export interface ValidationIssue {
  path: (string | number)[];
  message: string;
}

export type ValidationResult<T> =
  { success: true; data: T } | { success: false; error: { issues: ValidationIssue[] } };

export interface Schema<T> {
  safeParse(input: unknown): ValidationResult<T>;
}

class WrappedSchema<T> implements Schema<T> {
  constructor(readonly inner: z.ZodType<T>) {}

  safeParse(input: unknown): ValidationResult<T> {
    const parsed = this.inner.safeParse(input);
    if (parsed.success) return { success: true, data: parsed.data };
    return {
      success: false,
      error: {
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.filter(
            (segment): segment is string | number =>
              typeof segment === "string" || typeof segment === "number",
          ),
          message: issue.message,
        })),
      },
    };
  }
}

type Infer<S> = S extends Schema<infer T> ? T : never;

export const validation = {
  object<S extends Record<string, Schema<unknown>>>(
    shape: S,
  ): Schema<{ [K in keyof S]: Infer<S[K]> }> {
    const innerShape: Record<string, z.ZodType> = {};
    for (const [key, schema] of Object.entries(shape)) {
      innerShape[key] = (schema as WrappedSchema<unknown>).inner;
    }
    return new WrappedSchema(z.object(innerShape)) as Schema<{
      [K in keyof S]: Infer<S[K]>;
    }>;
  },

  /** 空文字を許さない必須文字列。 */
  requiredString(message: string): Schema<string> {
    return new WrappedSchema(z.string().min(1, message));
  },

  /** 文字列から数値へ変換するポート番号。未設定なら既定値。 */
  port(defaultValue: number): Schema<number> {
    return new WrappedSchema(z.coerce.number().int().positive().default(defaultValue));
  },
};
