# CI の有効化

Muse GitHub App の権限では `.github/workflows/` 配下を作成できないため、
CI 定義はここに置いている。有効化するには、このディレクトリの
`github-actions-ci.yml` を `.github/workflows/ci.yml` へ移動して
コミットする（GitHub の Web UI からでも可能）。
