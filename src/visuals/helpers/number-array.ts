/** A single row, a single column and a short last row are not number arrays. */
export function fillsRectangle(count: number, columns: number): boolean {
    return columns > 1 && count > columns && count % columns === 0;
}
