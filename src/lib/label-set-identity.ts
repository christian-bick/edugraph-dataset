/** Sorting and JSON encoding give each distinct label set a unique key, even when labels contain delimiters. */
export function labelSetKey(labels: readonly string[]): string {
    return JSON.stringify(Array.from(new Set(labels)).sort());
}

/** Stable FNV-1a suffix used in target IDs, seeds and cached samples. */
export function labelSetHash(labels: readonly string[]): string {
    const key = labelSetKey(labels);
    let hash = 0x811c9dc5;
    for (let i = 0; i < key.length; i++) {
        hash ^= key.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
}
