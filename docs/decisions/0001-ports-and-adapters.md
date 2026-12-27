# 0001: Ports & Adapters（ヘキサゴナルアーキテクチャ）

- 状態: 採用
- 日付: 2026-12-28

## 決定

- `packages/domain`に麻雀の状態遷移・不変条件と、authの`Principal`・認可ポリシー・portを置く
- `packages/application`にユースケースの手順とトランザクション境界を置く
- `packages/infrastructure`にDB（Prisma）・Firebase・Firestore・Pub/Sub・Storageのadapterを閉じ込める
- `apps/api` / `apps/worker`はinbound adapterかつcomposition rootとする
- 依存方向は`scripts/check-boundaries.mjs`でCI検査する

## 理由

生成AIが内部実装を書いても、守るべき境界（I/F・データ・認可）が
機械的に検証できる状態にするため。
