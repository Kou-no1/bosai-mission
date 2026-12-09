# RC25 — 専用イラスト第1弾の登録準備
RC24 7f1f4db99a0339cfcd88431819bbeec3d38a34b5、CI 48256133189 全合格。GPT Images生成の2×2画像1536×1024から各768×512に切り出した4枚のWebP。絵と場面の対応を目視確認したが、独立安全・権利レビューと印刷用原本は未確認。現在はRC24、画像バイナリ登録は未完了。
- rv1-03 — assets/review-quake-classroom.webp（768×512）
- rv2-01 — assets/review-quake-road.webp（768×512）
- rv2-06 — assets/review-lightning-schoolyard.webp（768×512）
- rv3-02 — assets/review-corridor-before-fire.webp（768×512）

## 登録
開発ブランチ dev/rc13-learning-flow の assets/ に4つのWebPを配置。公開用mainには置かない。ローカルチェックアウトなら素材ZIPをそのまま指定できる:
- `python tools/activate_rc25_artwork.py --plan --bundle <ZIP>`（バイト検証と全変更箇所を検査、書き込みなし）
- `python tools/activate_rc25_artwork.py --apply --bundle <ZIP>`（ローカルにのみ反映）。assets/へ配置済みなら --bundle を省く。
- 全旧ランタイム19ファイル・4画像のSHA256、全変更箇所を検証してから書き込む。画像登録・有効化後の全CIを通過するまではRC25完成とはしない。
- 有効化計画は4問のmediaだけを変更する。問題本文・正答・出典・保存形式は維持。23ランタイムファイル、12画像、301レビュー項目、オフラインの画像デコード、表示とaltを確認する試験に更新。既存画像は削除しない。
- 本番・公開ワークフロー・note販売・承認データは変更しない。学習用画像、実際の災害場面ではない旨を明示する。高精細印刷用は別途制作・レビュー。

## 登録・有効化記録
ユーザー登録コミット `551c51b83a04c0d968b55fef08c3a587930408c2` に4枚のWebPを確認。全4画像のサイズ・SHA-256・WebPヘッダーが素材台帳と一致し、RC24の19ランタイムファイル・マニフェストのGit blobが全て不変であることも照合した。事前に作成した登録計画を開発ブランチへ適用。RC25の自動テスト結果を確認すること。公開版・既存データ・独立レビュー・販売承認には変更なし。
