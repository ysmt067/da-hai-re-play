# AGENTS.md

麻雀配信システムのサーバーサイド。Ports & Adapters（ヘキサゴナルアーキテクチャ）。

## 依存方向（CIで機械的に検査）

- `packages/domain`: 外部package・他workspaceへ依存しない。authの概念とportはここ。
- `packages/contracts`: 原則依存なし。OpenAPIが正本、生成型は手で編集しない。
- `packages/application`: `domain`のみ。
- `packages/infrastructure`: `domain`と`application`のportのみ。DB（Prisma）とFirebaseはここに閉じ込める。
- `apps/*`: composition root。adapter生成と注入はここ。route handlerからPrisma/Firebaseを直接使わない。
- workspace packageへのimportはパッケージルートのみ（深いimport禁止）。

## 禁止

- domainへExpress / Prisma / Firebase / Google Cloud SDKを持ち込む
- Firebase UIDを主キーにする（内部`user_id`と対応付ける）
- 過去イベントを書き換える（訂正は訂正イベントを追加する）
- secretをコミットする（`.env.example`はキー名のみ）
- Prisma生成clientをコミットする（`.gitignore`済み。CI/Dockerで生成）

## 検証

```sh
pnpm install --frozen-lockfile
pnpm check        # generate + format + lint + boundaries + typecheck + contracts + test
pnpm dev:api      # API開発起動
docker compose up -d postgres
```

## 既定値（初期構築で決めたもの）

- Node.js 26 / pnpm 12.29.0（`packageManager`で固定）
- ESLint + Prettier、Zod（入力検証）、pino（ログ）、Vitest（テスト）
- OpenAPIを契約の正本とし、`openapi-typescript`で型生成
- Prisma生成clientはコミットしない
- workerはCloud Run service想定（ヘルスエンドポイント付き）
- Prismaは7.10.1系（`@prisma/client` / `@prisma/adapter-pg`と揃える）
- TypeScriptは5.9.3（eslint/openapi-typescriptのpeer範囲に合わせる）
