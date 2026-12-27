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

## 状態

初期構築中です。リポジトリ骨組みは、main向けのPull Requestで追加します。
