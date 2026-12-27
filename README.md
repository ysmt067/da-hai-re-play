# da-hai-re-play

趣味の麻雀配信システムのサーバーサイドです。

生成AI時代のコードレビューで全コードを見切るのではなく、サーバーサイドのI/F、データ、インフラ、変更の境界を守れるよう学び直すための実装リポジトリでもあります。

## 方針

- Ports & Adapters（ヘキサゴナルアーキテクチャ）を採用する
- `auth`はdomain配下に置き、認証まわりのportを含める
- DBとFirebaseの実装はinfrastructureにまとめる
- domainはExpress、Prisma、Firebaseなどの外部技術へ依存しない
- フロント画面は別リポジトリ想定とし、API契約を外部成果物として扱う

## 技術前提

- TypeScript / Express
- pnpm-workspaceによるmonorepo
- Firebase Authentication
- Supabase PostgreSQL（PostgreSQLとしてだけ使う）
- Prisma / Prisma Migrate
- Google Cloud（Cloud Run中心）
- Firestore、Pub/Sub
- Terraform

## 構成

```text
apps/
  api/              ExpressによるHTTP inbound adapter（composition root）
  worker/           Pub/Sub consumerなどのinbound adapter
  auth-lab/         自作認証基盤の実験（デプロイしない）
packages/
  contracts/        OpenAPI（正本）と生成TypeScript型
  domain/           麻雀の状態遷移、authのPrincipal・認可・port
  application/      ユースケースとトランザクション境界
  infrastructure/   Prisma、Firebase、Firestore、Pub/Sub、Storageのadapter
infra/terraform/    Google Cloud側の構築
docs/decisions/     ADR
docs/reviews/       コードレビュー用チェックリスト
```

依存方向は`scripts/check-boundaries.mjs`でCI検査します。詳細は`AGENTS.md`と
`docs/decisions/`を参照してください。

## セットアップ

前提: Node.js 26、pnpm 12.29.0、Docker（ローカルPostgreSQL用）

```sh
pnpm install --frozen-lockfile
cp .env.example .env
docker compose up -d postgres
pnpm check        # 生成・format・lint・境界・型・契約・テスト
pnpm dev:api      # API開発起動（GET /health）
pnpm dev:worker   # worker開発起動
```

主なスクリプト: `build` / `typecheck` / `test` / `lint` / `format:check` /
`check:boundaries` / `contracts:generate` / `contracts:check` /
`db:generate` / `db:migrate:dev` / `db:migrate:deploy`

## 状態

初期骨組み（ヘルスチェック、最小port、境界チェック、CI）まで。
麻雀の詳細ルール、実DBモデル、Firebase実接続、Terraformの実リソースはこれからです。

未定事項: Firestoreのアクセス設計、Elasticsearchの用途と配置、バックアップ方式、
契約成果物の配布方法。
