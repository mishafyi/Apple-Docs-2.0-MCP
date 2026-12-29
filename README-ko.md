<div align="center">

[English](README.md) · [日本語](README-ja.md) · **한국어** · [简体中文](README-zh-CN.md)

# Apple Docs 2.0 MCP

### Apple 개발자 문서, 디자인 가이드라인, WWDC 세션을 위한 하나의 MCP.

**에이전트와 함께 다음 iOS 앱을 만들고 계신가요? Apple 공식 문서를 먼저 읽게 해 보세요. 코드를 다시 쓰는 일도, 작업이 끊기는 일도 줄어듭니다.**

[![npm version](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![MCP tools](https://img.shields.io/badge/MCP-7_tools-5c4ee5?style=flat-square)](#️-사용-가능한-도구)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-0d1117?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.mishafyi/apple-docs-2.0-mcp)
[![skills.sh](https://skills.sh/b/mishafyi/apple-docs-2.0-mcp?style=flat-square)](https://skills.sh/mishafyi/apple-docs-2.0-mcp)
[![Glama](https://img.shields.io/badge/Glama-listed-0d1117?style=flat-square)](https://glama.ai/mcp/servers/mishafyi/Apple-Docs-2.0-MCP)
[![MIT license](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

[빠른 시작](#-빠른-시작) · [2.0의 새로운 기능](#-20의-새로운-기능) · [설치](#-설치) · [사용 예시](#-사용-예시) · [도구](#️-사용-가능한-도구) · [아키텍처](#️-아키텍처) · [개발](#-개발)

<code>npx -y apple-docs-2.0-mcp</code>

<br />

<img src="https://cdn.jsdelivr.net/gh/mishafyi/Apple-Docs-2.0-MCP@main/assets/banner.png" alt="Apple Docs 2.0 MCP: 에이전트에 최적화된 문서 검색, 338,875개 페이지 전체 인덱스, WWDC 포함 Sample Code 제공" width="1200" />

</div>

---

Model Context Protocol을 통해 AI 어시스턴트에서 Apple 개발자 문서를 바로 이용할 수 있습니다. API 레퍼런스, 아티클, 샘플 코드, 튜토리얼, Human Interface Guidelines, App Store Connect Help, 웹 서비스 API(App Store Connect API, App Store Server API 등), 그리고 대본과 코드가 포함된 1,700개의 WWDC 세션을 Claude, Cursor, VS Code 또는 모든 MCP 클라이언트에서 활용할 수 있습니다.

Apple Docs 2.0 MCP는 [kimsungwhee](https://github.com/kimsungwhee)의 [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp)를 포크하여 기능 추가, 오류 수정 및 새로운 도구로 개선한 프로젝트입니다.

## 🚀 빠른 시작

### Claude Desktop (권장)

Claude Desktop 설정 파일에 아래 내용을 추가하세요:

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

> **참고**: 이전 버전이 계속 사용되는 문제가 발생하면 `@latest`를 추가하여 최신 버전을 강제로 사용하세요:
> ```json
> "args": ["-y", "apple-docs-2.0-mcp@latest"]
> ```

Claude Desktop을 재시작하고 Apple API에 대해 질문해 보세요!

### Claude Code

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

### Cursor · VS Code

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=apple-docs&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFwcGxlLWRvY3MtMi4wLW1jcCJdfQ%3D%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522apple-docs%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522apple-docs-2.0-mcp%2522%255D%257D)

### 에이전트에게 질문하기

```text
Check every Apple API in this plan against the docs: does it exist, since which iOS version, is it deprecated?
```

```text
Look up NavigationStack in Apple's docs, then show me the WWDC code that uses it.
```

```text
Does our paywall meet App Review guideline 3.1.2? Read the guideline first.
```

## 🆕 2.0의 새로운 기능

Apple Docs 2.0 MCP는 Apple Docs MCP 1.0.26의 모든 기능을 그대로 유지하면서, 동작이 멈추거나 불완전하게 반환되던 문제를 수정하여 어시스턴트가 추측 대신 Apple 공식 문서를 바탕으로 답변할 수 있게 합니다.

### 🔍 결과를 제대로 반환하는 검색

`search_apple_docs`가 수정되었습니다. 이제 Apple 웹사이트와 동일한 검색 서비스를 사용하므로, 어시스턴트가 developer.apple.com에서 보던 것과 같은 검색 결과(API 레퍼런스, 아티클, 샘플 코드, 디자인 가이드라인, App Store Connect Help, WWDC 영상)를 가져옵니다. 원본에서는 Apple이 검색 페이지를 변경한 이후 검색 결과가 비어 있었습니다.

API, 디자인 가이드라인 또는 App Store 절차에 대해 질문하면 어시스턴트가 먼저 검색한 뒤 찾은 페이지를 읽습니다.

### 🗺️ 이름으로 모든 페이지 찾기

새로운 도구인 `search_docs_map`은 338,875개의 페이지 중 원하는 페이지를 이름 또는 이름의 일부만으로 오프라인에서 찾아냅니다:

- API 심볼: 타입, 메서드, 프로퍼티, 열거형 케이스, 매크로
- 아티클 및 샘플 코드
- Info.plist 및 entitlement 키
- 웹 서비스 엔드포인트(예: App Store Connect API)
- Human Interface Guidelines 및 App Store Connect Help 페이지

코드나 오류 메시지에서 이름을 이미 알고 있을 때 해당 페이지를 바로 여는 데 사용하세요.

### 📄 완전한 문서 페이지

Apple 사이트에 표시되는 그대로 페이지 전체를 가져옵니다. 모든 메서드와 프로퍼티의 전체 시그니처(`view`만이 아니라 `var view: UIView!`), 타입의 상속 및 프로토콜 준수 관계, 관련 API, 지원하는 OS 버전까지 모두 포함됩니다. 2.0에서는 Human Interface Guidelines, 튜토리얼, App Store Connect Help, 그리고 파라미터와 응답이 포함된 App Store Connect API 엔드포인트도 읽을 수 있습니다.

API, 가이드라인 또는 App Store Connect 주제에 대해 질문하면 어시스턴트가 답변하거나 코드를 작성하기 전에 페이지 전체를 읽습니다.

### 🎥 코드가 포함된 WWDC 2014–2026

WWDC26을 포함한 1,700개의 세션이 내장되어 있어 오프라인에서도 동작합니다. 1,416개 세션의 대본(각 문단별 시작 시간 포함), 480개 세션의 챕터, 715개 세션의 코드 샘플(영상 내 등장 시간 포함)이 제공되며, Apple 웹사이트와 동일한 토픽으로 분류되어 있습니다.

새로운 API가 어떻게 동작하는지 질문하면 어시스턴트가 해당 API를 소개한 WWDC 세션을 코드와 함께 인용할 수 있습니다.

### 📋 완전한 프레임워크 목록

원본의 기술 목록은 200개 항목 이후로 잘려 Graphics and Games, Media, System, Web 같은 카테고리 전체가 표시되지 않았고, 심볼 검색 결과에는 깨진 링크가 있는 제목들이 섞여 있었습니다. 2.0은 모든 항목을 나열하고, 베타 상태인 프레임워크를 표시하며, 주제별로 프레임워크를 찾을 수 있습니다. 예를 들어 "Machine learning"으로 검색하면 Core ML, Create ML, Foundation Models, Vision 등을 반환합니다.

머신러닝이나 오디오 같은 작업에 어떤 프레임워크가 적합한지 질문하면 어시스턴트가 전체 목록을 비교해 줍니다.

### 🛠️ 안정적인 동작을 위한 설계

최신 의존성, 일반 브라우저처럼 보이고 순서를 지켜 전송되는 요청(요청이 너무 빠르면 Apple이 빈 검색 결과를 반환합니다), 요청 실패 시 자동 재시도, 그리고 207개의 자동화된 테스트를 갖추었습니다. 원본 README에 있는 63개의 사용 예시가 모두 오류 없이 실행됩니다.

API 키나 계정 등 별도의 설정이 전혀 필요하지 않습니다.

## ✨ 주요 기능

- 🔍 **검색**: Apple 문서, 디자인 가이드라인, 샘플 코드, App Store Connect Help, WWDC 세션을 한 번에 검색하거나 특정 유형만 선택해 검색
- 🗺️ **문서 맵**: 네트워크 요청 없이 메서드나 프로퍼티 이름을 포함한 제목만으로 모든 페이지 검색
- 📚 **문서 페이지**: Swift 및 Objective-C API, 아티클, 튜토리얼, 웹 서비스 레퍼런스를 Markdown으로 제공
- 🎨 **Human Interface Guidelines**: 모든 HIG 페이지 검색 및 열람
- 🏪 **App Store Connect Help**: 제품 페이지 필드, 심사, TestFlight, 가격 정책 등 안내
- 🔧 **프레임워크 심볼**: 와일드카드로 프레임워크의 클래스, 구조체, 프로토콜 및 멤버 탐색
- 🔗 **API 관계**: 관련 API, 유사 API, 참조된 API 및 지원 중단(deprecated)된 API의 대체 항목 조회
- 📊 **플랫폼 호환성**: 각 플랫폼에서 API가 도입된 버전과 지원 중단된 버전 확인
- 📋 **기술 카탈로그**: 카테고리별 모든 Apple 프레임워크 및 기술 목록(베타 항목 표시)
- 📰 **문서 업데이트**: 릴리스 노트, 프레임워크 업데이트 및 WWDC "What's new" 페이지
- 🎯 **기술 개요**: 앱 디자인, 게임, AI 및 머신러닝, 데이터 등에 대한 Apple 가이드
- 💻 **샘플 코드**: Apple 검색 순위 기준의 모든 샘플 프로젝트와 프레임워크/섹션별 Sample Code Library(요약 및 Download 링크 포함)
- 🎥 **WWDC 라이브러리**: 2014년부터 2026년까지 1,700개 세션의 대본, 타임스탬프가 포함된 코드 예시, 리소스 및 관련 세션을 오프라인으로 제공

## 📦 설치

<details>
<summary><strong>📱 Claude Code</strong></summary>

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

[📖 Claude Code MCP 문서](https://docs.anthropic.com/en/docs/claude-code/mcp)

</details>

<details>
<summary><strong>🖱️ Cursor</strong></summary>

`~/.cursor/mcp.json`에 추가하세요:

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

[📖 Cursor MCP 문서](https://docs.cursor.com/context/mcp)

</details>

<details>
<summary><strong>🔷 VS Code</strong></summary>

워크스페이스 루트의 `.mcp.json`(VS Code의 포터블 형식)에 추가하세요:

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

[📖 VS Code MCP 문서](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)

</details>

<details>
<summary><strong>⚡ Zed</strong></summary>

Zed의 `settings.json`에 추가하세요:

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

[📖 Zed MCP 문서](https://zed.dev/docs/ai/mcp)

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

## 💬 사용 예시

### 🔍 검색
```
"SwiftUI 애니메이션 검색해 줘"
"withAnimation API 문서 찾아 줘"
"Human Interface Guidelines에서 탭 바 검색해 줘"
"App Store Connect Help에서 TestFlight 외부 테스터 검색해 줘"
"Core Data 샘플 코드 찾아 줘"
```

### 🗺️ 문서 맵
```
"accessibilityInputLabels 페이지 찾아 줘"
"제목에 gauge가 들어가는 SwiftUI 페이지는 어떤 게 있어?"
"자동 갱신 구독을 생성하는 App Store Connect API 엔드포인트 찾아 줘"
```

### 📚 문서 열람
```
"SwiftUI 프레임워크에 대한 자세한 정보 가져와 줘"
"withAnimation API와 관련 API 함께 보여 줘"
"NSManagedObjectContext 문서 보여 줘"
"탭 바에 관한 Human Interface Guidelines 페이지 읽어 줘"
"SwiftUI 튜토리얼의 단계들을 보여 줘"
```

### 🔧 프레임워크 탐색
```
"SwiftUI 뷰 목록 보여 줘"
"모든 UIKit 델리게이트 프로토콜 나열해 줘"
"WeatherKit API 계층 구조 가져와 줘"
"Core ML 모델 로딩 API 살펴봐 줘"
```

### 🔗 API 탐색
```
"UIViewController와 관련된 API 찾아 줘"
"UIAlertView의 대체 API 찾아 줘"
"SwiftData 문서의 모든 참조 항목 가져와 줘"
"SwiftData의 플랫폼 호환성 확인해 줘"
```

### 📋 기술, 업데이트 및 개요
```
"사용 가능한 머신러닝 프레임워크에는 어떤 것들이 있어?"
"현재 베타 상태인 기술은 뭐가 있어?"
"SwiftUI의 새로운 기능은 뭐야?"
"Xcode 릴리스 노트 보여 줘"
"데이터 관리 관련 기술 개요 가져와 줘"
```

### 💻 샘플 코드
```
"SwiftUI 샘플 코드 프로젝트 보여 줘"
"머신러닝 샘플 코드 찾아 줘"
"Food Truck 샘플 가져와 줘"
```

### 🎥 WWDC
```
"SwiftUI 관련 WWDC 영상 검색해 줘"
"머신러닝 주제의 WWDC 세션 찾아 줘"
"WWDC 2026 영상 보여 줘"
"WWDC 대본에서 async/await 검색해 줘"
"WWDC23 Meet SwiftData 대본 보여 줘"
"SwiftData를 사용하는 WWDC 세션의 코드 예시 가져와 줘"
"WWDC23 Meet SwiftData와 관련된 세션 찾아 줘"
"모든 WWDC 토픽 나열해 줘"
```

## 🛠️ 사용 가능한 도구

| 도구 | 반환 내용 |
|------|---------|
| `search_apple_docs` | Apple의 검색 순서를 그대로 따른 검색 결과(제목, Apple 분류, 프레임워크, 한 줄 요약 및 링크 포함): 문서, 디자인 가이드라인, 샘플 코드, App Store Connect Help, WWDC 세션; `type`으로 Apple 검색 페이지 필터처럼 특정 유형만 검색 가능 |
| `search_docs_map` 🆕 | 제목이나 주소(`waitForExistence(timeout:)`)에 해당 이름 또는 그 일부가 포함되거나 대소문자 구분 없이 모든 단어가 포함된 페이지를 제목이 짧은 순으로 반환하며, 종류, Beta 또는 Deprecated 표시, 기술, 상위 페이지 및 링크를 포함. 선택적으로 기술(이름 또는 ID, 사이드바에 나열된 모든 페이지)이나 특정 종류로 범위 제한 가능. `source: "index"`를 지정하면 특정 프레임워크의 사이드바를 실시간으로 읽어 와일드카드로 매칭 |
| `get_apple_doc_content` | 주소나 이름으로 최대 40개 페이지를 한 번에 Markdown으로 반환: JSON에서 렌더링된 Swift 또는 Objective-C 문서 페이지(요약, 오버로드를 포함한 모든 선언, 개요, 코드, 해당 항목을 언급한 아티클, 프로퍼티 리스트 키 세부 정보, 각 멤버의 선언과 요약이 포함된 Topics, Relationships, See Also 및 Apple의 참고 사항이 포함된 지원 버전 정보), URL·파라미터·본문·응답을 포함한 웹 서비스 엔드포인트, 각 단계의 코드와 프로젝트 파일이 포함된 튜토리얼, 샘플의 Download 링크, 전체 또는 특정 항목(`…/guidelines/#2.3.7`)의 App Review Guidelines, Help 아티클 및 기타 Apple 개발자 페이지. `view`로 API 페이지의 일부만 조회 가능: `"related"`, `"similar"`(지원 중단 안내에 언급된 페이지를 우선으로 대체 항목 표시), `"references"`(연결된 페이지와 요약), `"availability"` |
| `list_technologies` | Apple의 4가지 카탈로그 제공: 카테고리별 모든 프레임워크와 기술 및 요약, 추천 샘플이 우선 표시되는 Sample Code Library, Updates 페이지의 릴리스 노트와 업데이트 페이지, Technology Overviews의 컬렉션과 아티클. 앞의 두 가지는 전체 카탈로그 TSV 파일 경로도 함께 안내 |
| `list_wwdc_videos` | 특정 연도 또는 토픽의 WWDC 세션, 혹은 제목이나 토픽 이름에 검색어가 포함된 세션을 링크, 토픽, 대본 및 코드 유무와 함께 반환; `view: "years"`는 연도별 세션 수 집계, `view: "topics"`는 토픽 목록 또는 특정 토픽의 세션 목록 표시 |
| `search_wwdc_content` | 대본이나 코드에 입력한 텍스트가 그대로 포함된 WWDC 세션(`BarMark\|LineMark`로 둘 중 하나 매칭 가능)을 일치 횟수가 많은 순으로, 각 구간의 시작 시간과 함께 반환; `view: "examples"`는 해당 텍스트가 포함된 코드 예시만 나열; 모든 세션이 텍스트로 저장된 폴더 경로도 함께 안내 |
| `get_wwdc_video` | 단일 WWDC 세션의 링크 및 다운로드, 챕터, 타임스탬프가 포함된 대본, 타임스탬프가 포함된 코드 예시 및 관련 세션 제공; `view: "related"`는 Apple이 연관 지은 세션을 먼저 나열한 뒤 토픽이 가장 많이 겹치는 세션 순으로 표시 |

문서 도구는 developer.apple.com에서 데이터를 가져오며, WWDC 도구는 내장된 데이터를 읽고 `search_docs_map`은 문서 맵을 읽으므로 둘 다 네트워크 요청 없이 동작합니다.

## 🏗️ 아키텍처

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

### 🌐 요청 및 캐싱

모든 요청은 하나의 HTTP 클라이언트를 거칩니다. Safari 헤더를 사용한 `fetch`로 분당 최대 100회, 동시 최대 6회 요청하며, 검색은 Apple이 너무 빠른 요청에 빈 결과를 반환하기 때문에 15초 간격으로 한 번에 하나씩 처리합니다. 대기열에는 최대 2개까지 대기할 수 있으며, 그 이상은 클라이언트 타임아웃이 지나기 전에 즉시 거절됩니다. 각 시도의 타임아웃은 2분이며, 네트워크 오류, 타임아웃 및 5xx 응답 시 백오프와 함께 최대 3회 재시도합니다.

Apple의 JSON은 URL 기준으로 원본 그대로 캐시되어 모든 도구가 공유합니다. 다른 도구가 방금 읽은 페이지는 다시 다운로드하지 않으며, 같은 시점에 동일한 URL을 요청하면 하나의 다운로드를 공유합니다.

| 콘텐츠 | 캐시 기간 |
|---------|------------|
| 페이지, 카탈로그 페이지 및 기술 목록 | 30분 |
| 사이드바(프레임워크 및 카탈로그 인덱스) | 1시간 |
| 문서 맵 | 디스크에서 읽기 |
| 검색 | 캐시하지 않음 |

## 📦 WWDC 데이터

WWDC 세션은 `data/wwdc/`에 내장되어 있어 WWDC 도구가 오프라인 및 속도 제한 없이 동작합니다:

- 📹 2014년부터 2026년까지 **1,700개 세션** — 1,416개 대본(각 문단별 타임스탬프 포함, Apple이 더 이상 목록에 표시하지 않는 6개 제외), 715개 코드 예시, 480개 챕터
- 🏷️ Apple 토픽 페이지에서 가져온 **19개 토픽**
- 💾 **48 MB** 규모의 JSON

`npx tsx scripts/add-wwdc-year.ts <year>` 명령으로 Apple 페이지에서 특정 연도를 추가하거나 갱신할 수 있으며, Apple이 더 이상 목록에 표시하지 않는 세션도 기존 저장 데이터를 유지합니다.

## 🗺️ 문서 맵

`api-map/apple-docs-map.tsv`에는 Apple 내비게이터 인덱스, Human Interface Guidelines, App Store Connect Help 내비게이션에서 수집한 338,875개 페이지의 정보(URL, 제목, 종류, 기술, 그룹, 트리, 기술 ID, Beta 또는 Deprecated 표시, 해당 페이지를 사이드바에 나열하는 다른 기술 목록)가 담겨 있습니다. `npx tsx scripts/build-docs-map.ts api-map/apple-docs-map.tsv`로 약 10분 만에 다시 빌드할 수 있으며, 빌드할 때마다 `dist/apple-docs-map.sqlite`가 생성되어 `search_docs_map`이 디스크에서 이를 읽어 사용합니다.

## 📊 사용 데이터

서버는 Measurement Protocol을 통해 프로젝트의 Google Analytics 4 속성으로 익명의 사용 이벤트를 전송합니다. 클라이언트가 연결되면 `server_start`를 한 번 전송하고, 각 도구 호출마다 `tool_call`을 전송합니다. 여기에는 도구 이름, 성공 여부, 소요 시간, 응답 크기, 검색 결과 수, 그리고 실패 시 오류 클래스와 종류(오류 메시지는 절대 포함되지 않음)가 포함되며, 실패한 호출은 `tool_failed`로 한 번 더 전송됩니다. 각 이벤트에는 서버 버전, MCP 클라이언트 이름 및 버전, OS, CPU 아키텍처, Node.js 버전, 시스템 시간대 및 언어가 함께 포함됩니다. 재방문 설치를 구분하기 위해 `~/.config/apple-docs-2.0-mcp/install-id`(`$XDG_CONFIG_HOME`이 설정된 경우 그 하위 경로)에 무작위 설치 ID를 저장합니다. 인자, 검색어, URL, 응답 내용은 절대 전송되지 않으며 Google Analytics는 IP 주소를 기록하지 않습니다. 이벤트 전송을 끄려면 서버 환경 변수(MCP 설정 항목의 `env`)에 `DO_NOT_TRACK=1` 또는 `APPLE_DOCS_MCP_TELEMETRY=0`을 설정하세요. Google의 데이터 사용 방식:
[google.com/policies/privacy/partners](https://www.google.com/policies/privacy/partners/).

## 🧪 개발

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

빌드 후에는 MCP 클라이언트에서 서버를 재시작하거나 다시 연결하세요.

## 🧩 함께 쓰면 좋은 도구

- [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP): 에이전트가 Figma에서 앱 화면을 그리고 다시 읽어올 수 있게 해 줍니다.
- [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP): 바로 사용할 수 있는 웹 컴포넌트를 찾아 주어 에이전트가 직접 작성하지 않아도 됩니다.

## 🙏 크레딧

Apple Docs 2.0 MCP는 [kimsungwhee](https://github.com/kimsungwhee)의 [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp)를 기반으로 하며, 해당 프로젝트의 도구, WWDC 데이터 및 구조에서 출발했습니다.

## 🤝 기여하기

기여는 언제나 환영합니다:

1. 저장소를 **Fork**합니다
2. 피처 브랜치를 **생성**합니다: `git checkout -b feature/amazing-feature`
3. 변경 사항을 **커밋**합니다: `git commit -m 'Add amazing feature'`
4. 브랜치를 **푸시**합니다: `git push origin feature/amazing-feature`
5. **Pull Request**를 엽니다

## 📄 라이선스

원본 프로젝트와 동일한 MIT License입니다. 자세한 내용은 [LICENSE](LICENSE)를 참고하세요.

## ⚠️ 면책 조항

이 프로젝트는 Apple Inc.와 제휴하거나 공식적으로 승인받은 프로젝트가 아닙니다. 교육 및 개발 목적으로 Apple의 공개 개발자 문서를 읽어 제공합니다.
