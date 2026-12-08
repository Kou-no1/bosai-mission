# 防災ミッション｜まなびたね

理科・社会・算数・国語・総合・家庭科をつなぐ防災教育教材。

## 現在の状態
- 版：v1.0.0-rc5（正式公開前）
- 18ランタイムファイルと生成イラスト8枚を反映。RC5では地震・火災・雷・土砂災害の教材表現を改善。
- 教材は架空の学習場面であり、実災害の予測・警報・避難指示を代替しません。
- RC4のGitHub Actions実HTTP・PWA試験は成功。RC5のローカル単体試験は31/31、読み上げ・低学年・安全行動の回帰試験も成功。RC5のGitHub試験結果はActionsを参照。
- 専門家による49設問の内容レビュー、実機・PWA・地域別リンク確認が正式公開前に必要です。
- GitHub Pagesへのデプロイやポータル掲載は行っていません。レビュー完了後の手動公開ワークフローは準備済みです。公開判定は [RELEASE_STATUS.md](docs/RELEASE_STATUS.md) を参照してください。

## 検証
`python tools/check_release.py` で18ファイルのSHA-256を照合できます。
`python -m pip install playwright==1.57.0`、`python -m playwright install chromium` の後に `python tests/pwa_http_test.py` を実行すると、HTTP環境・オフライン・保存・更新の確認を行います。

GitHub上の試験は整合性・構文・PWAを対象とし、ローカルの全11系統のQAを移植したものではありません。自動試験成功は教材の専門レビュー・実機確認を代替しません。

© 2026 まなびたね
