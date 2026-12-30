# Apple docs recipe: what to run for each need

Run it before writing or fixing code that calls an Apple framework or Swift, and for Apple's design guidance: find your
need in the table, run its steps in order, and stop at the first page that answers. The steps come from the needs in
real sessions on iOS apps; their examples were run on 2026-11-24. `DocumentationSearch` is Xcode's own documentation
search, a tool of its MCP server (`xcrun mcpbridge`).

| If you need | Start with |
|---|---|
| [the page of an API you can name](#if-you-need-the-page-of-an-api-you-can-name) | `get_apple_doc_content` with the name |
| [to check a plan or a diff against the docs](#if-you-need-to-check-a-plan-or-a-diff) | `get_apple_doc_content` with the list, view "availability" |
| [Apple's way to do something you can describe](#if-you-need-apples-way-to-do-something-you-can-describe-but-not-name) | `search_apple_docs` with the UI framework's name |
| [to build a feature with a framework](#if-you-need-to-build-a-feature-with-a-framework) | `search_apple_docs`, no type |
| [to explain an error, a crash or a surprise](#if-something-misbehaves-an-error-a-crash-a-result-you-didnt-expect) | the page of the API involved |
| [a deprecation, an Info.plist key or a build setting](#if-you-need-to-handle-a-deprecation-an-infoplist-key-or-a-build-setting) | `get_apple_doc_content`, view "similar", or `search_docs_map` with the key |
| [design guidance](#if-you-need-design-guidance-hig) | `search_apple_docs`, type "design" |
| [accessibility](#if-you-need-accessibility) | `search_docs_map` |
| [to write or fix tests](#if-you-need-to-write-or-fix-tests) | `search_docs_map`; Xcode's workflows: `DocumentationSearch` |
| [localization](#if-you-need-localization) | `DocumentationSearch` with Xcode |
| [App Store Connect, CloudKit or distribution](#if-you-need-app-store-connect-cloudkit-or-distribution) | `search_docs_map` in App Store Connect API or App Store Connect Help |
| [what's new](#if-you-need-whats-new) | `search_docs_map` "<Framework> updates" |
| [code to copy](#if-you-need-code-to-copy) | `search_wwdc_content`, view "examples" |
| [to know whether Apple has it at all](#if-its-not-there) | the three checks |

## The tools

| Tool | Returns | Use it for | Limits |
|---|---|---|---|
| `search_docs_map` | Pages of the documentation, the HIG and App Store Connect Help with the name, a part of it or all its words in their title or address, shortest first: title, kind, Beta or Deprecated, technology, the page it sits under, link | Any name: a type, a method with or without its labels, a property, an Info.plist key, a release note | Built on the date each answer gives; matches names, not what an API does |
| `get_apple_doc_content` | A page as Markdown, by its address or name, or up to 40 in one call, rendered from its JSON in its Swift version; Topics with each member's declaration and summary, Relationships, See Also and availability; a web-service endpoint's URL, parameters, body and response codes, an object's properties, a type's possible values; a sample's Download; a tutorial's code files and project files; an App Store Connect Help article | Reading a page a search found | `view` gives one part of an API's page: "related", "similar", "references", "availability" |
| `search_apple_docs` | Ten results in Apple's order, up to 50 with `limit`; no `type` searches everything, WWDC sessions where Apple mixes them in; `type` "documentation", "design", "sample", "help" (App Store Connect Help) or "video" (WWDC sessions alone) | Descriptions, symptoms, articles, technotes, help pages | Answers vary between runs; searches go out one at a time, some 5 s each |
| Xcode `DocumentationSearch` | Up to 20 page sections, from a heading to a few thousand characters, matched by meaning | Xcode's workflows; a behavior, with `frameworks` | Without `frameworks`, other platforms' pages lead; needs Xcode open with a project (`XcodeOpenWorkspace`) |
| `search_docs_map`, source "index" | One framework's sidebar, live, matched with a wildcard | Confirming an API family (`*feedback*`); pages newer than the map | Names and links only |
| `get_apple_doc_content`, view "similar" | An API's alternatives, the replacements its deprecation names first | A deprecated API | Only what the page links |
| `list_technologies`, catalog "samples" | Apple's Sample Code Library: each sample's framework, sections and summary, featured first | Browsing a framework's or a section's samples ("WWDC26") | Only what the library lists; to find a sample by task, `search_apple_docs` type "sample" |
| `search_wwdc_content`, view "examples" | WWDC code that contains a name | Code to copy | Search by the type, not the framework; sessions that showed code only on screen have none |
| `search_wwdc_content` | Transcript or code matches, by session, each passage with its time | How Apple uses or tests something; pitfalls | Ranked by match count: pick by title |
| `list_wwdc_videos`, `get_wwdc_video` | Sessions by year and title word; one session's code, transcript and links | A year's sessions; one session | 2014 to 2026, offline |
| `list_technologies`, catalog "overviews" | Apple's technology overview guides | A broad area ("Liquid Glass") | A framework's name finds little or nothing |

Not `list_technologies`' updates catalog (its WWDC list stops at WWDC25, and its technology list is alphabetical,
without dates) or its technologies catalog (alphabetical too).

## If you need the page of an API you can name

1. `get_apple_doc_content` with the name as code writes it: `ImageRenderer`, `View.sheet(isPresented:onDismiss:content:)`,
   `waitForExistence(timeout:)`, or an article's title. A name several pages share is answered with their addresses: take
   the one on the type you use.
2. Only part of the name: `search_docs_map` (`inputlabels`), with `technology` when the word is common.
3. Newer than the map: `search_docs_map`, source "index", in the framework, or `search_apple_docs` with the name, type
   "documentation". A deprecated twin can come first, so check the availability on the page.

## If you need to check a plan or a diff

1. List every Apple API it names, as code writes them.
2. `get_apple_doc_content` with that list as `url` and view "availability": for each one its declaration, the versions
   that have it, and whether it's deprecated, in one answer. A name that doesn't exist says so in its place.
3. For a deprecated one, view "similar" on its page leads with Apple's replacement.

## Before you call Swift code done

1. `check_swift` with `paths`, the files you wrote or changed or a folder, and `ios`, the app's minimum version. It names the
   APIs Apple calls deprecated with what Apple says to use, most of which Xcode keeps quiet about (`foregroundColor`,
   `cornerRadius`, `NavigationView`), and the SF Symbols that show nothing.
2. It leaves out a name that could also be something current, such as a member of a value whose type the file doesn't show.
   So an empty answer isn't a proof: check a list of APIs as above when it matters.

## If you need an icon

1. `search_docs_map`, source "symbols", with what it shows or stands for, one or two words: "hiking", "sync", "settings". Each
   comes with its variants and the first iOS that has it: write no symbol's name from memory, as a wrong one compiles and shows
   nothing.
2. For an app that runs on earlier versions, take the name after "before that", or choose by `if #available`.
3. "only for Apple's FaceTime app": App Review refuses it for anything else. Take another.

## If you need Apple's way to do something you can describe but not name

1. `search_apple_docs`, type "documentation", with the UI framework's name first: "SwiftUI haptic feedback" →
   `sensoryFeedback(trigger:_:)` and `SensoryFeedback`, after an Apple Pencil article; "SwiftUI Text countdown timer to
   a date" → `Text.DateStyle.timer` first. Without "SwiftUI", Apple Pencil, Core Haptics and UIKit's feedback
   generators came first.
2. Or Xcode `DocumentationSearch` with the behavior and `frameworks: ["SwiftUI"]`: "haptic feedback when an answer is
   correct" → "Providing haptic feedback", `sensoryFeedback(_:trigger:)`; "SwiftUI circular progress ring" →
   `ProgressView`'s circular style and `Gauge`'s. Without `frameworks`, Apple Pencil, HIG, AppKit, Core Haptics and
   WatchKit sections led, SwiftUI's 15th of 19.
3. Confirm the family: `search_docs_map`, source "index", in the framework with a wildcard (`*feedback*` →
   `sensoryFeedback(_:trigger:)`; `*gauge*` → `gaugeStyle(_:)`), or `search_docs_map` with the word and `technology`
   (`gauge` in SwiftUI → `Gauge`).
4. Read the family's page with `get_apple_doc_content` and try its call before UIKit or code of your own.
5. Nothing in SwiftUI but a view in another framework (`*pdf*` in swiftui: nothing; the map: PDFKit's `PDFView`): that
   view in a `UIViewRepresentable` is the native way.
6. Still nothing: [If it's not there](#if-its-not-there).

## If you need to build a feature with a framework

1. `search_apple_docs`, no type, with the task and the framework: the framework, its main type, articles, samples
   and WWDC sessions ("App Intents IndexedEntity Spotlight" → `IndexedEntity`; "SwiftUI subscription paywall StoreKit"
   → `SubscriptionStoreView`; "SwiftData CloudKit sync requirements" → "Syncing model data across a person’s devices").
2. Read the framework's page: its Topics list the articles with their summaries.
3. Read the article and the main type: the rules are in their Important notes, the members under Topics.
4. Code: `search_wwdc_content`, view "examples", with the type's name as `query` (`LanguageModelSession`: 50 examples;
   `IndexedEntity`: 5). Nothing: the session showed its code only on screen, so search its words with
   `search_wwdc_content` (`TranslationSession` → "Meet the Translation API", which says you don't make an instance
   yourself: `.translationTask` provides one), then `get_wwdc_video` for the docs it links.
5. A whole project: `search_apple_docs` with type "sample" and the task, which ranks every sample on the site ("SwiftData
   widget": Backyard Birds first of 15), then `get_apple_doc_content` on the best one for its code and Download. To
   browse Apple's Sample Code Library: `list_technologies` with catalog "samples" and a `framework`, a section as
   `category` ("WWDC26"), or words that must all appear in a sample's title, section, framework or summary.
6. Step by step from nothing: a tutorial (`https://developer.apple.com/tutorials/swiftui`, `…/develop-in-swift`), each
   step with its code file, and the project files.

## If something misbehaves: an error, a crash, a result you didn't expect

1. Read the page of the API involved: its Discussion and Important notes state the rules (the `UIRequiresFullScreen`
   page gives its end at iPadOS 26 and what to adopt instead).
2. `search_apple_docs`, type "documentation", with the framework or API and the symptom: "SwiftUI clipped view hit
   testing taps outside frame" → `contentShape(_:eoFill:)` second, `ContentShapeKinds.interaction` fourth;
   "ActivityKit end live activity when app launches stale activity" → `Activity.end(_:dismissalPolicy:timestamp:)`
   first.
3. `search_wwdc_content` with the behavior: engineers explain the rules and pitfalls in the transcripts ("end the Live
   Activity" → "Update Live Activities with push notifications"; `performAccessibilityAudit` → "Perform accessibility
   audits for your app"). Pick by title: sessions are ranked by how often the words occur.
4. Known issues: `search_docs_map` "Xcode 27 Release Notes" (or the OS's), then its Known Issues.
5. Xcode `DocumentationSearch` with the symptom finds the area, not always the fix: for the clipped view's taps it gave
   `clipped(antialiased:)`, `clipShape` and masking, not `contentShape`.

## If you need to handle a deprecation, an Info.plist key or a build setting

1. A deprecated API: `get_apple_doc_content`, view "similar", on its page leads with Apple's named replacements (`NavigationView` →
   `NavigationStack`); the page's availability gives the version.
2. An Info.plist key: `search_docs_map` with the key (`UIRequiresFullScreen`, `ITSAppUsesNonExemptEncryption`: first),
   then its page.
3. A migration guide: `search_apple_docs` with the key or API and "deprecated" ("UIRequiresFullScreen deprecated" →
   TN3192).
4. A build setting: Xcode `DocumentationSearch` with what it does and `frameworks: ["Xcode"]` returns its section of
   "Build settings reference" (`STRING_CATALOG_GENERATE_SYMBOLS`); or read that page, which `search_docs_map` "Build
   settings reference" finds.
5. What changed in a release: `search_docs_map` "Xcode 27 Release Notes".

## If you need design guidance (HIG)

1. `search_apple_docs`, type "design", with the HIG's noun for the component, or `search_docs_map` with the noun and
   `technology: ["Human Interface Guidelines"]`: onboarding, typography and app icons came first in both.
2. Use the HIG's names: a paywall is "Apple In-App Purchase" (the search finds it from "paywall", the map from
   "purchase"); a tap target is under "Buttons" ("minimum tap target size" put Gestures and two games pages first).
3. `get_apple_doc_content` on the page: the guidance, its pictures with Apple's alt text, and the WWDC sessions it
   lists.

## If you need accessibility

1. The API by name: `search_docs_map` (`accessibilityReduceMotion`; `Announcement` in Accessibility →
   `AccessibilityNotification.Announcement`). For `accessibilityInputLabels`, take View's row.
2. Audits in UI tests: `search_docs_map` `performAccessibilityAudit`, and `dynamicType` in XCUIAutomation; the how-to,
   `search_docs_map` "accessibility audits" → "Performing accessibility audits for your app".
3. How Apple tests a feature: `search_wwdc_content` with its name, picking by title (Voice Control: "Evaluate your app
   for Accessibility Nutrition Labels" first, then a State of the Union, a lab and a CarPlay session).
4. Design: the HIG's "Accessibility" page.

## If you need to write or fix tests

1. An XCTest, XCUIAutomation, Swift Testing or StoreKit Testing API by name: `search_docs_map` (`launchArguments`,
   `isHittable`, `SKTestFailures`, and "disabling tests" in Swift Testing: first).
2. Xcode's test workflows (test plans and their configurations, screenshots, parallel runs): Xcode
   `DocumentationSearch` with `frameworks: ["Xcode"]` ("test plan configuration environment variables and launch
   arguments for UI tests" → "Improving code assessment by organizing tests into test plans", its command-line section
   first, its configurations section second).
3. Command-line tools (`xcodebuild`, `xcresulttool`): `search_apple_docs` → "Xcode command-line tool reference"; no map
   title has "xcresult".
4. StoreKit Testing how-to: `search_apple_docs` → "Testing Apple In-App Purchases in Xcode"; the API by name in the map.

## If you need localization

1. Xcode's workflows (String Catalogs and their states, exports, agent translation): Xcode `DocumentationSearch` with
   `frameworks: ["Xcode"]` → "Localizing and varying text with a string catalog"; or `search_docs_map` "string
   catalog".
2. Foundation's APIs: `search_docs_map` (`inflect` → `InflectionRule`; `LocalizedStringResource`).
3. Right to left: `search_apple_docs`, type "design", "right to left" → the HIG page; the API by name in the map
   (`flipsForRightToLeftLayoutDirection`).
4. Pseudolanguages: `search_apple_docs` "test localization with pseudolanguages"; no map title has the word.
5. A feature's background: `search_wwdc_content` ("grammatical agreement" → "Unlock the power of grammatical
   agreement").

## If you need App Store Connect, CloudKit or distribution

1. A review rule: `get_apple_doc_content` on `/app-store/review/guidelines/#2.3.7` reads that guideline alone; without
   the number, all of them.
2. An App Store Connect API endpoint or object: `search_docs_map` with what it does and `technology: ["App Store
   Connect API"]` ("auto-renewable subscription" → "Create an auto-renewable subscription", `POST /v1/subscriptions`),
   or `search_apple_docs`, type "documentation", with the action (the same endpoint second, after "Managing
   auto-renewable subscriptions"). `get_apple_doc_content`
   gives its URL, body and response codes, an object's properties, and a type's possible values. App Store Server API
   and Apple Music API pages are in the map too.
3. How App Store Connect itself works (product page fields, review, TestFlight, pricing): `search_apple_docs`, type
   "help" ("promotional text" → "Platform version information"), or `search_docs_map` with `technology: ["App Store
   Connect Help"]`; `get_apple_doc_content` reads the article (promotional text appears above the description, at most
   170 characters).
4. CloudKit schemas and `cktool`: `search_docs_map` "schema" in CloudKit, or `search_apple_docs` → "Deploying an iCloud
   Container’s Schema".

## If you need what's new

1. A framework's changes: `search_docs_map` "<Framework> updates" (`SwiftUI updates` →
   `/documentation/updates/swiftui`), then the page, newest month first; the map lists all 85 such pages.
2. This year's sessions: `list_wwdc_videos` with the year and a title word as `topic` ("Foundation Models": 3
   sessions). Without `topic` the list runs alphabetically; its first 40 left out "What's new in the Foundation Models
   framework".
3. A new tool or device by name: `search_docs_map` (Device Hub → the Xcode page; iPhone Duo → the HIG page), and
   `search_apple_docs` with no type (iPhone Duo → "Preparing your app for iPhone Duo").
4. A broad area: `list_technologies`, catalog "overviews" ("Liquid Glass", "Apple Intelligence"); a framework's name
   finds little or nothing.
5. Release notes: `search_docs_map` "Xcode 27 Release Notes".

## If you need code to copy

1. `search_wwdc_content`, view "examples", with the type or modifier as `query` (`LanguageModelSession`: 50 examples;
   `keyframeAnimator`: 3); a framework's name finds fewer, or unrelated code ("Translation" matches 3D transforms'
   translations).
2. `search_wwdc_content` with `searchIn: "code"` for a call (`keyframeAnimator` → "Create custom visual effects with
   SwiftUI").
3. The API page's own listings, with `get_apple_doc_content`.
4. A sample's page excerpts and its Download (`search_apple_docs` with type "sample", then the page), or a tutorial's
   code files.

## If it's not there

Look outside Apple's frameworks only when all three agree:

1. No map title has the word ("lottie"), or only an unrelated framework's do ("confetti": a camera reaction in
   AVFoundation).
2. `search_docs_map`, source "index", in the framework finds nothing (`*lottie*`, `*confetti*` in `swiftui`).
3. Xcode's `DocumentationSearch` returns only unrelated pages. Its scores don't tell: for "Lottie animation" an
   unrelated section scored 0.54, more than the best section for the clipped view's taps (0.50).

## Rules

- `search_apple_docs` answers differently from run to run, sometimes with nothing. The map, either of its sources, and
  Xcode's `DocumentationSearch` answer the same every time: confirm with them.
- Name the UI framework in every search for behavior; without it UIKit, AppKit and WidgetKit pages lead.
- URLs and framework IDs (`swiftui`, `foundationmodels`) come from results, never guessed. Xcode's results give paths:
  put `https://developer.apple.com` in front.
