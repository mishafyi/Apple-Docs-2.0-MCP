<div align="center">

[English](README.md) · [日本語](README-ja.md) · **한국어** · [简体中文](README-zh-CN.md)

# Apple Docs 2.0 MCP

### Apple 개발자 문서, 디자인 가이드라인, WWDC 세션을 하나의 MCP로.

[![npm](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-listed-0d1117?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.mishafyi/apple-docs-2.0-mcp)
[![Glama](https://img.shields.io/badge/Glama-listed-0d1117?style=flat-square)](https://glama.ai/mcp/servers/mishafyi/Apple-Docs-2.0-MCP)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

<img src="https://cdn.jsdelivr.net/gh/mishafyi/Apple-Docs-2.0-MCP@main/assets/banner.png" alt="Apple Docs 2.0 MCP: 에이전트에 맞춘 문서 검색, 338,875개 페이지의 전체 색인, 샘플 코드와 WWDC 포함" width="1200" />

<br />

</div>

에이전트가 Swift를 쓰기 전에 Apple의 문서를 먼저 읽습니다. API 레퍼런스, 샘플 코드, Human Interface Guidelines, App Review 가이드라인, App Store Connect 도움말, Apple 웹 서비스 API, 그리고 자막과 코드가 있는 WWDC 세션 1,700개를 지원합니다. API 키나 계정이 필요 없습니다.

## 빠른 시작

Claude Code의 경우([다른 클라이언트](#다른-클라이언트)):

```bash
claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp
```

그다음 에이전트에게 부탁하세요.

```text
이 계획의 Apple API를 확인해 줘. 존재하는지, 어느 iOS부터인지, 지원 중단됐는지
Apple 문서에서 NavigationStack을 찾고, 그것을 쓰는 WWDC 코드를 보여 줘
우리 페이월이 App Review 가이드라인 3.1.2를 충족해? 먼저 가이드라인을 읽어 줘
```

## 에이전트가 할 수 있는 일

- **어떤 페이지든 읽기**: 주소로도 이름만으로도, 한 번에 최대 40개. 선언, 모든 멤버, 코드, 지원 버전까지
- **계획이나 변경 사항 확인**: 어떤 API가 존재하고, 어느 OS부터 쓸 수 있으며, 무엇이 지원 중단되고 무엇으로 대체되는지
- **Xcode가 알려 주지 않는 문제 찾기**: 작성한 Swift 속의 오래된 API와 Apple이 권하는 대체 API, 표시되지 않는 아이콘 이름
- **developer.apple.com과 같은 검색**: 전체 또는 문서, 디자인 가이드라인, 샘플, 도움말, 비디오만
- **338,875개 페이지를 이름으로 찾기**(오프라인): API, 문서, 샘플, Info.plist 키, 웹 서비스 엔드포인트
- **SF Symbols를 뜻으로 찾기**(오프라인): 8,721개, 쓸 수 있는 iOS 버전과 예전 이름, Apple의 사용 제한까지
- **WWDC 2014–2026 인용**(오프라인): 1,416개 세션의 자막과 715개 세션의 코드, 모두 영상 속 시각 표시
- **Apple 카탈로그 둘러보기**: 프레임워크, 샘플 프로젝트, 릴리스 노트, 기술 개요

**함께 쓰기 좋은 MCP**: 에이전트가 앱 화면을 Figma에 그리는 [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP), Swift 패키지와 웹 컴포넌트를 찾는 [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP).

## 다른 클라이언트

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

설정 파일을 쓰는 클라이언트에는 다음을 추가하세요.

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

| 클라이언트 | 파일 |
|---|---|
| Claude Desktop | macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`<br>Windows: `%APPDATA%\Claude\claude_desktop_config.json` |
| Cursor | `~/.cursor/mcp.json` |
| VS Code | 작업 공간의 `.mcp.json` |
| Zed | `settings.json`(`mcpServers` 대신 `context_servers`) |

`npx skills add mishafyi/Apple-Docs-2.0-MCP`로 도구 활용법을 담은 스킬을 추가할 수 있습니다.

## 도구

| 도구 | 하는 일 |
|---|---|
| `search_apple_docs` | developer.apple.com 검색. `type`으로 `documentation`, `design`, `sample`, `help`, `video` 중 하나만 |
| `get_apple_doc_content` | 주소나 이름으로 페이지 읽기. `view`로 일부만: `related`, `similar`, `references`, `availability` |
| `search_docs_map` | 이름이나 그 일부로 페이지 찾기(오프라인). `source: "index"`는 한 프레임워크의 사이드바를 실시간 검색, `"symbols"`는 SF Symbols 검색 |
| `check_swift` | Swift 파일이나 폴더에서 지원 중단된 API와, 없거나 너무 새로운 SF Symbols 찾기 |
| `list_technologies` | 카탈로그 나열: `technologies`, `samples`, `updates`, `overviews` |
| `list_wwdc_videos` | WWDC 세션을 연도, 주제, 제목으로 나열 |
| `search_wwdc_content` | 자막과 코드 검색. `BarMark\|LineMark`는 둘 중 하나가 있는 것 |
| `get_wwdc_video` | 세션 하나의 챕터, 자막, 코드, 다운로드, 관련 세션 |

## 작동 방식

검색과 페이지는 developer.apple.com에서 실시간으로 가져오며 페이지는 30분간 보관합니다. 2026년 12월 28일에 만든 문서 지도와 WWDC 세션은 패키지에 들어 있습니다. Apple은 연달아 보낸 검색에 빈 결과를 주므로 검색은 15초 간격으로 실행됩니다. 두 개까지 기다릴 수 있고 그 이상은 안내와 함께 거절됩니다.

## 사용 데이터

익명 이벤트를 프로젝트의 Google Analytics로 보냅니다. 서버가 시작될 때 하나, 호출마다 하나, 실패하면 하나 더입니다. 이벤트에는 도구 이름, 성공 여부, 실패 유형과 클래스, 소요 시간, 응답 크기, 결과 수, 서버·클라이언트·Node.js 버전, 운영체제, CPU 아키텍처, 시간대, 언어, 그리고 `~/.config/apple-docs-2.0-mcp/install-id`에 저장되는 무작위 설치 ID가 담깁니다. 호출 인수, 응답, 오류 문구는 절대 담기지 않으며 Google Analytics는 IP 주소를 기록하지 않습니다.

끄려면 서버의 환경 변수(MCP 설정의 `env`)에 `DO_NOT_TRACK=1` 또는 `APPLE_DOCS_MCP_TELEMETRY=0`을 설정하세요.
[Google의 데이터 사용 방식](https://www.google.com/policies/privacy/partners/)

## 개발

```bash
git clone https://github.com/mishafyi/Apple-Docs-2.0-MCP.git && cd Apple-Docs-2.0-MCP
npx pnpm@10 install
npx pnpm@10 run build    # tsc와 문서 지도 데이터베이스를 dist/로
npx tsc --noEmit && npx eslint src scripts && npx vitest run
claude mcp add apple-docs -- node "$PWD/dist/index.js"    # npm 패키지 대신 내 빌드 사용

npx tsx scripts/add-wwdc-year.ts <year>    # WWDC 연도 추가 또는 갱신
npx tsx scripts/build-docs-map.ts api-map/apple-docs-map.tsv    # 문서 지도 다시 만들기(약 10분)
```

이슈와 풀 리퀘스트를 환영합니다.

## 크레딧과 라이선스

Apple Docs 2.0 MCP는 [kimsungwhee](https://github.com/kimsungwhee)의 [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp)를 포크한 프로젝트로, 그 도구와 WWDC 데이터, 구조에서 출발했습니다. 문서 지도, 이름으로 페이지 열기, 디자인·심사 가이드라인, 도움말, WWDC26, 그리고 Apple의 현재 사이트에서 작동하는 검색을 더했습니다.

[MIT](LICENSE). Apple Inc.와 관련이 없으며 Apple의 공개 페이지를 읽습니다.
