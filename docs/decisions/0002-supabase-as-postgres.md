# 0002: SupabaseはPostgreSQLとしてだけ使う

- 状態: 採用
- 日付: 2026-12-28

## 決定

- 実運用DBはSupabase PostgreSQL。Data APIとRealtimeは初期構成に入れない
- 実行時はtransaction pooler（`DATABASE_URL`）、マイグレーションは
  session poolerまたはdirect connection（`DIRECT_URL`）
- ローカルはSupabase CLIではなく通常のDocker PostgreSQL
- Freeプランで開始し、一時停止を許容する（配信前に起動確認する運用を入れる）
- アプリ用テーブルは非公開スキーマに置き、RLS有効化と最小権限を初期案とする

## 未定

- バックアップ方式（初期案: 定期`pg_dump`をCloud Storageへ置き、復元演習する）
