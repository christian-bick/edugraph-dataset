/** Select a positive-mass outcome with one draw, preserving the uniform path exactly. */
export function chooseWeightedIndex(weights: readonly number[], random: () => number): number {
    if (!weights.length || weights.some(weight => !Number.isFinite(weight) || weight <= 0)) {
        throw new Error('Sampling weights must be nonempty, positive and finite.');
    }
    if (typeof random !== 'function') throw new Error('Weighted sampling requires a random callback.');
    if (weights.length === 1) return 0;
    const uniform = weights.every(weight => weight === weights[0]);
    const maximum = weights.reduce((largest, weight) => Math.max(largest, weight), 0);
    const cumulative: number[] = [];
    let total = 0;
    for (const weight of weights) {
        const next = total + weight / maximum;
        if (!(next > total)) throw new Error('Sampling weight range exceeds numeric precision.');
        cumulative.push(next);
        total = next;
    }
    const draw = random();
    if (!Number.isFinite(draw) || draw < 0 || draw >= 1) {
        throw new Error('Random callback must return a finite number in [0, 1).');
    }
    if (uniform) return Math.floor(draw * weights.length);
    const threshold = draw * total;
    for (let index = 0; index < cumulative.length - 1; index++) {
        if (threshold < cumulative[index]) return index;
    }
    // The final interval also absorbs harmless rounding at the upper endpoint.
    return cumulative.length - 1;
}
