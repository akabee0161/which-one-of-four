# どれかな？（4つ） Handover

## 進捗
作業: 幼児向け知育ゲーム
工程:
1. 共通素材を作る（forge のコピー・21 種類の絵・声・鳴き声・copy-assets.sh）（完了）
2. なまえタッチを作って公開する（完了）
3. ひな形を作り、残りの 8 本を作って公開する ← 今ここ
段階: 実装（8 本中 2 本）
次にやること:
- このゲームの最初の PR（→ `main`）を依頼者がマージし、本番 https://ankardo.com/play/which-one-of-four/ が開くことを確かめる
- ankardo のカタログ（`site/content/games/which-one-of-four.json`）・スクリーンショット・`_redirects` を足す
- `main` から `develop` を作り、プレビューを作業ページ（personal-work-hub）に足す

## 今の状態

- 遊びは実装済み（`src/game/similar.ts`・`questions.ts`・`game.ts`・`src/style.css`）。決まりは `CLAUDE.md` の「このゲームの遊びの決まり」
- 素材（`public/chiiku/`）は、ankardo の `scripts/copy-assets.sh chiiku . --no-cry` で入れたもの（コピー元は `chiiku-assets.md`）
- 実装計画は ankardo のブランチ `docs/which-one-of-four-plan` の `docs/superpowers/plans/2026-11-28-which-one-of-four.md`

## 直していない申し送り

- `buildQuestions` が例外を出すと、「つづける」で区切りの画面のまま止まる（21 種類の素材では起きない。1 本目と同じ）
