/** Swift code as tree-sitter reads it: which names a file uses and how, for the check against Apple's documentation */
import { fileURLToPath } from 'node:url';
import { Language, Parser, type Node } from 'web-tree-sitter';

export interface Call {
  /** The labels in the parentheses, "_" for none */
  labels: string[];
  /** The closures after them, the first one without a label */
  closures: { label: string | null; parameters: number }[];
}

/** One use of a name that isn't the file's own */
export interface Use {
  name: string;
  /** A type, something reached through a dot, the same with its type left out (`.red`), or a name by itself */
  kind: 'type' | 'member' | 'implicit' | 'free';
  /** The types it can be a member of, where the code says so: a modifier in a chain on Text belongs to View or Text */
  owners: string[];
  line: number;
  call?: Call;
}

export interface SwiftFile {
  imports: string[];
  uses: Use[];
  /** The names the file declares */
  declared: ReadonlySet<string>;
  /** The names of SF Symbols in it */
  symbols: { name: string; line: number }[];
}

/** The parser for Swift, from its grammar at `file` */
export async function swiftParser(file: string): Promise<Parser> {
  await Parser.init();
  return new Parser().setLanguage(await Language.load(file));
}

let bundled: Promise<Parser> | undefined;
/** The parser with the grammar `scripts/copy-grammar.ts` puts beside the server, loaded at the first use */
export const bundledSwiftParser = (): Promise<Parser> =>
  (bundled ??= swiftParser(fileURLToPath(new URL('../../dist/tree-sitter-swift.wasm', import.meta.url))));

/** The labels an SF Symbol's name goes under */
const SYMBOL_LABELS = new Set(['systemName', 'systemImage', 'systemSymbolName']);
/** Members that give their own type's one instance: UIApplication.shared is a UIApplication */
const INSTANCES = new Set(['shared', 'default', 'standard', 'current', 'main']);
const isType = (name: string): boolean => /^[A-Z]/.test(name);
const lineOf = (node: Node): number => node.startPosition.row + 1;
const childrenOf = (node: Node): Node[] => node.children.filter((child) => child !== null);
const childOf = (node: Node, type: string): Node | undefined => childrenOf(node).find((child) => child.type === type);

function* walk(node: Node): Generator<Node> {
  yield node;
  for (const child of childrenOf(node)) {
    yield* walk(child);
  }
}

/** The last name of `a.b.name` */
const memberOf = (navigation: Node): Node | undefined => {
  const suffix = childrenOf(navigation).findLast((child) => child.type === 'navigation_suffix');
  return suffix && childOf(suffix, 'simple_identifier');
};

/** The numbers of the $0, $1 … in a closure's own code; those in the closures inside it are theirs */
function* numberedIn(node: Node): Generator<number> {
  for (const child of childrenOf(node)) {
    if (child.type === 'simple_identifier' && /^\$\d+$/.test(child.text)) {
      yield Number(child.text.slice(1));
    } else if (child.type !== 'lambda_literal') {
      yield* numberedIn(child);
    }
  }
}

/** How many parameters a closure takes: those it names, or the highest $0, $1 … it uses */
function closureParameters(closure: Node): number {
  const type = childOf(closure, 'lambda_function_type');
  return type ? [...walk(type)].filter((node) => node.type === 'lambda_parameter').length : Math.max(-1, ...numberedIn(closure)) + 1;
}

function callOf(suffix: Node): Call {
  const passed = childOf(suffix, 'value_arguments');
  const labels = (passed ? childrenOf(passed) : []).filter((child) => child.type === 'value_argument')
    .map((argument) => childOf(argument, 'value_argument_label')?.text ?? '_');
  const closures: Call['closures'] = [];
  let label: string | null = null;
  for (const child of childrenOf(suffix)) {
    if (child.type === 'simple_identifier') {
      label = child.text;
    } else if (child.type === 'lambda_literal') {
      closures.push({ label, parameters: closureParameters(child) });
      label = null;
    }
  }
  return { labels, closures };
}

/** The type a chain of calls starts from: Text for Text("Hi").bold().padding(); undefined when it starts from a value */
function chainRoot(node: Node): string | undefined {
  if (node.type !== 'call_expression') {
    return undefined;
  }
  const [callee] = childrenOf(node);
  if (callee?.type === 'simple_identifier') {
    return isType(callee.text) ? callee.text : undefined;
  }
  const [target] = callee?.type === 'navigation_expression' ? childrenOf(callee) : [];
  return target && chainRoot(target);
}

