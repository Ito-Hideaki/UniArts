# Uniarts

**Uniarts**は、Phaserを用いたフレキシブルな対戦カードゲームです。

## ディレクトリ構成

### ルート

| パス          | 用途                             |
| ------------- | -------------------------------- |
| `assets/`     | 画像編集用ファイル               |
| `dist/`       | ビルド出力先                     |
| `plans/`      | 人間用のメモ                     |
| `public/`     | 静的アセット                     |
| `src/`        | ゲームと画像生成画面のスクリプト |
| `imggen.html` | 画像生成画面                     |
| `index.html`  | ゲーム画面                       |

### /src/

| パス           | 用途                               |
| -------------- | ---------------------------------- |
| `abstracts/`   | ゲーム状態の基本要素               |
| `effects/`     | InstのうちEffectの実処理           |
| `gamedata/`    | カード定義とゲーム進行用ストリーム |
| `gameobjects/` | Phaserの表示・入力オブジェクト     |
| `imggen/`      | 画像生成画面のスクリプト           |
| `inst/`        | `Inst` 型定義とストリーム実行系    |
| `texture/`     | Phaserテクスチャーの読み込み処理   |
| `gamescene.ts` | ゲームシーン                       |
| `main.ts`      | エントリーとPhaser初期化           |
| `run.ts`       | ゲーム実行コンテキストの生成       |
| `util.ts`      | 共通ユーティリティ                 |

## 開発時の見取り図

### 起動からInstStream実行まで

| 起点                 | 処理                                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| `src/main.ts`        | Phaserを初期化して `GameScene` を起動                                                              |
| `GameScene.create()` | UI・Pile・`Run` を作成し、ゲームで使う `InstStream` を `run.registeredStream` に登録                    |
| ゲーム開始操作       | 登録済みの開始用ストリームを実行                                                                   |
| `R` キー             | シーンを再起動                                                                                     |
| `GameScene.update()` | 毎フレーム `Run.progress()` と `InstStreamManager.progress()` を呼び、`InstStream` を進行           |

`Effect` には時間待ちやアニメーションを伴うものがあるため、`InstStream` は同期的に一括実行されるとは限りません。ゲーム設定を変更するときは、`GameScene`、`startRun()`、UI、Pile生成など関連する前提を確認してください。

### 変更時の実装上の注意

- **Effectの追加:** `EffectType` の型定義だけで完了ではありません。`CategorizeInst()` による分類、`EffectExecutor.executeEffect()` での振り分け、Effectの実処理まで一貫して追加し、判別用の `type` と各分岐を整合させます。
- **Controlの追加・変更:** `ControlType` と `RunningInstStream.executeControl()` の両方を更新します。制御構造を変える場合は、ネストや開始・終了の対応も維持してください。
- **ストリームの変更:** 呼び出し側と登録側の参照を一緒に更新します。名称や引数の形を変えるときは、既存の呼び出し箇所とカードデータも確認します。
- **盤面の変更:** Pileの生成と参照で同じ定義を使い、プレイヤー数やプレイヤーIDの前提がUI・盤面・ゲーム進行で食い違わないようにします。
- **状態・値の変更:** 型だけでなく、値の読み書きや評価を行う処理も確認します。ローカル状態とRun内共有状態のスコープを意図せず変えないでください。
- **非同期Effect:** `Effect` は複数フレームにまたがって進む場合があります。同期完了を前提にせず、既存の進行・完了通知の仕組みに合わせます。

### 確認コマンド

| コマンド        | 用途                       |
| --------------- | -------------------------- |
| `npm run check` | TypeScriptの型チェック     |
| `npm run build` | 型チェックを含む本番ビルド |
| `npm run dev`   | 開発サーバー               |

## 主要な型定義

| 型・データ                           | 定義場所                                      | 役割                                                                                    |
| ------------------------------------ | --------------------------------------------- | --------------------------------------------------------------------------------------- |
| `GameInfo`                           | `src/gameinfo.ts`                             | ゲーム全体の基本情報                                                                    |
| `CardInfo`                           | `src/abstracts/card.ts`                       | カードの識別情報と表示用情報                                                            |
| `Card`, `CardState`                  | `src/abstracts/card.ts`                       | 盤面上のカード実体と、そのカードに属する状態                                            |
| `Board`, `CardMoveEvent`             | `src/abstracts/board.ts`                      | カードとPileの管理、カード移動イベント                                                  |
| `Pile`                               | `src/abstracts/pile.ts`                       | カードの集まりと所有プレイヤー情報                                                      |
| `Run`                                | `src/run.ts`                                  | 1回のゲーム実行に必要な盤面・状態・表示物・ストリームなどのコンテキスト                 |
| `CARD_DATA`                          | `src/gamedata/carddata.ts`                    | カード情報 (`info`) と用途別の `InstStream` (`stream`)                                 |
| `InstStream`                         | `src/inst/inst.ts`                            | `Inst` 列 (`body`) と任意の引数名 (`paramAliases`)                                     |
| `Inst`, `Effect`, `Control`          | `src/inst/inst.ts`                            | `Inst` は `Effect` または `Control` の共用体。`Effect` は処理、`Control` は実行制御を表す |
| `Selector`, `CardSelectorEntry`      | `src/inst/inst.ts`                            | `Effect` が対象カードを指定する方法                                                     |
| `NumberEntry`, `NumbersEntry`        | `src/inst/inst.ts`                            | `Inst` 内で数値や数値の集合を指定する方法                                             |
| `MemoryKey`, `MemoryValue`, `Memory` | `src/inst/inst.ts`, `src/inst/instdecoder.ts` | メモリのキー・値と、その保持方法                                                       |
| `FullMemory`, `MemoryEntry`          | `src/inst/instdecoder.ts`, `src/inst/inst.ts` | ローカル/Run共有メモリと、通常または動的に組み立てるキーの参照                          |

`FullMemory` はストリーム内のローカルメモリ (`local`) とRun共有メモリ (`run`) をまとめます。`r.` で始まるキーは共有メモリ、それ以外はローカルメモリを参照します。`MemoryEntry` は通常のキーに加え、数値を使って組み立てる入れ子キーを表します。
