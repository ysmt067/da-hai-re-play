
# Terraform

Google Cloud側の構築。初期段階では`fmt`と`validate`のみCIで回す。
`plan` / `apply`は、GCPプロジェクト・請求・認証方法を決めてから追加する。

- `envs/dev`, `envs/prod`: 環境ごとの入口
- `modules/cloud-run`: Cloud Run serviceの共通モジュール（骨組み）
