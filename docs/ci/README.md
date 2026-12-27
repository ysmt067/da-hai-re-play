# CIワークフローの有効化

`github-actions-ci.yml` はGitHub Actionsのワークフロー定義です。

Muse GitHub Appにはワークフローファイルを作成する権限がないため、
`.github/workflows/ci.yml` として直接プッシュできませんでした。
有効化するには、このファイルを `.github/workflows/ci.yml` へ移動して
コミットしてください（GitHubのWeb UIからでも可能です）。

内容: Node.js 26 + pnpm 12.29.0、PostgreSQL service、`pnpm check`、
`pnpm build`、Docker build（api / worker）、terraform fmt / validate。
