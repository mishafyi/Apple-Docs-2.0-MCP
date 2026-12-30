import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { parametersOf, readSwift, swiftParser } from '../../src/utils/swift-code.js';

const parser = await swiftParser(createRequire(import.meta.url).resolve('tree-sitter-swift/tree-sitter-swift.wasm'));
const read = (code: string): ReturnType<typeof readSwift> => readSwift(parser, code);
const named = (code: string, name: string): object[] => read(code).uses.filter((use) => use.name === name);

describe('readSwift', () => {
  it('reads a call with its labels, its trailing closures and their parameters', () => {
    expect(named('view.onChange(of: query, initial: true) { old, new in load(new) }', 'onChange'))
      .toEqual([{ name: 'onChange', kind: 'member', owners: [], line: 1, call: { labels: ['of', 'initial'], closures: [{ label: null, parameters: 2 }] } }]);
    expect(named('view.onChange(of: query) { load($0) }', 'onChange')).toMatchObject([{ call: { closures: [{ parameters: 1 }] } }]);
    expect(named('view.sheet(item: $a) { all.map { $0 } }', 'sheet')).toMatchObject([{ call: { closures: [{ parameters: 0 }] } }]);
    expect(named('view.sheet(isPresented: $shown) { Form() } onDismiss: { }', 'sheet'))
      .toMatchObject([{ call: { labels: ['isPresented'], closures: [{ label: null, parameters: 0 }, { label: 'onDismiss', parameters: 0 }] } }]);
  });

  it('knows whose member it is where the code says so', () => {
    expect(named('let b = UIScreen.main.bounds', 'main')).toMatchObject([{ kind: 'member', owners: ['UIScreen'] }]);
    expect(named('UIApplication.shared.keyWindow', 'keyWindow')).toMatchObject([{ owners: ['UIApplication'] }]);
    expect(named('import SwiftUI\nText("Hi").bold()\n  .foregroundColor(.red)', 'foregroundColor')).toMatchObject([{ owners: ['View', 'Text'], line: 3 }]);
    expect(named('import SwiftUI\nstruct A { @Environment(\\.presentationMode) var mode }', 'presentationMode')).toMatchObject([{ kind: 'member', owners: ['EnvironmentValues'] }]);
    expect(named('window.keyWindow', 'keyWindow')).toMatchObject([{ owners: [] }]);
    expect(named('placement = .navigationBarTrailing', 'navigationBarTrailing')).toMatchObject([{ kind: 'implicit', owners: [] }]);
  });

  it('knows a value\'s type where the file declares it once', () => {
    expect(named('let session = try SKTestSession(name: "a")\nsession.buy()', 'buy')).toMatchObject([{ owners: ['SKTestSession'] }]);
    expect(named('class A { var view: WKWebView!; func go() { self.view.load(x) } }', 'load')).toMatchObject([{ owners: ['WKWebView'] }]);
    expect(named('func go(with image: NSImage) { image.lockFocus() }', 'lockFocus')).toMatchObject([{ owners: ['NSImage'] }]);
    expect(named('let a = Cat()\nfunc b(a: Dog) { a.run() }', 'run')).toMatchObject([{ owners: [] }]);
    expect(named('var image: NSImage?\nfunc go() { image?.lockFocus() }', 'lockFocus')).toMatchObject([{ owners: ['NSImage'] }]);
    expect(named('func go(all: [NSImage], set: Set<NSImage>) { all.lockFocus(); set.lockFocus() }', 'lockFocus')).toMatchObject([{ owners: [] }, { owners: [] }]);
  });

  it('reads types, imports and the names the file declares itself', () => {
    const file = read('import MapKit\nclass Old: UIWebView, Thing { var card: Card?; func pay(by card: Card) {} }\nextension View { func corner(_ r: Int) {} }\nenum Kind { case small }');
    expect(file.imports).toEqual(['MapKit']);
    expect(file.uses.filter(({ kind }) => kind === 'type').map(({ name }) => name)).toEqual(expect.arrayContaining(['UIWebView', 'Card']));
    expect([...file.declared]).toEqual(expect.arrayContaining(['Old', 'card', 'pay', 'corner', 'Kind', 'small']));
    expect([...file.declared]).not.toContain('View');
  });

  it('reads the names of SF Symbols, also from a choice between two, and no other text', () => {
    expect(read('Label("Sync", systemImage: isOn ? "bolt" : "bolt.slash")\nImage(systemName: "heart")\nImage("photo")\nImage(systemName: icon(for: "walk"))\nImage(systemName: name + ".fill")\nImage(systemName: "a.\\(n)")').symbols)
      .toEqual([{ name: 'bolt', line: 1 }, { name: 'bolt.slash', line: 1 }, { name: 'heart', line: 2 }]);
  });
});

describe('parametersOf', () => {
  it('reads a declaration and the shorter form Apple\'s lists have', () => {
    expect(parametersOf('nonisolated func onChange<V>(of value: V, initial: Bool = false, _ action: @escaping (V, V) -> Void) -> some View where V : Equatable'))
      .toEqual([{ label: 'of', closure: null }, { label: 'initial', closure: null }, { label: '_', closure: 2 }]);
    expect(parametersOf('func onChange<V>(of: V, initial: Bool, () -> Void) -> some View')).toEqual([{ label: 'of', closure: null }, { label: 'initial', closure: null }, { label: '_', closure: 0 }]);
    expect(parametersOf('init(Axis.Set, content: () -> Content)')).toEqual([{ label: '_', closure: null }, { label: 'content', closure: 0 }]);
    expect(parametersOf('func sheet<Content>(isPresented: Binding<Bool>, onDismiss: (() -> Void)?, content: () -> Content) -> some View'))
      .toEqual([{ label: 'isPresented', closure: null }, { label: 'onDismiss', closure: 0 }, { label: 'content', closure: 0 }]);
  });

  it('has nothing to read in a name with labels alone', () => {
    expect(parametersOf('func onChange(of:initial:_:)')).toBeNull();
    expect(parametersOf('var main: UIScreen')).toBeNull();
  });
});
