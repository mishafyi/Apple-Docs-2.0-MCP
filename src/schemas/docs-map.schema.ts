import { z } from 'zod';
import { nodeTypeValues } from '../types/docc/render-index.js';
import { API_LIMITS } from '../utils/constants.js';

/** Every kind of page Apple's indexes list, the RenderIndex spec's node types; a group marker only heads them */
export const indexKindSchema = z.enum(['all', ...nodeTypeValues.filter((type) => type !== 'groupMarker')]).default('all');

export const searchDocsMapSchema = z.object({
  source: z.enum(['map', 'index', 'symbols']).default('map').describe('"map": the docs map on disk, every technology at once. "index": one framework\'s sidebar, read live from Apple\'s site, for pages newer than the map or a family of names by wildcard; technology names the framework. "symbols": SF Symbols, the names Image(systemName:) takes.'),
  query: z.string().min(1).describe('map: a name as code writes it ("waitForExistence(timeout:)"), part of one ("inputlabels"), or words its title and address hold between them ("WebPage load"), in any case. index: a wildcard for the whole name, in any case: "*View" ends in View, "UI*" starts with UI, "*feedback*" contains it, "registerForTraitChanges*" finds a method by its name, "*" takes every one. symbols: a name or part of one ("arrow.triangle.2.circlepath"), or what the picture shows or stands for ("hiking", "sync").'),
  technology: z.array(z.string().min(1)).optional().describe('map: keeps only the pages these technologies\' sidebars list (WebKit\'s WebView is in SwiftUI\'s), by the names the results show ("SwiftUI", "Human Interface Guidelines") or IDs ("swiftui"), in any case. index: the one framework, by its name in any case and spacing ("Foundation Models") or its ID ("foundationmodels").'),
  kind: z.string().min(1).optional().describe('Keeps one kind of page, as the results name it ("struct", "method", "case", "protocol", "article"); an unknown one is answered with the kinds there are.'),
  limit: z.number().int().min(1).max(API_LIMITS.MAX_FRAMEWORK_SYMBOLS_LIMIT).optional().describe(`Most results: from the map, the shortest titles first (${API_LIMITS.DEFAULT_DOCS_MAP_LIMIT} if left out); from an index, in its order (${API_LIMITS.DEFAULT_FRAMEWORK_SYMBOLS_LIMIT}); of symbols, the best fits (${API_LIMITS.DEFAULT_SF_SYMBOLS_LIMIT}).`),
});
