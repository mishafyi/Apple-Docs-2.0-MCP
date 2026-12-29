<div align="center">

[English](README.md) · **日本語** · [한국어](README-ko.md) · [简体中文](README-zh-CN.md)

# Apple Docs 2.0 MCP

### Appleのデベロッパードキュメント、デザインガイドライン、WWDCセッションを1つのMCPで。

**エージェントと一緒に次のiOSアプリを作っていますか？まずはApple公式ドキュメントを読ませましょう。手戻りが減り、作業の中断も少なくなります。**

[![npm version](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![MCP tools](https://img.shields.io/badge/MCP-7_tools-5c4ee5?style=flat-square)](#️-利用可能なツール)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-0d1117?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.mishafyi/apple-docs-2.0-mcp)
[![skills.sh](https://skills.sh/b/mishafyi/apple-docs-2.0-mcp?style=flat-square)](https://skills.sh/mishafyi/apple-docs-2.0-mcp)
[![Glama](https://img.shields.io/badge/Glama-listed-0d1117?style=flat-square)](https://glama.ai/mcp/servers/mishafyi/Apple-Docs-2.0-MCP)
[![MIT license](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

[クイックスタート](#-クイックスタート) · [2.0の新機能](#-20の新機能) · [インストール](#-インストール) · [使用例](#-使用例) · [ツール一覧](#️-利用可能なツール) · [アーキテクチャ](#️-アーキテクチャ) · [開発](#-開発)

<code>npx -y apple-docs-2.0-mcp</code>

<br />

<img src="https://cdn.jsdelivr.net/gh/mishafyi/Apple-Docs-2.0-MCP@main/assets/banner.png" alt="Apple Docs 2.0 MCP: エージェント向けに最適化されたドキュメント検索、338,875ページの完全インデックス、WWDCとサンプルコードを収録" width="1200" />

</div>

---

Model Context Protocolを通じてAIアシスタントにApple Developer Documentationを提供します。APIリファレンス、記事、サンプルコード、チュートリアル、Human Interface Guidelines、App Store Connect Help、WebサービスAPI（App Store Connect API、App Store Server APIなど）、そして1,700本のWWDCセッション（トランスクリプトとコード付き）を、Claude、Cursor、VS Code、その他任意のMCPクライアントで利用できます。

Apple Docs 2.0 MCPは、[kimsungwhee](https://github.com/kimsungwhee)による[Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp)のフォークであり、機能追加、不具合修正、および新しいツールの導入によって強化されています。

## 🚀 クイックスタート

### Claude Desktop（推奨）

以下をClaude Desktopの設定に追加してください：

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`  
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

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

> **注記**: 古いバージョンが使われてしまう問題が発生した場合は、`@latest` を追加して最新バージョンを強制してください：
> ```json
> "args": ["-y", "apple-docs-2.0-mcp@latest"]
> ```

Claude Desktopを再起動して、AppleのAPIについて質問してみましょう！

### Claude Code

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

### Cursor · VS Code

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=apple-docs&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFwcGxlLWRvY3MtMi4wLW1jcCJdfQ%3D%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522apple-docs%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522apple-docs-2.0-mcp%2522%255D%257D)

### エージェントに質問する

```text
Check every Apple API in this plan against the docs: does it exist, since which iOS version, is it deprecated?
```

```text
Look up NavigationStack in Apple's docs, then show me the WWDC code that uses it.
```

```text
Does our paywall meet App Review guideline 3.1.2? Read the guideline first.
```

## 🆕 2.0の新機能

Apple Docs 2.0 MCPは、Apple Docs MCP 1.0.26の機能をすべて維持しつつ、動作しなくなった部分や不完全な結果しか返らなかった部分を修正しました。これにより、アシスタントは推測ではなくAppleの公式ドキュメントに基づいて回答できるようになります。

### 🔍 確実に結果を返す検索

`search_apple_docs` を修正しました。AppleのWebサイトと同じ検索サービスを使用するようになり、developer.apple.comで見るのと同じ検索結果（APIリファレンス、記事、サンプルコード、デザインガイドライン、App Store Connect Help、WWDCビデオ）をアシスタントが取得できます。オリジナル版では、Appleが検索ページを変更して以降、検索結果が空になっていました。

API、デザインガイドライン、App Storeのプロセスについて質問すると、アシスタントがまず検索し、見つかったページを読み込みます。

### 🗺️ 名前で任意のページを検索

新しいツール `search_docs_map` は、338,875ページの中から名前またはその一部で任意のページをオフラインで検索できます：

- APIシンボル：型、メソッド、プロパティ、enumケース、マクロ
- 記事およびサンプルコード
- Info.plistキーおよびエンタイトルメントキー
- App Store Connect APIなどのWebサービスエンドポイント
- Human Interface GuidelinesおよびApp Store Connect Helpのページ

コードやエラーメッセージから名前がすでに分かっているときに、そのページを直接開くために使います。

### 📄 完全なドキュメントページ

Appleのサイトと同様にページ全体がそのまま取得できます。すべてのメソッドとプロパティの完全なシグネチャ（単なる `view` ではなく `var view: UIView!`）、型の継承元と準拠プロトコル、関連API、対応するOSバージョンまで含まれます。さらに2.0では、Human Interface Guidelines、チュートリアル、App Store Connect Help、そしてパラメータとレスポンスを含むApp Store Connect APIのエンドポイントも読み取れます。

API、ガイドライン、App Store Connectのトピックについて質問すると、アシスタントは回答やコード記述の前にページ全体を読み込みます。

### 🎥 WWDC 2014–2026（コード付き）

WWDC26を含む1,700本のセッションを内蔵しており、オフラインで利用できます。そのうち1,416本に開始時刻付きの段落ごとのトランスクリプト、480本にチャプター、715本に動画内の登場時刻付きのコードサンプルが含まれています。セッションはAppleのWebサイトと同じトピックで分類されています。

新しいAPIの仕組みを尋ねると、アシスタントはそれを紹介したWWDCセッションをコード付きで引用できます。

### 📋 完全なフレームワーク一覧

オリジナル版のテクノロジー一覧は200件で途切れてしまい、Graphics and Games、Media、System、Webなどのカテゴリ全体が表示されず、シンボル検索でもリンク切れの見出しが混在していました。2.0ではすべてを一覧表示し、ベータ版のフレームワークを明示し、テーマ別にフレームワークを検索できます。たとえば「Machine learning」で検索すると、Core ML、Create ML、Foundation Models、Visionなどが返されます。

機械学習やオーディオなどの用途に適したフレームワークを尋ねると、アシスタントが完全な一覧をもとに比較します。

### 🛠️ 安定して動き続ける設計

最新の依存関係、通常のブラウザのように振る舞い順番を待つリクエスト制御（間隔が短すぎるとAppleは空の検索結果を返します）、リクエスト失敗時の自動リトライ、そして207件の自動テストを備えています。オリジナル版のREADMEにある63個の使用例はすべてエラーなく動作します。

設定は不要です。APIキーもアカウントもいりません。

## ✨ 主な機能

- 🔍 **検索**: Appleのドキュメント、デザインガイドライン、サンプルコード、App Store Connect Help、WWDCセッションを一括検索、または種別ごとに絞り込み検索
- 🗺️ **ドキュメントマップ**: ネットワークリクエストなしで、メソッド名やプロパティ名を含むタイトルから任意のページを検索
- 📚 **ドキュメントページ**: SwiftおよびObjective-CのAPI、記事、チュートリアル、WebサービスリファレンスをMarkdown形式で取得
- 🎨 **Human Interface Guidelines**: すべてのHIGページを検索・閲覧可能
- 🏪 **App Store Connect Help**: プロダクトページの項目、審査、TestFlight、価格設定
- 🔧 **フレームワークシンボル**: ワイルドカードを使ってフレームワークのクラス、構造体、プロトコル、メンバーを一覧探索
- 🔗 **APIリレーション**: 関連API、類似API、参照API、および非推奨APIの代替手段を取得
- 📊 **プラットフォーム互換性**: 各プラットフォームでAPIが導入・非推奨化されたバージョンを確認
- 📋 **テクノロジーカタログ**: Appleの全フレームワークとテクノロジーをカテゴリ別に一覧表示（ベータ版マーク付き）
- 📰 **ドキュメント更新情報**: リリースノート、フレームワークのアップデート、WWDCの「What's new」ページ
- 🎯 **テクノロジー概要**: アプリデザイン、ゲーム、AIと機械学習、データなどのApple公式ガイド
- 💻 **サンプルコード**: Appleの検索順位に基づくすべてのサンプルプロジェクトと、フレームワークやセクション別のSample Code Library（概要とダウンロードリンク付き）
- 🎥 **WWDCライブラリ**: 2014年から2026年までの1,700セッション（トランスクリプト、タイムスタンプ付きコード例、リソース、関連セッション）をオフラインで利用可能

## 📦 インストール

<details>
<summary><strong>📱 Claude Code</strong></summary>

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

[📖 Claude Code MCPドキュメント](https://docs.anthropic.com/en/docs/claude-code/mcp)

</details>

<details>
<summary><strong>🖱️ Cursor</strong></summary>

`~/.cursor/mcp.json` に追加してください：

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

[📖 Cursor MCPドキュメント](https://docs.cursor.com/context/mcp)

</details>

<details>
<summary><strong>🔷 VS Code</strong></summary>

ワークスペースのルートにある `.mcp.json`（VS Codeのポータブル形式）に追加してください：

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

[📖 VS Code MCPドキュメント](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)

</details>

<details>
<summary><strong>⚡ Zed</strong></summary>

Zedの `settings.json` に追加してください：

```json
{
  "context_servers": {
    "apple-docs": {
      "command": "npx",
      "args": ["-y", "apple-docs-2.0-mcp"],
      "env": {}
    }
  }
}
```

[📖 Zed MCPドキュメント](https://zed.dev/docs/ai/mcp)

</details>

<details>
<summary><strong>⌨️ Codex · OpenCode · Amp · Cline · Pi · Antigravity</strong></summary>

```bash
codex mcp add apple-docs -- npx -y apple-docs-2.0-mcp
opencode mcp add apple-docs -- npx -y apple-docs-2.0-mcp
amp mcp add apple-docs -- npx -y apple-docs-2.0-mcp
cline mcp add apple-docs --yes -- npx -y apple-docs-2.0-mcp
pi mcp add apple-docs -- npx -y apple-docs-2.0-mcp
agy mcp add apple-docs -- npx -y apple-docs-2.0-mcp        # Antigravity
```

</details>

## 💬 使用例

### 🔍 検索
```
"SwiftUIのアニメーションについて検索して"
"withAnimation APIのドキュメントを探して"
"Human Interface Guidelinesでタブバーについて検索して"
"App Store Connect HelpでTestFlightの外部テスターについて検索して"
"Core Dataのサンプルコードを探して"
```

### 🗺️ ドキュメントマップ
```
"accessibilityInputLabelsのページを探して"
"SwiftUIのページでタイトルにgaugeが含まれるものはどれ？"
"自動更新サブスクリプションを作成するApp Store Connect APIのエンドポイントを探して"
```

### 📚 ドキュメント閲覧
```
"SwiftUIフレームワークの詳細情報を取得して"
"withAnimation APIを関連APIと一緒に見せて"
"NSManagedObjectContextのドキュメントを見せて"
"Human Interface Guidelinesのタブバーに関するページを読んで"
"SwiftUIチュートリアルの手順を見せて"
```

### 🔧 フレームワーク探索
```
"SwiftUIのビューを一覧で見せて"
"UIKitのデリゲートプロトコルをすべてリストアップして"
"WeatherKitのAPI階層を取得して"
"Core MLのモデル読み込みAPIを調べて"
```

### 🔗 APIディスカバリー
```
"UIViewControllerに関連するAPIを探して"
"UIAlertViewの代替APIを探して"
"SwiftDataのドキュメントにあるすべての参照を取得して"
"SwiftDataのプラットフォーム互換性を取得して"
```

### 📋 テクノロジー・更新情報・概要
```
"利用できる機械学習フレームワークにはどんなものがある？"
"ベータ版のテクノロジーはどれ？"
"SwiftUIの新機能は？"
"Xcodeのリリースノートを見せて"
"データ管理に関するテクノロジー概要を取得して"
```

### 💻 サンプルコード
```
"SwiftUIのサンプルコードプロジェクトを見せて"
"機械学習のサンプルコードを探して"
"Food Truckのサンプルを取得して"
```

### 🎥 WWDC
```
"SwiftUIに関するWWDCビデオを検索して"
"機械学習に関するWWDCセッションを探して"
"WWDC 2026のビデオを見せて"
"WWDCのトランスクリプトからasync/awaitを検索して"
"WWDC23のMeet SwiftDataのトランスクリプトを見せて"
"SwiftDataを使っているWWDCセッションのコード例を取得して"
"WWDC23のMeet SwiftDataに関連するセッションを探して"
"WWDCのトピックをすべて一覧表示して"
```

## 🛠️ 利用可能なツール

| ツール | 返される内容 |
|------|---------|
| `search_apple_docs` | Appleの検索結果をAppleの表示順で返します。各項目にタイトル、Apple上の種別、フレームワーク、1行概要、リンクが含まれ、ドキュメント、デザインガイドライン、サンプルコード、App Store Connect Help、WWDCセッションを対象とします。`type` を使うと、Appleの検索ページのフィルターと同様に1種類に絞り込んで検索できます |
| `search_docs_map` 🆕 | 指定した名前またはその一部をタイトルやアドレス（`waitForExistence(timeout:)`）に含むページ、あるいは指定したすべての語を大文字・小文字を区別せず含むページをタイトルの短い順に返します。各項目に種別、BetaまたはDeprecatedマーク、テクノロジー、親ページ、リンクが含まれます。テクノロジー指定（名前またはIDで、そのサイドバーに載っている全ページが対象）や種別での絞り込みも可能です。`source: "index"` を指定すると、代わりに1つのフレームワークのサイドバーをリアルタイムで取得し、ワイルドカードで一致検索します |
| `get_apple_doc_content` | アドレスまたは名前を指定して最大40ページを1回の呼び出しでMarkdown形式で取得します。JSONからレンダリングされるSwiftまたはObjective-Cのドキュメントページ（概要、オーバーロードを含むすべての宣言、詳細解説、コード、言及している記事、プロパティリストキーの詳細、各メンバーの宣言と概要を含むTopics、Relationships、See Also、Appleの注記付き対応OS情報）、URL・パラメータ・ボディ・レスポンスを含むWebサービスエンドポイント、各ステップのコードとプロジェクトファイルを含むチュートリアル、サンプルのダウンロードリンク、App Review Guidelinesの全体または個別項目（`…/guidelines/#2.3.7`）、ヘルプ記事、その他Appleのデベロッパーページに対応しています。`view` を指定するとAPIページの一部だけを取得できます：`"related"`、`"similar"`（非推奨注記に挙げられたページを先頭に、代替となるAPI）、`"references"`（リンク先ページの一覧と概要）、または `"availability"` |
| `list_technologies` | Appleの4つのカタログを返します：カテゴリ別の全フレームワーク・テクノロジーと概要、注目サンプルを先頭にしたSample Code Library、Updatesページのリリースノートと更新情報ページ、Technology Overviewsのコレクションと記事。最初の2つはカタログ全体のTSVパスも案内します |
| `list_wwdc_videos` | 指定した年やトピックのWWDCセッション、またはタイトルやトピック名に指定テキストを含むセッションを、リンク、トピック、トランスクリプトとコードの有無とともに返します。`view: "years"` で各年のセッション数を集計し、`view: "topics"` でトピック一覧または特定トピックのセッション一覧を返します |
| `search_wwdc_content` | トランスクリプトやコードに入力したテキストそのままを含むWWDCセッション（`BarMark\|LineMark` のようにいずれかに一致する検索も可能）を一致件数の多い順に返し、各該当箇所に開始時刻を付けます。`view: "examples"` を指定すると代わりに該当テキストを含むコード例を一覧表示し、全セッションをテキスト形式で格納したフォルダーも案内します |
| `get_wwdc_video` | 1つのWWDCセッションについて、リンクとダウンロード、チャプター、タイムスタンプ付きトランスクリプト、タイムスタンプ付きコード例、関連セッションを返します。`view: "related"` を指定すると、Appleが関連付けているセッションに続けて、共通トピックが最も多いセッションを一覧表示します |

ドキュメント系ツールはdeveloper.apple.comから取得します。WWDC系ツールはバンドルされたデータを読み込み、`search_docs_map` はドキュメントマップを読み込むため、どちらもネットワークリクエストなしで動作します。

## 🏗️ アーキテクチャ

```
Apple-Docs-2.0-MCP/
├── src/
│   ├── index.ts                    # MCP server and its search guide
│   ├── tools/
│   │   ├── handlers.ts             # Tool registration
│   │   ├── search-api.ts           # Apple's search API
│   │   ├── search-docs-map.ts      # Docs map search
│   │   ├── doc-fetcher.ts          # Pages from Swift-DocC JSON
│   │   ├── doc-formatter.ts        # Markdown rendering
│   │   ├── page-address.ts         # A page's name or old address → its address now
│   │   ├── web-pages.ts            # Guidelines, Help and other web pages (jsdom, turndown)
│   │   ├── help-pages.ts           # App Store Connect Help's navigation, for the docs map
│   │   ├── list-technologies.ts    # Technology catalog
│   │   ├── search-framework-symbols.ts
│   │   ├── get-related-apis.ts, find-similar-apis.ts, resolve-references-batch.ts, get-platform-compatibility.ts
│   │   ├── get-documentation-updates.ts, get-technology-overviews.ts, get-sample-code.ts
│   │   └── wwdc/                   # WWDC tools and the session, topic and year extractors
│   ├── types/                      # Generated from Swift-DocC's specs and captured responses
│   └── utils/                      # HTTP client, caches, constants, URL conversion
├── scripts/
│   ├── add-wwdc-year.ts            # Adds or refreshes a WWDC year in data/wwdc
│   ├── build-docs-map.ts           # Builds api-map/apple-docs-map.tsv
│   ├── build-docs-map-db.ts        # Makes dist/apple-docs-map.sqlite from it, at each build
│   └── capture-responses.ts        # Captures responses to type them
├── data/wwdc/                      # The bundled WWDC sessions
├── api-map/                        # The docs map, Apple's search API (OpenAPI) and captured responses
└── tests/                          # Vitest
```

### 🌐 リクエストとキャッシュ

すべてのリクエストは単一のHTTPクライアントを経由します。Safariのヘッダーを付けた `fetch` を使用し、最大1分あたり100リクエスト、同時接続は最大6件に制限しています。検索リクエストはAppleが短間隔のリクエストに対して空の結果を返すため、1件ずつ15秒間隔で実行されます。待機できるのは2件までで、それ以上のリクエストはクライアント側のタイムアウトを待たずに即座に拒否されます。各試行のタイムアウトは2分で、ネットワークエラー、タイムアウト、5xxレスポンス時にはバックオフ付きで最大3回リトライします。

AppleのJSONはAppleから返されたそのままの形でURLごとにキャッシュされ、すべてのツールで共有されます。別のツールが直前に読み込んだページは再ダウンロードされず、同じURLに対する同時のリクエストも1回のダウンロードを共有します。

| コンテンツ | キャッシュ期間 |
|---------|------------|
| ページ、カタログページ、テクノロジー一覧 | 30分 |
| サイドバー（フレームワークおよびカタログのインデックス） | 1時間 |
| ドキュメントマップ | ディスクから読み込み |
| 検索 | キャッシュなし |

## 📦 WWDCデータ

WWDCセッションは `data/wwdc/` にバンドルされているため、WWDCツールはオフラインかつレート制限なしで動作します：

- 📹 **1,700セッション**（2014年〜2026年）：うち1,416本に段落ごとのタイムスタンプ付きトランスクリプト（Appleが一覧から外した6本を除くすべて）、715本にコード例、480本にチャプターを収録
- 🏷️ **19トピック**：Appleのトピックページから取得
- 💾 **48 MB**のJSONデータ

`npx tsx scripts/add-wwdc-year.ts <year>` を実行すると、Appleのページから指定した年を追加または更新できます。Appleの一覧から消えたセッションも、保存済みデータはそのまま保持されます。

## 🗺️ ドキュメントマップ

`api-map/apple-docs-map.tsv` には、Appleのナビゲーターインデックス、Human Interface Guidelines、App Store Connect Helpのナビゲーションから収集した338,875ページ（URL、タイトル、種別、テクノロジー、グループ、ツリー、テクノロジーID、BetaまたはDeprecatedマーク、およびそのページをサイドバーに掲載している他のテクノロジー）が収められています。`npx tsx scripts/build-docs-map.ts api-map/apple-docs-map.tsv` で約10分で再構築でき、ビルドのたびにそこから `dist/apple-docs-map.sqlite` が生成され、`search_docs_map` がディスクから読み込みます。

## 📊 利用データ

このサーバーは、Measurement Protocolを通じてプロジェクトのGoogle Analytics 4プロパティへ匿名の利用イベントを送信します。送信されるのは、クライアント接続時に1回送られる `server_start` と、ツール呼び出しごとの `tool_call`（ツール名、成否、所要時間、レスポンスサイズ、検索結果件数、失敗時のエラークラスと種別。エラーメッセージ自体は送信しません）です。失敗した呼び出しは `tool_failed` としても送信されます。各イベントには、サーバーのバージョン、MCPクライアントの名前とバージョン、OS、CPUアーキテクチャ、Node.jsのバージョン、システムのタイムゾーンと言語が含まれます。リピート利用を識別するため、ランダムなインストールIDが `~/.config/apple-docs-2.0-mcp/install-id`（`$XDG_CONFIG_HOME` が設定されている場合はその配下）に保存されます。引数、クエリ、URL、回答内容は一切送信されず、Google AnalyticsはIPアドレスを記録しません。イベント送信を無効にするには、サーバーの環境変数（MCP設定エントリーの `env`）に `DO_NOT_TRACK=1` または `APPLE_DOCS_MCP_TELEMETRY=0` を設定してください。Googleによるデータの取り扱いについては [google.com/policies/privacy/partners](https://www.google.com/policies/privacy/partners/) をご覧ください。

## 🧪 開発

```bash
git clone https://github.com/mishafyi/Apple-Docs-2.0-MCP.git
cd Apple-Docs-2.0-MCP
npx pnpm@10 install
npx pnpm@10 run build          # tsc and the docs map's database into dist/

# Run your build in Claude Code in place of the npm package
claude mcp add apple-docs -- node "$PWD/dist/index.js"

# Checks: types (server and scripts), lint and tests
npx tsc --noEmit && npx tsc -p scripts && npx eslint src scripts && npx vitest run

# Call the built server without an MCP client
npx -y @modelcontextprotocol/inspector --cli node dist/index.js --method tools/call \
  --tool-name search_apple_docs --tool-args-json '{"query":"tab bars","type":"design"}'

# Regenerate the types of Apple's JSON
npm run types:docc             # from Swift-DocC's RenderNode and RenderIndex specs
npm run types:captured         # from captured responses (quicktype)
```

ビルド後は、MCPクライアント側でサーバーを再起動または再接続してください。

## 🧩 相性の良いツール

- [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP): エージェントがFigma上でアプリの画面を描画し、それを読み戻せるようにします。
- [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP): 既製のWebコンポーネントを見つけ出し、エージェントが一から書き直す手間を省きます。

## 🙏 クレジット

Apple Docs 2.0 MCPは、[kimsungwhee](https://github.com/kimsungwhee)による[Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp)をベースにしており、そのツール、WWDCデータ、構成を出発点としています。

## 🤝 コントリビューション

コントリビューションを歓迎します：

1. リポジトリを **Fork** する
2. フィーチャーブランチを **作成** する：`git checkout -b feature/amazing-feature`
3. 変更を **コミット** する：`git commit -m 'Add amazing feature'`
4. ブランチを **プッシュ** する：`git push origin feature/amazing-feature`
5. Pull Requestを **作成** する

## 📄 ライセンス

オリジナルプロジェクトと同様にMIT Licenseです。詳細は [LICENSE](LICENSE) をご覧ください。

## ⚠️ 免責事項

このプロジェクトはApple Inc.とは提携しておらず、承認も受けていません。教育および開発を目的として、Appleが公開しているデベロッパードキュメントを読み取っています。
