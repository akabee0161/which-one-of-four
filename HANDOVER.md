# どれかな？（4つ） Handover

## 進捗
作業: 幼児向け知育ゲーム
工程:
1. 共通素材を作る（forge のコピー・21 種類の絵・声・鳴き声・copy-assets.sh）（完了）
2. なまえタッチを作って公開する（完了）
3. ひな形を作り、残りの 8 本を作って公開する ← 今ここ
段階: 実装（8 本中 1 本）
次にやること:
- このゲームの最初の PR（→ `main`）を依頼者がマージし、本番 https://ankardo.com/play/which-one-of-four/ が開くことを確かめる
- ankardo のカタログ（`site/content/games/which-one-of-four.json`）・スクリーンショット・`_redirects` を足す
- `main` から `develop` を作り、プレビューを作業ページ（personal-work-hub）に足す

## 今の状態

- 遊びは実装済み（`src/game/similar.ts`・`questions.ts`・`game.ts`・`src/style.css`）。決まりは `CLAUDE.md` の「このゲームの遊びの決まり」
- 素材（`public/chiiku/`）は、ankardo の `scripts/copy-assets.sh chiiku . --no-cry` で入れたもの（コピー元は `chiiku-assets.md`）
- 実装計画は ankardo のブランチ `docs/which-one-of-four-plan` の `docs/superpowers/plans/2026-11-28-which-one-of-four.md`

## ひな形とずれている共通部分

PR #1 のレビュー対応で、`src/common/` を次のとおり直した。ankardo のひな形 `templates/chiiku-game/`（と which-one-of-two）には、まだ入っていない。入れるかは依頼者が決める（入れるなら PR を分ける）

- `activate.ts`: 押し終わりで document のリスナーを両方外す。キーを押したままフォーカスが外れても、click の抑止に期限を設ける
- `long-press.ts`・`exit-button.ts`: 押している間に画面が替わっても、後からタイトルへ戻さない（document で離したことを受ける・画面に無いボタンでは終えない）
- `audio.ts`: 取得からデコードまでに期限（`LOAD_TIMEOUT_MS`、10 秒）を設け、受信が止まっても次へ進めるようにする
- `common.css`: 「？」のパネルを画面の高さに収め、中で縦に送れるようにする（文字を大きくした端末のため）

## 直していない申し送り

- deploy の `concurrency` は足さない（依頼者の判断。ankardo の工程 3 の計画）。CodeRabbit が PR #1 で指摘した

- `buildQuestions` が例外を出すと、「つづける」で区切りの画面のまま止まる（21 種類の素材では起きない。1 本目と同じ）
