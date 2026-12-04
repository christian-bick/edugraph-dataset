/** Serialized numeric payloads distinguish canonical zero from negative zero. */
export const isSafeInteger = (value: unknown): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && !Object.is(value, -0);

export const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

export const isTrimmedNonemptyString = (value: unknown): value is string =>
    typeof value === 'string' && value.length > 0 && value.trim() === value;

/** Sparse array slots cannot carry mathematical evidence, even when every() skips them. */
export function isDenseArray(value: unknown): value is unknown[] {
    if (!Array.isArray(value)) return false;
    for (let index = 0; index < value.length; index++) {
        if (!Object.hasOwn(value, index)) return false;
    }
    return true;
}
