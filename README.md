# Raphael（ラファエル）

Gemini Live API を使った、リアルタイム音声対話AIアシスタント「ラファエル」です。
ブラウザ単体でも、スマートグラス **Even Realities G2** 上のアプリとしても動作します。

返答の種類ごとに、決まった言葉から話し始めます。

| 返答の種類 | 最初の言葉 |
|---|---|
| 質問への回答 | 解（かい）、 |
| 了解 | 了（りょう）、 |
| 否定 | 否（いな）、 |
| 通知 | 告（こく）、 |

2026年6月開催のXグラスハッカソンにて制作しました
わかる人はわかりますが元ネタがあります...

## 主な機能

- **リアルタイム音声対話**：マイク音声（PCM 16kHz）を WebSocket で Gemini Live API に送り、返ってきた音声をそのまま再生します
- **自動再接続**：切断されると、指数バックオフ（最大10秒間隔・最大5回）で再接続します
- **Even G2 連携**
  - グラスをタップすると対話を開始します
  - グラスのディスプレイに接続状況を表示します
  - グラス内蔵マイクの音声を Gemini に送ります（接続中のみマイクをON）


## 技術スタック

- HTML / JavaScript（Web Audio API, WebSocket）
- TypeScript / Vite
- [Gemini Live API](https://ai.google.dev/gemini-api/docs/live)（`gemini-3.1-flash-live-preview`、音声 `Kore`）
- [Even Hub SDK](https://www.npmjs.com/package/@evenrealities/even_hub_sdk)（`@evenrealities/even_hub_sdk`）
- [even-dev](https://github.com/BxNxM/even-dev)（Even Hub シミュレーター環境）

## ディレクトリ構成

```
.
├── index.html               # ブラウザ版（単体で動作）
└── even-dev/                # Even Hub シミュレーター環境
    └── apps/raphael/        # Even G2 版アプリ
        ├── index.html       # Gemini Live クライアント
        ├── src/main.ts      # グラス連携（表示・タップ・マイク）
        └── app.json         # アプリ設定（権限など）
```

## 使い方

### 事前準備

[Google AI Studio](https://aistudio.google.com/apikey) で Gemini API キーを取得してください。

> [!WARNING]
> API キーは `index.html` に直接書く方式になっています。キーを書き込んだままコミット・公開しないでください。

### ブラウザ版

1. `index.html` の `apiKey` に API キーを設定します
2. ローカルサーバーで開きます（マイクを使うため、`file://` ではなく `localhost` で開いてください）

   ```bash
   npx serve .
   ```

3. 「対話を開始」ボタンを押し、マイクの使用を許可して話しかけます

### Even G2 版(一時的にレンタルして確かめただけなので、長期的なサポートは難しいです)

1. `even-dev/apps/raphael/index.html` の `apiKey` に API キーを設定します
2. シミュレーターを起動して `raphael` を選びます

   ```bash
   cd even-dev
   ./start-even.sh raphael
   ```

3. グラス（またはシミュレーター）でタップすると対話が始まります

## カスタマイズ

`index.html` の次の部分を書き換えると、キャラクターや声を変えられます。

- `SYSTEM_INSTRUCTION_TEXT`：AIの役割・口調・ルール
- `voice_name`：声の種類（`Aoede` / `Charon` / `Fenrir` / `Kore` / `Puck`）

## クレジット

`even-dev/` は [even-dev](https://github.com/BxNxM/even-dev) をもとにしています。ライセンスは `even-dev/LICENSE` を参照してください。
