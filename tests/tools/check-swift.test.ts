import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { checkSwift, type ApiPage } from '../../src/tools/check-swift.js';
import { swiftParser } from '../../src/utils/swift-code.js';
import { RESULTS } from '../../src/utils/telemetry.js';
import { mapOf } from '../helpers/docs-map.js';
import { textOf } from '../helpers/test-helpers.js';

const map = await mapOf('swift-map.tsv');
const parser = await swiftParser(createRequire(import.meta.url).resolve('tree-sitter-swift/tree-sitter-swift.wasm'));

/** What Apple's pages say, as they said on December 29, 2026 */
const PAGES: Record<string, ApiPage> = {
  'foregroundcolor(_:)': { note: 'Use foregroundStyle(_:) instead.', deprecated: '27.3', declarations: [] },
  'cornerradius(_:antialiased:)': { note: 'Use clipShape(_:style:) or fill(style:) instead.', deprecated: '27.3', declarations: [] },
  'onchange(of:perform:)': { note: 'Use onChange(of:initial:_:) instead.', deprecated: '17.0', declarations: ['func onChange<V>(of value: V, perform action: @escaping (V) -> Void) -> some View'] },
  'onchange(of:initial:_:)': { note: '', deprecated: undefined, declarations: ['func onChange<V>(of: V, initial: Bool, (V, V) -> Void) -> some View', 'func onChange<V>(of: V, initial: Bool, () -> Void) -> some View'] },
  navigationview: { note: 'Use NavigationStack and NavigationSplitView instead.', deprecated: '27.3', declarations: [] },
  presentationmode: { note: 'Use isPresented or dismiss', deprecated: '27.3', declarations: [] },
  keywindow: { note: 'Should not be used for applications that support multiple scenes.', deprecated: '13.0', declarations: [] },
  main: { note: 'Use screen instead.', deprecated: '26.0', declarations: [] },
  'buyproduct(productidentifier:)': { note: 'Use the Swift API', deprecated: '17.0', declarations: [] },
  'lockfocus()': { note: '', deprecated: undefined, declarations: [] },
  'mask(_:)': { note: 'Use mask(alignment:_:) instead.', deprecated: '27.3', declarations: [] },
  navigationbartrailing: { note: 'use topBarTrailing instead', deprecated: '27.3', declarations: [] },
  'init(header:content:)': { note: 'Use init(content:header:) instead.', deprecated: '27.3', declarations: [] },
};
const asked: string[] = [];
const pageOf = async (url: string): Promise<ApiPage> => {
  asked.push(url);
  const page = PAGES[url.slice(url.lastIndexOf('/') + 1)];
  if (!page) {
    throw new Error(`No page for ${url}`);
  }
  return page;
};
const check = async (code: string, ios?: string): Promise<string> => textOf(await checkSwift(map, parser, [{ path: '/app/Trail.swift', code: `import SwiftUI\n${code}` }], ios, pageOf));
const found = async (code: string, ios?: string): Promise<string[]> => (await check(code, ios)).split('\n').filter((line) => line.startsWith('- ')).map((line) => /\*\*(.+?)\*\*/.exec(line)?.[1] ?? line);

