# Decisions

このファイルは、設計・技術選定の決定を新しい順に記録する。
新しい決定は先頭に追記し、過去の決定を変える場合は、元の項目を消さずに
新しい日付で上書き理由を書く。

## 2027-01-02 認証免除の判定とパスの正規化

- 認証を免除するパス（`/healthz`・`/readyz`）の判定は、正規化後のパスで行い、免除判定とルーティングで正規化の解釈を揃える。
- 背景：免除の判定と実際に届く先が違う正規化で決まると、`/healthz/%2e%2e/…` のような形で認証をすり抜けられる（OAuth2 Proxyの事例）。今は1つのExpressの中で判定も到達先も決まるためこの形にはなっていないが、前に門番（ロードバランサー、IAPなど）を置いて「healthcheckだけ認証不要」と書いた瞬間に、門番とアプリのパスの読み方のずれが穴になる。
- 前段に門番を置く場合は、認証なしで叩いてhealthcheck本体以外がすべて401になることをテストで固定し、門番とアプリで解釈が食い違っていないか比べる基準にする。

## 2026-12-30 API 契約の分け方と未知パラメータ

- API 定義は入口ごとに分ける。
  `packages/contracts/openapi/match-recorder.yaml` と
  `spectator.yaml` をそれぞれの正本とし、生成物も入口ごとに分ける。
  入口は利用者単位で分けてあり、公開してよい情報と認証の要否が
  入口ごとに違うため、契約も入口の境界に合わせる。
  共通の型が必要になったら、その時点で共通部分の置き場所を決める。
- リクエスト本文の未知パラメータは弾かずに捨てる。
  送信側が先に新しい項目を送り始めても受け側が壊れないようにし、
  リリース順序の自由度を保つため。
  必須項目の不足や型の誤りは従来どおり弾く。

## 2026-12-28 入口の分離と healthcheck

- 入口は読み書きではなく利用者単位で分ける。
  `apps/match-recorder`（対局記録者向け）と `apps/spectator`（視聴者向け）の
  2入口とし、packages を共有する。初期 package の合意は
  「apps 2つ + packages 4つ」に更新する（下の「初期に置く package は
  次の5つ」を上書きする）。
  視聴者向け入口には書き込みルートを持たせないことで、
  認証の判定だけに境界を頼らない形にする。
- healthcheck は `/healthz`（プロセスの死活のみ）と
  `/readyz`（DB 込みの準備完了）に分ける。
  DB 障害でプロセスを再起動しても直らないため、死活監視と混ぜない。
  Supabase の一時停止回避は定期アクセスの仕事であり、
  healthcheck 自体の仕事ではない（方式は未決定のまま）。

## 2026-12-28 アプリケーション

- 入力検証は Zod を使う。
- ログは pino を使う。
  domain や application から pino を直接呼ばず、application 側に
  小さな Logger port を置き、実装は infrastructure や apps 側に置く。
- 環境変数は起動時に Zod で検証し、不正なら起動失敗とする。
  ローカルでの読み込みは Node.js 標準の `--env-file` に寄せる。
- API 契約の正本は OpenAPI とする。
- OpenAPI からの生成ツールは Orval を使い、型と Zod スキーマを生成する。
  フロント側でも同じ OpenAPI からクライアントを生成できる形にする。
- Prisma 生成 client はコミットする。

## 2026-12-28 ツールチェーン

- Node.js と pnpm は実装開始時点の最新を確認して固定する。
  2026-12-28 時点の候補は Node.js 26.15.1 / pnpm 12.31.0。
- 依存バージョンは pnpm catalog で一元管理する。
- TypeScript はルートの tsconfig 1つで全体を型検査する。
  project references は使わない。
- lint / format は Biome を使う。設定は `biome.json` 1つに寄せる。
- テスト基盤は Vitest を使う。
- 最小の CI と依存方向チェックを初期から入れる。
  CI の対象は型検査、Biome、Vitest、依存方向チェックに絞る。
