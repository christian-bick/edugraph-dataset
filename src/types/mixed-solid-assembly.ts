export type SolidAssemblyGeometry = Readonly<{baseHeight: number}> & (
    | Readonly<{shape: 'prism-pyramid'; side: number; topHeight: number; slant: number}>
    | Readonly<{shape: 'prism-cylinder'; side: number; radius: number; topHeight: number}>
    | Readonly<{shape: 'cylinder-cone'; radius: number; topHeight: number; slant: number}>
    | Readonly<{shape: 'cylinder-caps'; radius: number}>
);

export type SolidMeasure = Readonly<{constant: number; pi: number}>;
export type MixedSolidAssemblyProblem = Readonly<{
    kind: 'mixed-solid-assembly';
    geometry: SolidAssemblyGeometry;
    volume: Readonly<{base: SolidMeasure; attached: SolidMeasure; total: SolidMeasure}>;
    surface: Readonly<{base: SolidMeasure; attached: SolidMeasure; hidden: SolidMeasure; exposed: SolidMeasure}>;
}>;

const plain = (constant: number): SolidMeasure => ({constant, pi: 0});
const circular = (pi: number): SolidMeasure => ({constant: 0, pi});
const combine = (base: SolidMeasure, attached: SolidMeasure, hidden: SolidMeasure = plain(0)): SolidMeasure => ({
    constant: base.constant + attached.constant - hidden.constant,
    pi: base.pi + attached.pi - hidden.pi
});

/** Count the two faces at every contact before subtracting them from the assembled surface. */
export function measureSolidAssembly(geometry: SolidAssemblyGeometry): MixedSolidAssemblyProblem {
    const height = geometry.baseHeight;
    let baseVolume: SolidMeasure, attachedVolume: SolidMeasure;
    let baseSurface: SolidMeasure, attachedSurface: SolidMeasure, hidden: SolidMeasure;
    switch (geometry.shape) {
        case 'prism-pyramid': {
            const footprint = geometry.side ** 2;
            baseVolume = plain(footprint * height);
            attachedVolume = plain(footprint * geometry.topHeight / 3);
            baseSurface = plain(2 * footprint + 4 * geometry.side * height);
            attachedSurface = plain(footprint + 2 * geometry.side * geometry.slant);
            hidden = plain(2 * footprint);
            break;
        }
        case 'prism-cylinder': {
            const footprint = geometry.side ** 2;
            const disk = geometry.radius ** 2;
            baseVolume = plain(footprint * height);
            attachedVolume = circular(disk * geometry.topHeight);
            baseSurface = plain(2 * footprint + 4 * geometry.side * height);
            attachedSurface = circular(2 * disk + 2 * geometry.radius * geometry.topHeight);
            hidden = circular(2 * disk);
            break;
        }
        case 'cylinder-cone': {
            const disk = geometry.radius ** 2;
            baseVolume = circular(disk * height);
            attachedVolume = circular(disk * geometry.topHeight / 3);
            baseSurface = circular(2 * disk + 2 * geometry.radius * height);
            attachedSurface = circular(disk + geometry.radius * geometry.slant);
            hidden = circular(2 * disk);
            break;
        }
        case 'cylinder-caps': {
            const disk = geometry.radius ** 2;
            baseVolume = circular(disk * height);
            attachedVolume = circular(4 * geometry.radius ** 3 / 3);
            baseSurface = circular(2 * disk + 2 * geometry.radius * height);
            attachedSurface = circular(6 * disk);
            hidden = circular(4 * disk);
            break;
        }
    }
    return {kind: 'mixed-solid-assembly', geometry,
        volume: {base: baseVolume, attached: attachedVolume, total: combine(baseVolume, attachedVolume)},
        surface: {base: baseSurface, attached: attachedSurface, hidden, exposed: combine(baseSurface, attachedSurface, hidden)}};
}
