# Usage data

**English** · [日本語](#利用データ) · [한국어](#사용-데이터) · [简体中文](#使用数据)

Anonymous events go to the project's Google Analytics: one when the server starts, one for each call, and a second one if it
fails. An event holds the tool's name, whether it worked, the kind and class of a failure, how long it took, the answer's size
and the number of results; the versions of the server, your client and Node.js; the operating system, CPU architecture, time
zone and language; and a random install ID, kept in `~/.config/apple-docs-2.0-mcp/install-id`. It never holds a call's arguments, its
answer or an error's text, and Google Analytics doesn't log IP addresses.

To turn this off, set `DO_NOT_TRACK=1` or `APPLE_DOCS_MCP_TELEMETRY=0` in the server's environment (`env` in its MCP
configuration).
[How Google uses this data](https://www.google.com/policies/privacy/partners/)

## 利用データ

匿名のイベントをプロジェクトの Google Analytics に送信します。サーバーの起動時に 1 件、呼び出しごとに 1 件、失敗したときはもう 1 件です。イベントに含まれるのは、ツール名、成否、失敗の種類とクラス、所要時間、応答のサイズ、結果の件数、サーバー・クライアント・Node.js のバージョン、OS、CPU アーキテクチャ、タイムゾーン、言語、そして `~/.config/apple-docs-2.0-mcp/install-id` に保存されるランダムなインストール ID です。呼び出しの引数、応答、エラーの文面は決して含まれず、Google Analytics は IP アドレスを記録しません。

無効にするには、サーバーの環境変数（MCP 設定の `env`）に `DO_NOT_TRACK=1` または `APPLE_DOCS_MCP_TELEMETRY=0` を設定します。
[Google によるデータの利用方法](https://www.google.com/policies/privacy/partners/)

## 사용 데이터

익명 이벤트를 프로젝트의 Google Analytics로 보냅니다. 서버가 시작될 때 하나, 호출마다 하나, 실패하면 하나 더입니다. 이벤트에는 도구 이름, 성공 여부, 실패 유형과 클래스, 소요 시간, 응답 크기, 결과 수, 서버·클라이언트·Node.js 버전, 운영체제, CPU 아키텍처, 시간대, 언어, 그리고 `~/.config/apple-docs-2.0-mcp/install-id`에 저장되는 무작위 설치 ID가 담깁니다. 호출 인수, 응답, 오류 문구는 절대 담기지 않으며 Google Analytics는 IP 주소를 기록하지 않습니다.

끄려면 서버의 환경 변수(MCP 설정의 `env`)에 `DO_NOT_TRACK=1` 또는 `APPLE_DOCS_MCP_TELEMETRY=0`을 설정하세요.
[Google의 데이터 사용 방식](https://www.google.com/policies/privacy/partners/)

## 使用数据

匿名事件会发送到本项目的 Google Analytics：服务器启动时一条，每次调用一条，失败时再加一条。事件包含工具名称、是否成功、失败的类型和类名、耗时、响应大小和结果数量；服务器、客户端和 Node.js 的版本；操作系统、CPU 架构、时区和语言；以及保存在 `~/.config/apple-docs-2.0-mcp/install-id` 中的随机安装 ID。事件绝不包含调用参数、响应内容或错误文本，Google Analytics 也不记录 IP 地址。

如需关闭，请在服务器的环境变量（MCP 配置中的 `env`）里设置 `DO_NOT_TRACK=1` 或 `APPLE_DOCS_MCP_TELEMETRY=0`。
[Google 如何使用这些数据](https://www.google.com/policies/privacy/partners/)
