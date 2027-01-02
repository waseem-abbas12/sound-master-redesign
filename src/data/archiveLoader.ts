export interface ArchiveItem {
  h: string;
  t: string;
  i: string;
  p: string;
  s: string;
  m: string;
  pr?: number;
}

export interface ArchiveCollection {
  h: string;
  t: string;
  c: number;
}

export interface OriginalArchiveData {
  collections: ArchiveCollection[];
  items: ArchiveItem[];
}

let cachedPromise: Promise<OriginalArchiveData> | null = null;

export function loadOriginalArchive(): Promise<OriginalArchiveData> {
  if (!cachedPromise) {
    cachedPromise = import('./originalArchive.json').then(
      (mod) => (mod.default || mod) as OriginalArchiveData
    );
  }
  return cachedPromise;
}