/** The type a declaration writes for its value, without "?" and "!"; undefined for a list, a closure and any other made of types */
function writtenType(node: Node): string | undefined {
  const optional = childOf(node, 'optional_type');
  const type = childOf(optional ?? node, 'user_type')?.text ?? '';
  return /^\w+$/.test(type) ? type : undefined;
}

/** The types of the values a file declares, by name. A name declared with two types has neither */
function valueTypes(nodes: readonly Node[]): ReadonlyMap<string, string | undefined> {
  const found = nodes.flatMap((node): [string, string | undefined][] => {
    if (node.type === 'parameter') {
      const name = childrenOf(node).findLast((child) => child.type === 'simple_identifier');
      return name ? [[name.text, writtenType(node)]] : [];
    }
    if (node.type !== 'property_declaration') {
      return [];
    }
    const name = childOf(node, 'pattern')?.text ?? '';
    const annotation = childOf(node, 'type_annotation');
    if (annotation) {
      return [[name, writtenType(annotation)]];
    }
    // "= Type(…)", also behind "try"
    const value = childrenOf(node).findLast((child) => child.type === 'call_expression' || child.type === 'try_expression');
    const call = value?.type === 'try_expression' ? childOf(value, 'call_expression') : value;
    const callee = call && childrenOf(call)[0];
    return [[name, callee?.type === 'simple_identifier' && isType(callee.text) ? callee.text : undefined]];
  });
  return new Map([...Map.groupBy(found, ([name]) => name)].map(([name, types]) => {
    const [[, type] = [name, undefined], ...others] = types;
    return [name, others.every(([, other]) => other === type) ? type : undefined];
  }));
}

/** The types something reached through a dot from `target` can belong to; none when the code doesn't say */
function ownersOf(target: Node | undefined, isSwiftUI: boolean, values: ReadonlyMap<string, string | undefined>): string[] {
  if (!target) {
    return [];
  }
  if (target.type === 'simple_identifier') {
    const type = isType(target.text) ? target.text : values.get(target.text);
    return type ? [type] : [];
  }
  if (target.type === 'navigation_expression') {
    const [of] = childrenOf(target);
    const member = memberOf(target)?.text ?? '';
    const type = of?.type === 'self_expression' ? values.get(member) : of?.type === 'simple_identifier' && isType(of.text) && INSTANCES.has(member) ? of.text : undefined;
    return type ? [type] : [];
  }
  const root = isSwiftUI ? chainRoot(target) : undefined;
  return root ? ['View', root] : [];
}

/** The literal text of a symbol's argument, also in both branches of a choice; not a piece of a name, nor what another call makes of a text */
function* literalsIn(node: Node): Generator<Node> {
  if (node.type === 'call_expression' || node.type === 'additive_expression') {
    return;
  }
  if (node.type === 'line_string_literal') {
    if (!childOf(node, 'interpolated_expression')) {
      yield node;
    }
    return;
  }
  for (const child of childrenOf(node)) {
    yield* literalsIn(child);
  }
}

/** What a node declares, if it does */
function declaredBy(node: Node): string[] {
  switch (node.type) {
    case 'function_declaration':
    case 'protocol_function_declaration':
      return [childOf(node, 'simple_identifier')?.text ?? ''];
    case 'class_declaration':
    case 'protocol_declaration':
    case 'typealias_declaration':
      // An extension names its type as a use, in a user_type
      return [childOf(node, 'type_identifier')?.text ?? ''];
    case 'enum_entry':
      return childrenOf(node).filter((child) => child.type === 'simple_identifier').map((child) => child.text);
    case 'pattern':
      return [childOf(node, 'simple_identifier')?.text ?? ''];
    default:
      return [];
  }
}

