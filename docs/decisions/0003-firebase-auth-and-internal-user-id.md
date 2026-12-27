# 0003: Firebase Authenticationと内部ユーザーID

- 状態: 採用
- 日付: 2026-12-28

## 決定

- 実運用の認証はFirebase Authentication
- Firebase UIDをそのまま主キーにせず、内部`user_id`と対応付ける
- ロールや所属は自前DBを正本とし、カスタムクレームは写しとして扱う
- domainの`IdentityVerifier` / `UserDirectory` port越しに使う
- 自作認証基盤は`apps/auth-lab`で並行実験し、実ユーザーの資格情報を預けない
