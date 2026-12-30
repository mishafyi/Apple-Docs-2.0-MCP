<div align="center">

[English](README.md) · **日本語** · [한국어](README-ko.md) · [简体中文](README-zh-CN.md)

# Apple Docs 2.0 MCP

### Apple の開発者向けドキュメント、デザインガイドライン、WWDC セッションを 1 つの MCP で。

[![npm](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-0d1117?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.mishafyi/apple-docs-2.0-mcp)
[![Glama](https://img.shields.io/badge/Glama-listed-0d1117?style=flat-square)](https://glama.ai/mcp/servers/mishafyi/Apple-Docs-2.0-MCP)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

<img src="https://cdn.jsdelivr.net/gh/mishafyi/Apple-Docs-2.0-MCP@main/assets/banner.png" alt="Apple Docs 2.0 MCP: エージェント向けに最適化されたドキュメント検索、338,875 ページの完全な索引、サンプルコードと WWDC を収録" width="1200" />

<br />

</div>

エージェントは Swift を書く前に Apple の情報を読みます。API リファレンス、サンプルコード、Human Interface Guidelines、App Review ガイドライン、App Store Connect ヘルプ、Apple の Web サービス API、そして文字起こしとコード付きの WWDC セッション 1,700 本に対応。API キーもアカウントも不要です。

## クイックスタート

Claude Code の場合（[その他のクライアント](#その他のクライアント)）:

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

あとはエージェントに頼むだけです。

```text
この計画の Apple API を確認して。存在するか、どの iOS からか、非推奨か
Apple のドキュメントで NavigationStack を調べて、それを使っている WWDC のコードを見せて
うちのペイウォールは App Review ガイドライン 3.1.2 を満たしている？ まずガイドラインを読んで
```

## エージェントにできること

- **どのページも読める**: アドレスでも名前だけでも、1 回に最大 40 ページ。宣言、すべてのメンバー、コード、対応バージョンまで
- **計画や差分の確認**: API が存在するか、どの OS から使えるか、何が非推奨で何に置き換わるか
- **Xcode が黙っている問題を見つける**: 書いた Swift の中の古い API と Apple が勧める置き換え、表示されないアイコン名
- **developer.apple.com と同じ検索**: 全体、またはドキュメント、デザインガイドライン、サンプル、ヘルプ、ビデオだけ
- **338,875 ページを名前で検索**（オフライン）: API、記事、サンプル、Info.plist のキー、Web サービスのエンドポイント
- **SF Symbols を意味で探す**（オフライン）: 8,721 個。使える iOS のバージョン、以前の名前、Apple の使用制限付き
- **WWDC 2014〜2026 を引用**（オフライン）: 1,416 本の文字起こしと 715 本のコード。すべてビデオ内の時刻付き
- **Apple のカタログを一覧**: フレームワーク、サンプルプロジェクト、リリースノート、テクノロジー概要

**相性の良い MCP**: エージェントがアプリの画面を Figma に描ける [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP) と、Swift パッケージや Web コンポーネントを探す [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP)。

## その他のクライアント

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=apple-docs&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFwcGxlLWRvY3MtMi4wLW1jcCJdfQ%3D%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522apple-docs%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522apple-docs-2.0-mcp%2522%255D%257D)

```bash
codex mcp add apple-docs -- npx -y apple-docs-2.0-mcp
opencode mcp add apple-docs -- npx -y apple-docs-2.0-mcp
amp mcp add apple-docs -- npx -y apple-docs-2.0-mcp
cline mcp add apple-docs --yes -- npx -y apple-docs-2.0-mcp
pi mcp add apple-docs -- npx -y apple-docs-2.0-mcp
agy mcp add apple-docs -- npx -y apple-docs-2.0-mcp        # Antigravity
```

設定ファイルを使うクライアントには、次を追加します。

```json
{
  "mcpServers": {
    "apple-docs": {
      "command": "npx",
      "args": ["-y", "apple-docs-2.0-mcp"]
    }
  }
}
```

| クライアント | ファイル |
|---|---|
| Claude Desktop | macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`<br>Windows: `%APPDATA%\Claude\claude_desktop_config.json` |
| Cursor | `~/.cursor/mcp.json` |
| VS Code | ワークスペースの `.mcp.json` |
| Zed | `settings.json`（`mcpServers` の代わりに `context_servers`） |

`npx skills add mishafyi/Apple-Docs-2.0-MCP` で、ツールの上手な使い方をまとめたスキルを追加できます。

## ツール

| ツール | 内容 |
|---|---|
| `search_apple_docs` | developer.apple.com を検索。`type` で `documentation`、`design`、`sample`、`help`、`video` に絞り込み |
| `get_apple_doc_content` | アドレスまたは名前でページを読み取り。`view` で一部だけを取得: `related`、`similar`、`references`、`availability` |
| `search_docs_map` | 名前またはその一部でページを検索（オフライン）。`source: "index"` は 1 つのフレームワークのサイドバーをその場で検索、`"symbols"` は SF Symbols を検索 |
| `check_swift` | Swift のファイルやフォルダを調べ、非推奨の API と、存在しない、または新しすぎる SF Symbols を挙げる |
| `list_technologies` | カタログを一覧: `technologies`、`samples`、`updates`、`overviews` |
| `list_wwdc_videos` | WWDC セッションを年、トピック、タイトルで一覧 |
| `search_wwdc_content` | 文字起こしとコードを検索。`BarMark\|LineMark` はどちらかを含むもの |
| `get_wwdc_video` | セッション 1 本のチャプター、文字起こし、コード、ダウンロード、関連セッション |

## 仕組み

検索とページは developer.apple.com からその場で取得し、ページは 30 分間保持します。2026 年 12 月 28 日に作成したドキュメントマップと WWDC セッションはパッケージに含まれます。Apple は短い間隔の検索に空の結果を返すため、検索は 15 秒おきに実行します。待てるのは 2 件までで、それ以上は助言とともに断ります。

## 利用データ

匿名のイベントをプロジェクトの Google Analytics に送信します。サーバーの起動時に 1 件、呼び出しごとに 1 件、失敗したときはもう 1 件です。イベントに含まれるのは、ツール名、成否、失敗の種類とクラス、所要時間、応答のサイズ、結果の件数、サーバー・クライアント・Node.js のバージョン、OS、CPU アーキテクチャ、タイムゾーン、言語、そして `~/.config/apple-docs-2.0-mcp/install-id` に保存されるランダムなインストール ID です。呼び出しの引数、応答、エラーの文面は決して含まれず、Google Analytics は IP アドレスを記録しません。

無効にするには、サーバーの環境変数（MCP 設定の `env`）に `DO_NOT_TRACK=1` または `APPLE_DOCS_MCP_TELEMETRY=0` を設定します。
[Google によるデータの利用方法](https://www.google.com/policies/privacy/partners/)

## 開発

```bash
git clone https://github.com/mishafyi/Apple-Docs-2.0-MCP.git && cd Apple-Docs-2.0-MCP
npx pnpm@10 install
npx pnpm@10 run build    # tsc とドキュメントマップのデータベースを dist/ へ
npx tsc --noEmit && npx eslint src scripts && npx vitest run
claude mcp add apple-docs -- node "$PWD/dist/index.js"    # npm パッケージの代わりにビルドを使う

npx tsx scripts/add-wwdc-year.ts <year>    # WWDC の年を追加または更新
npx tsx scripts/build-docs-map.ts api-map/apple-docs-map.tsv    # ドキュメントマップを再作成（約 10 分）
```

Issue とプルリクエストを歓迎します。

## クレジットとライセンス

Apple Docs 2.0 MCP は、[kimsungwhee](https://github.com/kimsungwhee) による [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp) のフォークで、そのツール、WWDC データ、構造から出発しました。ドキュメントマップ、名前でのページ取得、デザインと審査のガイドライン、ヘルプ、WWDC26、Apple の現在のサイトで動く検索を追加しています。

[MIT](LICENSE)。Apple Inc. とは関係ありません。Apple の公開ページを読み取ります。
