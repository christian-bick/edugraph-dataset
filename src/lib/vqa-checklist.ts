/**
 * Git and checkouts may encode the same checklist with LF or CRLF. Normalize
 * only that encoding difference for both cache identity and the actual prompt.
 * Preserve all other whitespace and content so substantive edits invalidate VQA.
 */
export function normalizeVqaChecklistText(content: string): string {
    return content.replace(/\r\n/g, '\n');
}
