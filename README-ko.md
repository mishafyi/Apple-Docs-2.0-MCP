<div align="center">

[English](README.md) · [日本語](README-ja.md) · **한국어** · [简体中文](README-zh-CN.md)

# Apple Docs 2.0 MCP

### 에이전트가 Swift를 쓰기 전에 Apple 문서를 읽고, 작성한 코드에 오래된 API가 없는지 확인합니다.

[![npm](https://img.shields.io/npm/v/apple-docs-2.0-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/apple-docs-2.0-mcp)
[![Node.js](https://img.shields.io/node/v/apple-docs-2.0-mcp?style=flat-square&logo=nodedotjs&logoColor=white&label=Node.js&color=339933)](https://nodejs.org/en/download)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

<img src="https://raw.githubusercontent.com/mishafyi/Apple-Docs-2.0-MCP/main/assets/banner.png" alt="작성한 Swift가 오래됐는지 묻자 오래된 API 다섯 개와 없는 아이콘 하나를 Apple이 권하는 대체 API와 함께 찾아내는 모습" width="1200" />

</div>

모두 Apple이 직접 낸 자료입니다. API 레퍼런스, 샘플 코드, Human Interface Guidelines, App Review 가이드라인, App Store Connect 도움말, WWDC 세션 1,700개. API 키나 계정이 필요 없습니다.

## 빠른 시작

```bash
npx add-mcp apple-docs-2.0-mcp --name apple-docs -g
```

Claude Code, Codex, Cursor를 비롯한 [코딩 에이전트 28종](https://github.com/neon-solutions/add-mcp#supported-agents)을 지원하며, 어디에 설정할지 물어봅니다. 그다음 에이전트에게 부탁하세요.

```text
이 계획의 Apple API를 확인해 줘. 존재하는지, 어느 iOS부터인지, 지원 중단됐는지
Apple 문서에서 NavigationStack을 찾고, 그것을 쓰는 WWDC 코드를 보여 줘
변경한 Swift 파일에 오래된 게 있어? check_swift가 찾은 것을 고쳐 줘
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

<details>
<summary><b>도구 8개</b></summary>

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

검색과 페이지는 developer.apple.com에서 실시간으로 가져오며 페이지는 30분간 보관합니다. 2026년 12월 28일에 만든 문서 지도와 WWDC 세션은 패키지에 들어 있습니다. 검색은 한 번에 하나씩, 각각 약 5초씩 실행됩니다. 여섯 개까지 기다릴 수 있고 그 이상은 안내와 함께 거절됩니다.

</details>

<details>
<summary><b>직접 설정</b></summary>

[![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=apple-docs&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFwcGxlLWRvY3MtMi4wLW1jcCJdfQ%3D%3D)
[![Install in VS Code](https://img.shields.io/badge/VS_Code-VS_Code?style=flat-square&label=Install%20Server&color=0098FF)](https://insiders.vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522apple-docs%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522apple-docs-2.0-mcp%2522%255D%257D)

Claude Code에서는 `claude mcp add apple-docs -- npx -y apple-docs-2.0-mcp`를 실행하세요. 설정 파일을 쓰는 클라이언트에는 다음을 추가하세요.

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

`npx skills add mishafyi/Apple-Docs-2.0-MCP`로 도구 활용법을 담은 스킬을 추가할 수 있습니다.

</details>

<details>
<summary><b>개발</b></summary>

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

</details>

## 사용 데이터

익명 이벤트를 프로젝트의 Google Analytics로 보냅니다. 어떤 도구가 실행됐는지, 결과가 어땠는지, 어떤 버전과 시스템에서 실행됐는지가 담깁니다. 요청한 내용이나 응답은 절대 담기지 않습니다. 서버의 환경 변수에 `DO_NOT_TRACK=1`을 설정하면 꺼집니다. [이벤트에 담기는 모든 항목](USAGE-DATA.md#사용-데이터)

## 크레딧과 라이선스

Apple Docs 2.0 MCP는 [kimsungwhee](https://github.com/kimsungwhee)의 [Apple Docs MCP](https://github.com/kimsungwhee/apple-docs-mcp)를 포크한 프로젝트로, 그 도구와 WWDC 데이터, 구조에서 출발했습니다. 문서 지도, 이름으로 페이지 열기, 디자인·심사 가이드라인, 도움말, WWDC26, 그리고 Apple의 현재 사이트에서 작동하는 검색을 더했습니다.

[MIT](LICENSE). Apple Inc.와 관련이 없으며 Apple의 공개 페이지를 읽습니다.

**함께 쓰기 좋은 MCP**: 에이전트가 앱 화면을 Figma에 그리는 [OpenFigma MCP](https://github.com/mishafyi/OpenFigma-MCP), Swift 패키지와 웹 컴포넌트를 찾는 [OpenDesign MCP](https://github.com/mishafyi/OpenDesign-MCP).
