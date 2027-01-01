export const contrastingRandomQuantities = ['length', 'volume', 'duration'] as const;
export type ContrastingRandomQuantity = typeof contrastingRandomQuantities[number];

/** Presets are equally likely and spaced by one display step. The continuous model is
 * uniform on the interval formed by their contiguous nearest-tenth rounding bins. */
export type ContrastingRandomVariablesProblem = Readonly<{
    kind: 'contrasting-random-variables';
    quantity: ContrastingRandomQuantity;
    firstPresetTenths: number;
    presetCount: number;
    recordedPresetOffsets: readonly [number, number, number, number];
}>;
