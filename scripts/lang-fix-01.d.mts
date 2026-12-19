export function bindLangFixPractice<T extends { packChecksum: string }>(
  data: T, metadata: { packId: string; packVersion: string; contentChecksum: string } | null
): T;
