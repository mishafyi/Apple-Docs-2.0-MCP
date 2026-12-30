import { glob, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

/** Folders in a project with code that isn't its own; hidden ones hold builds and archives */
const FOREIGN = new Set(['Carthage', 'DerivedData', 'node_modules', 'Pods', 'SourcePackages']);
const isForeign = (folder: string): boolean => folder.startsWith('.') || FOREIGN.has(folder);

/** Paths without a Swift file: a wrong folder, which an empty check would hide */
class NoSwiftFilesError extends Error {}

/** The Swift files at `paths`, which are files or folders, with their code */
export async function swiftFilesAt(paths: readonly string[]): Promise<{ path: string; code: string }[]> {
  const isFile = async (file: string): Promise<boolean> => (await stat(file)).isFile();
  const found = await Promise.all(paths.map(async (given) => {
    if (await isFile(given)) {
      return [given];
    }
    const named: string[] = [];
    for await (const name of glob('**/*.swift', { cwd: given, exclude: (entry) => isForeign(path.basename(entry)) })) {
      named.push(name);
    }
    const kept = await Promise.all(named.map(async (name) => (await isFile(path.join(given, name)) ? [path.join(given, name)] : [])));
    return kept.flat();
  }));
  const files = [...new Set(found.flat())];
  if (files.length === 0) {
    throw new NoSwiftFilesError(`There is no Swift file in ${paths.join(', ')}`);
  }
  return Promise.all(files.map(async (file) => ({ path: file, code: await readFile(file, 'utf8') })));
}