describe('check_swift', () => {
  it('names an outdated API once with all its places, Apple\'s advice and that Xcode is silent', async () => {
    const text = await check('let a = Text("Hi").foregroundColor(.red)\nlet b = Text("Yo")\n  .bold()\n  .foregroundColor(.blue)');
    expect(text).toContain('- **foregroundColor(_:)** · Use foregroundStyle(_:) instead. · Xcode doesn\'t say so · Trail.swift:2, 5 · https://developer.apple.com/documentation/swiftui/view/foregroundcolor(_:)');
    expect(text).toMatch(/^# Swift check: 1 file\n\n1 thing to repair/);
  });

  it('lists what it finds in the order of the code', async () => {
    expect(await found('NavigationView {\n  Text("x")\n    .foregroundColor(.red)\n    .cornerRadius(8)\n}\nlet w = UIScreen.main')).toEqual(['NavigationView', 'foregroundColor(_:)', 'cornerRadius(_:antialiased:)', 'UIScreen.main']);
  });

  it('finds an outdated type, environment value, initializer and singleton', async () => {
    expect(await found('NavigationView { Text("x") }')).toEqual(['NavigationView']);
    expect(await found('struct A { @Environment(\\.presentationMode) var mode }')).toEqual(['presentationMode']);
    expect(await found('Section(header: Text("x")) { Text("y") }')).toEqual(['Section.init(header:content:)']);
    expect(await found('let w = UIScreen.main.bounds.width')).toEqual(['UIScreen.main']);
    expect(await found('let w = UIApplication.shared.keyWindow')).toEqual(['UIApplication.keyWindow']);
  });

  it('tells an old overload from a new one by what the closure takes', async () => {
    expect(await found('Text("a").onChange(of: q) { value in go(value) }')).toEqual(['onChange(of:perform:)']);
    expect(await found('Text("a").onChange(of: q) { go($0) }')).toEqual(['onChange(of:perform:)']);
    expect(await found('Text("a").onChange(of: q) { old, new in go(new) }')).toEqual([]);
    expect(await found('Text("a").onChange(of: q) { go() }')).toEqual([]);
    expect(await found('Text("a").onChange(of: q, initial: true) { go() }')).toEqual([]);
  });

  it('keeps quiet about current APIs, the code\'s own names and what it can\'t place', async () => {
    expect(await found('NavigationStack { Section { Text("x").bold() } header: { Text("y") } }')).toEqual([]);
    expect(await found('extension View { func cornerRadius(_ r: CGFloat) -> some View { self } }\nlet a = Text("x").cornerRadius(8)')).toEqual([]);
    expect(await found('Text("x").cornerRadius(8, corners: .top)')).toEqual([]);
    expect(await found('layer.cornerRadius = 8')).toEqual([]);
    expect(await found('let w = scene.keyWindow')).toEqual([]);
  });

  it('judges a member only when the code shows whose it is', async () => {
    expect(await found('try AVAudioSession.sharedInstance().setActive(true)')).toEqual([]);
    expect(await found('let app = XCUIApplication()\napp.launch()\nprocess.launch()')).toEqual([]);
    expect(await found('let n = config["swipes"].numberValue.intValue')).toEqual([]);
    expect(await found('import StoreKitTest\nlet session = try SKTestSession(name: "x")\nsession.buyProduct(productIdentifier: "p")')).toEqual(['SKTestSession.buyProduct(productIdentifier:)']);
    expect(await found('import AppKit\nfunc draw(image: NSImage) { image.lockFocus() }')).toEqual(['NSImage.lockFocus()']);
  });

  it('takes a modifier on an unknown receiver for a view\'s, and an implicit member that only an outdated API has', async () => {
    expect(await found('content.mask(shape)')).toEqual(['mask(_:)']);
    expect(await found('content.mask { shape }')).toEqual([]);
    expect(await found('ToolbarItem(placement: .navigationBarTrailing) { Text("x") }')).toEqual(['navigationBarTrailing']);
  });

  it('leaves an API that is still right for the app\'s first iOS', async () => {
    expect(await found('Text("a").onChange(of: q) { value in go(value) }', '16.0')).toEqual([]);
    expect(await found('Text("a").onChange(of: q) { value in go(value) }', '17.0')).toEqual(['onChange(of:perform:)']);
    expect(await found('NavigationView { }', '15.0')).toEqual(['NavigationView']);
  });

  it('checks the names of symbols, and their versions against the app\'s first iOS', async () => {
    const text = await check('Image(systemName: "hart")\nImage(systemName: "heart.fill")\nLabel("a", systemImage: "arrow.trianglehead.2.clockwise.rotate.90")\nImage(systemName: "arrow.triangle.2.circlepath")', '17.0');
    expect(text).toContain('- **hart** · no SF Symbol has this name, so nothing shows · Trail.swift:2');
    expect(text).toContain('- **arrow.trianglehead.2.clockwise.rotate.90** · an SF Symbol from iOS 18.0 on, and nothing shows before; until then arrow.triangle.2.circlepath (iOS 14.0), arrow.2.circlepath (iOS 13.0) · Trail.swift:4');
    expect(text.split('\n').filter((line) => line.startsWith('- ')).length).toBe(2);
  });

  it('says what it looked at when there is nothing to repair, and counts for the usage event', async () => {
    const files = [{ path: '/app/A.swift', code: 'import SwiftUI\nText("x").bold()\nImage(systemName: "heart")' }];
    const answer = await checkSwift(map, parser, files, undefined, pageOf);
    expect(textOf(answer)).toContain('Nothing to repair: 3 names and 1 symbol checked against Apple\'s documentation of 2026-12-28.');
    expect(answer._meta).toEqual({ [RESULTS]: 0 });
  });

  it('says which calls it couldn\'t tell apart without Apple\'s page', async () => {
    const files = [{ path: 'A.swift', code: 'import SwiftUI\nText("a").onChange(of: q) { value in go(value) }' }];
    const text = textOf(await checkSwift(map, parser, files, undefined, async () => { throw new Error('offline'); }));
    expect(text).toMatch(/Nothing to repair: .*\n\nCalls of this weren't told from an outdated one, as its page couldn't be read \(offline\): .*onchange\(of:initial:_:\)$/s);
  });

  it('still names an API whose page can\'t be read, and says why the advice is missing', async () => {
    const answer = await checkSwift(map, parser, [{ path: 'A.swift', code: 'import SwiftUI\nNavigationView { }' }], undefined, async () => { throw new Error('offline'); });
    expect(textOf(answer)).toContain('- **NavigationView** · deprecated; its page couldn\'t be read (offline) · A.swift:2');
  });
});
