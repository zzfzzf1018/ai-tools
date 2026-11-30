export function hanOnly(text: string): string;
export function gramSet(texts: readonly string[], minRun?: number): Set<string>;
export function overlapsWith(text: string, grams: ReadonlySet<string>, minRun?: number): string[];
export function findOverlaps(ours: string, theirs: string, minRun?: number): string[];
export function extractStrings(source: string): string[];