- モジュール形式は ESM（`"type": "module"`）とする。
- 開発時の実行は tsx を使う。型検査は別途 `tsc` で行う。
- 本番ビルドは tsc で `dist` へ出力する。

## 2026-12-28 進め方と初期範囲

- 初期骨組みは項目ごとに合意しながら積み上げる。
  パッケージ選定・設定ファイル・入れる範囲を既定値で一気に決めない。
- 初期に置く package は次の5つとする。worker と auth-lab は置かない。
  - `apps/api`
  - `packages/contracts`
  - `packages/domain`
  - `packages/application`
  - `packages/infrastructure`
- worker は初期骨組みに置かず、非同期処理の設計時に作る。
  想定ユースケースは Firestore への投影、outbox の配送、
  訂正後の再計算、バックアップ。
- Terraform はインフラの回で設計してから入れる。
- Docker はローカル PostgreSQL 用の compose だけ初期に入れる。
  api の Dockerfile は Cloud Run へ出す段階で決める。
- 決定の記録はこの `docs/decisions.md` へ日付と決定を追記する軽い形とする。

## 2026-12-27 前提

- 題材は麻雀配信システム。
  初期は対局記録者だけが入力し、視聴者は閲覧のみとする。
  入力経路を絞ることで、認可と状態遷移の検証を1か所に寄せられる。
  複数の入力者が必要になったら、その時点で入力経路と認可を見直す。
- 手牌は視聴者に即時すべて公開する。
- 入力は対局記録者の手入力から始め、将来は画像認識による自動検出へ進める。
- イベント履歴を残し、過去入力を訂正して再計算できる形にする。
- 規模は不特定多数への公開と急な増加を想定できる設計にしたいが、
  実態は身内中心で同時視聴数十人程度に近い。
- 言語は TypeScript、フレームワークは Express のみ。
- pnpm-workspace の monorepo とし、フロント画面は別リポジトリ想定。
- インフラは Google Cloud、Cloud Run 中心のサーバレス構成。
  更新側（対局記録者向けの書き込み）と視聴側（閲覧）で
  Cloud Run service を分ける。認証の要否、スケール特性、
  障害の影響範囲が異なるため。
- IaC は Terraform を使う。非同期処理も使う。
- 認証は Firebase Authentication とし、並行して認証基盤も自作してみる。
- 実運用 DB は Supabase を PostgreSQL としてだけ使う。
  Data API や Realtime は初期構成に入れない。
- Supabase は Free プランで始め、一時停止も許容する。
  healthcheck に DB アクセスを含めて、一時停止しづらい状態にする。
  ただし healthcheck はリクエストが来たときにしか走らないため、
  定期アクセスの仕組みが別途必要で、その方式は未決定。
- ローカル PostgreSQL は通常の Docker PostgreSQL を使う。
- DB アクセスは Prisma、マイグレーションは Prisma Migrate を使う。
- アーキテクチャは Ports & Adapters（ヘキサゴナル）を採用する。
  - `packages` 以下では DB を infrastructure に置く。
  - auth は domain 配下に置き、インターフェース（port）を含める。
  - Firebase は infrastructure にまとめる。

## 未決定

- Firestore のアクセス設計
- Elasticsearch の用途と配置。初期はなしでもよい
- バックアップ方式
- Supabase の一時停止を避ける定期アクセスの方式
- 月額予算の上限、配信頻度、過去対局を常時公開するか
- GCP プロジェクトや請求アカウントの有無
- 麻雀のルール詳細、四麻 / 三麻、点数計算仕様
- 対局記録者の人数と同時入力の有無
- 契約成果物の配布方法
- worker の形態（Cloud Run service / job）の最終形
- TypeScript / Prisma / Express など個別依存の正確なバージョン
  （実装開始時点の最新を確認して catalog に固定する）
