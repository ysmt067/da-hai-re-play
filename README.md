# da-hai-re-play

麻雀配信システムのサーバーサイドです。

生成AI時代のコードレビューで全コードを見切るのではなく、サーバーサイドのI/F、データ、インフラ、変更の境界を守れるよう学び直すための実装リポジトリでもあります。設計・技術選定の決定は `docs/decisions.md` に新しい順で記録しています。

## 構成

Ports & Adapters（ヘキサゴナルアーキテクチャ）を採用し、入口は利用者単位で分けます。

```text
apps/
  match-recorder/  対局記録者向け入口（書き込み。認証・認可必須）
  spectator/       視聴者向け入口（読み取りのみ）
packages/
  contracts/       OpenAPI（契約の正本）と Orval 生成物
  domain/          auth（Principal・認可・port）など。外部依存なし
  application/     ユースケースと port（Logger など）
  infrastructure/  DB（Prisma）と Firebase の実装
```

依存方向は `scripts/check-boundaries.mjs` で検査します。domain は外部技術へ依存せず、application は domain のみに依存します。

## 開発

前提: Node.js 26.15.1 / pnpm 12.31.0（`package.json` の `packageManager` と `.node-version` に固定）。

```sh
cp .env.example .env
docker compose up -d        # ローカル PostgreSQL
pnpm install
pnpm dev:match-recorder     # http://localhost:3001/healthz
pnpm dev:spectator          # http://localhost:3002/healthz
```

dev コマンドは Node 標準の `--env-file-if-exists` でルートの `.env` を読み込み、環境変数は起動時に Zod で検証します（必須変数が空・欠落なら起動失敗）。

- `/healthz`: プロセスの死活のみ
- `/readyz`: DB 込みの準備完了（DB に到達できなければ 503）

## 検査とビルド

```sh
pnpm check   # 型検査 + Biome + 依存方向チェック + Vitest
pnpm build   # tsc で dist/ へ出力
```

CI 定義は `docs/ci/` に置いています。有効化手順は `docs/ci/README.md` を参照してください。

## 状態

初期骨組みです。ドメインの本格実装や認証の本実装はまだ入っていません（境界とプレースホルダまで）。

注: 本番ビルドはルート tsconfig 1つで `dist/` へ単一ツリー出力するため、実行時依存はルート `package.json` にも置いています（各 package の依存宣言は境界の明示として残しています）。package ごとの配布形態は Cloud Run へ出す段階で見直します。
