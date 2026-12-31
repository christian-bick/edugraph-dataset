// The transparent 1254 px sheet contains nine painted pieces, including their shadows.
const centerX = {circle: 226, square: 637, triangle: 1031};
const centerY = {red: 261, blue: 649, green: 1039};
const colors = ['red', 'blue', 'green'] as const;
const crop = 388;

export const counterColor = (seed: number) => colors[seed % colors.length]!;

interface CounterProps {
    shape: keyof typeof centerX;
    color: keyof typeof centerY;
    size: number;
    alt?: string;
}

/** Crop a single counter. The renderer waits for this image to load before capture. */
export function WoodenCounter({shape, color, size, alt}: CounterProps) {
    const scale = size / crop;
    return <span className="relative block shrink-0 overflow-hidden" style={{width: size, height: size}}
        data-counter={shape} data-color={color}>
        <img src="/icons/wooden-counters.png" alt={alt ?? `${color} ${shape}`}
            className="absolute max-w-none"
            style={{
                width: 1254 * scale, height: 1254 * scale,
                left: (crop / 2 - centerX[shape]) * scale,
                top: (crop / 2 - centerY[color]) * scale
            }}
        />
    </span>;
}
