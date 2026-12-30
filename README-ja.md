<div align="center">

[English](README.md) · **日本語** · [한국어](README-ko.md) · [简体中文](README-zh-CN.md)

# Apple Docs 2.0 MCP

### エージェントが Swift を書く前に Apple のドキュメントを読み、書いたコードに古い API がないか確認します。

[![npm](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

<img src="https://raw.githubusercontent.com/mishafyi/Apple-Docs-2.0-MCP/main/assets/banner.png" alt="書いた Swift が古くないかを尋ねると、古い API 5 つと存在しないアイコン 1 つを、Apple が勧める置き換えとともに示す様子" width="1200" />

</div>

情報源はすべて Apple です。API リファレンス、サンプルコード、Human Interface Guidelines、App Review ガイドライン、App Store Connect ヘルプ、そして WWDC セッション 1,700 本。API キーもアカウントも不要です。

## クイックスタート

```bash
npx add-mcp apple-docs-2.0-mcp --name apple-docs -g
```

Claude Code、Codex、Cursor など [28 種類のコーディングエージェント](https://github.com/neon-solutions/add-mcp#supported-agents)に対応し、どれに設定するかを尋ねます。あとはエージェントに頼むだけです。

```text
この計画の Apple API を確認して。存在するか、どの iOS からか、非推奨か
Apple のドキュメントで NavigationStack を調べて、それを使っている WWDC のコードを見せて
変更した Swift ファイルに古いものはない？ check_swift が見つけたものを直して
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

<details>
<summary><b>8 つのツール</b></summary>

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

検索とページは developer.apple.com からその場で取得し、ページは 30 分間保持します。2026 年 12 月 28 日に作成したドキュメントマップと WWDC セッションはパッケージに含まれます。検索は 1 件ずつ、それぞれ約 5 秒で実行します。待てるのは 6 件までで、それ以上は助言とともに断ります。

</details>

<details>
<summary><b>手動での設定</b></summary>

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=apple-docs&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFwcGxlLWRvY3MtMi4wLW1jcCJdfQ%3D%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522apple-docs%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522apple-docs-2.0-mcp%2522%255D%257D)

Claude Code では `claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp` を実行します。設定ファイルを使うクライアントには、次を追加します。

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

`npx skills add mishafyi/Apple-Docs-2.0-MCP` で、ツールの上手な使い方をまとめたスキルを追加できます。

</details>

<details>
<summary><b>開発</b></summary>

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

</details>

## 利用データ

匿名のイベントをプロジェクトの Google Analytics に送信します。内容は、動いたツール、その結果、動作環境のバージョンとシステムです。依頼の内容や応答は決して含まれません。サーバーの環境変数に `DO_NOT_TRACK=1` を設定すると無効になります。[イベントに含まれるすべての項目](USAGE-DATA.md#利用データ)

## クレジットとライセンス

Apple Docs 2.0 MCP は、[kimsungwhee](https://github.com/kimsungwhee) による [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp) のフォークで、そのツール、WWDC データ、構造から出発しました。ドキュメントマップ、名前でのページ取得、デザインと審査のガイドライン、ヘルプ、WWDC26、Apple の現在のサイトで動く検索を追加しています。

[MIT](LICENSE)。Apple Inc. とは関係ありません。Apple の公開ページを読み取ります。

**相性の良い MCP**: エージェントがアプリの画面を Figma に描ける [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP) と、Swift パッケージや Web コンポーネントを探す [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP)。