/** The names `code` uses, declares and imports */
export function readSwift(parser: Parser, code: string): SwiftFile {
  const tree = parser.parse(code);
  if (!tree) {
    return { imports: [], uses: [], declared: new Set(), symbols: [] };
  }
  try {
    const nodes = [...walk(tree.rootNode)];
    const imports = nodes.filter((node) => node.type === 'import_declaration').map((node) => childOf(node, 'identifier')?.text.split('.')[0] ?? '');
    const isSwiftUI = imports.length === 0 || imports.includes('SwiftUI');
    const values = valueTypes(nodes);
    const uses = nodes.flatMap((node): Use[] => {
      const line = lineOf(node);
      if (node.type === 'type_identifier' && node.parent?.type === 'user_type') {
        return [{ name: node.text, kind: 'type', owners: [], line }];
      }
      if (node.type === 'call_expression') {
        const [callee, suffix] = childrenOf(node);
        if (!callee || suffix?.type !== 'call_suffix') {
          return [];
        }
        const call = callOf(suffix);
        if (callee.type === 'simple_identifier') {
          return [{ name: callee.text, kind: isType(callee.text) ? 'type' : 'free', owners: [], line, call }];
        }
        const name = callee.type === 'navigation_expression' ? memberOf(callee) : undefined;
        return name ? [{ name: name.text, kind: 'member', owners: ownersOf(childrenOf(callee)[0], isSwiftUI, values), line: lineOf(name), call }] : [];
      }
      // A callee is read with its call, above
      if (node.type === 'navigation_expression' && !(node.parent?.type === 'call_expression' && childrenOf(node.parent)[0]?.equals(node))) {
        const name = memberOf(node);
        const [target] = childrenOf(node);
        const isEnvironment = target?.type === 'key_path_expression' && node.parent?.type === 'attribute' && node.parent.text.startsWith('@Environment');
        return name ? [{ name: name.text, kind: 'member', owners: isEnvironment ? ['EnvironmentValues'] : ownersOf(target, isSwiftUI, values), line: lineOf(name) }] : [];
      }
      if (node.type === 'prefix_expression' && node.text.startsWith('.')) {
        const name = childOf(node, 'simple_identifier');
        return name ? [{ name: name.text, kind: 'implicit', owners: [], line: lineOf(name) }] : [];
      }
      return [];
    });
    const symbols = nodes.filter((node) => node.type === 'value_argument' && SYMBOL_LABELS.has(childOf(node, 'value_argument_label')?.text ?? ''))
      .flatMap((argument) => [...literalsIn(argument)]).map((literal) => ({ name: literal.text.slice(1, -1), line: lineOf(literal) }));
    return { imports: [...new Set(imports)], uses, declared: new Set(nodes.flatMap(declaredBy).filter(Boolean)), symbols };
  } finally {
    tree.delete();
  }
}

export interface Parameter {
  label: string;
  /** How many parameters its closure takes; null for one that takes no closure */
  closure: number | null;
}

/** What stands between commas, outside any brackets of its own */
function splitList(text: string): string[] {
  const parts = [''];
  let depth = 0;
  for (const [index, char] of [...text].entries()) {
    // The ">" of an arrow closes nothing
    depth += '([<{'.includes(char) ? 1 : ')]}'.includes(char) || (char === '>' && text[index - 1] !== '-') ? -1 : 0;
    if (char === ',' && depth === 0) {
      parts.push('');
    } else {
      parts.push(`${parts.pop()}${char}`);
    }
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** The text in the parentheses that open at `start` */
function inParentheses(text: string, start: number): string {
  let depth = 0;
  for (let index = start; index < text.length; index += 1) {
    depth += text[index] === '(' ? 1 : text[index] === ')' ? -1 : 0;
    if (depth === 0) {
      return text.slice(start + 1, index);
    }
  }
  return text.slice(start + 1);
}

/** The parameters of a function as Apple declares it, or as its lists shorten it ("(of: V, () -> Void)"); null where only labels are given */
export function parametersOf(declaration: string): Parameter[] | null {
  const start = declaration.indexOf('(', declaration.search(/\b(func|init|macro)\b/));
  const list = /\b(func|init|macro)\b/.test(declaration) && start >= 0 ? inParentheses(declaration, start) : '';
  if (!list || /^([\w]+:)+$/.test(list)) {
    return null;
  }
  return splitList(list).map((parameter) => {
    const [, label = '_', type = parameter] = /^(?:@\w+(?:\([^)]*\))?\s+)*(\w+)(?:\s+\w+)?\s*:\s*(.*)$/s.exec(parameter) ?? [];
    // "((Bool) -> Void)?" and "@escaping (V) -> Void" are closures too
    const bare = type.replace(/^(?:@\w+(?:\([^)]*\))?\s+)+/, '').replace(/^\(((?:\(.*\)|\(\)).*->.*)\)\??$/s, '$1');
    return { label, closure: /^\([^]*\)\s*(?:async\s+)?(?:throws(?:\([^)]*\))?\s+)?->/.test(bare) ? splitList(inParentheses(bare, 0)).length : null };
  });
}
