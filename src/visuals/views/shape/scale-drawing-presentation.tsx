import type {AlgebraicScalar, DrawingScale, ScaleDrawingDimensions} from '../../../types/problems.ts';
import {exactNumericValue} from '../operations/numerical-power-expression-format.tsx';
import {getRectangleDiagramGeometry} from './shape-square-array-helpers.ts';

type DrawingSide = keyof ScaleDrawingDimensions;

const numeric = (value: AlgebraicScalar): number => value.numerator / value.denominator;
export const scaleValue = (value: AlgebraicScalar): string => exactNumericValue(value);

export function ScaleDrawingKey({heading, scale}: {heading: string; scale: DrawingScale}) {
    return <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-base" data-role="scale-drawing-key">
        <strong className="block">{heading}</strong>
        <span>{scaleValue(scale.drawingLength)} cm represents {scaleValue(scale.actualLength)} m.</span>
    </p>;
}

export function LinearScaleNormalization({scale}: {scale: DrawingScale}) {
    return <p data-role="scale-linear-normalization">
        {scaleValue(scale.actualLength)} m ÷ {scaleValue(scale.drawingLength)} cm = {scaleValue(scale.actualPerDrawingUnit)} m/cm
    </p>;
}

export function MeasuredScaleRectangle({shape, labels, markedSide, areaLabel, compact = false}: {
    shape: ScaleDrawingDimensions;
    labels: Partial<Readonly<Record<DrawingSide, string>>>;
    markedSide?: DrawingSide;
    areaLabel?: string;
    compact?: boolean;
}) {
    const geometry = getRectangleDiagramGeometry(numeric(shape.width), numeric(shape.height));
    const size = compact ? 0.8 : 1;
    const width = geometry.pixelLength * size;
    const height = geometry.pixelWidth * size;
    const x = geometry.x + (geometry.pixelLength - width) / 2;
    const y = geometry.y + (geometry.pixelWidth - height) / 2;
    const horizontalY = y + height + 12;
    const verticalX = x - 12;
    return <svg viewBox="0 0 440 250" className="w-full" role="img"
        aria-label={`Rectangle${labels.width ? `, width ${labels.width}` : ''}${labels.height ? `, height ${labels.height}` : ''}${areaLabel ? `, ${areaLabel}` : ''}`}
        data-role="scale-measured-rectangle">
        <rect x={x} y={y} width={width} height={height} fill="#e0f2fe" stroke="#0369a1" strokeWidth="2.5" />
        {labels.width && <g data-role="scale-width-label" fill={markedSide === 'width' ? '#9a3412' : '#334155'}
            stroke={markedSide === 'width' ? '#9a3412' : '#64748b'}>
            <path d={`M${x} ${horizontalY - 5}v10 M${x} ${horizontalY}h${width} m0 -5v10`} fill="none" strokeWidth="1.5" />
            <text x={x + width / 2} y={horizontalY + 22} stroke="none" textAnchor="middle" fontSize="19" fontWeight="600">{labels.width}</text>
        </g>}
        {labels.height && <g data-role="scale-height-label" fill={markedSide === 'height' ? '#9a3412' : '#334155'}
            stroke={markedSide === 'height' ? '#9a3412' : '#64748b'}>
            <path d={`M${verticalX - 5} ${y}h10 M${verticalX} ${y}v${height} m-5 0h10`} fill="none" strokeWidth="1.5" />
            <text x={verticalX - 14} y={y + height / 2} stroke="none" textAnchor="middle" fontSize="19" fontWeight="600"
                transform={`rotate(-90 ${verticalX - 14} ${y + height / 2})`}>{labels.height}</text>
        </g>}
        {areaLabel && <text x={x + width / 2} y={y + height / 2 + 6} textAnchor="middle" fill="#075985"
            fontSize="19" fontWeight="600" data-role="scale-area-label">{areaLabel}</text>}
    </svg>;
}

const grid = {columns: 16, rows: 12, pitch: 17.5, left: 20, top: 10};
const right = grid.left + grid.columns * grid.pitch;
const bottom = grid.top + grid.rows * grid.pitch;

/** Both panels use the same centimetre grid; an absent shape leaves a blank workspace. */
export function ScaleDrawingGrid({shape}: {shape?: ScaleDrawingDimensions}) {
    const width = shape ? numeric(shape.width) * grid.pitch : 0;
    const height = shape ? numeric(shape.height) * grid.pitch : 0;
    return <svg viewBox="0 0 320 230" className="w-full" role="img"
        aria-label={shape ? `Rectangle on a centimeter grid, ${scaleValue(shape.width)} cm wide and ${scaleValue(shape.height)} cm high` : 'Blank centimeter drawing grid'}
        data-role="scale-reproduction-grid">
        {shape && <rect x={grid.left} y={bottom - height} width={width} height={height} fill="#e0f2fe" />}
        {Array.from({length: grid.columns + 1}, (_, index) => {
            const x = grid.left + index * grid.pitch;
            return <line key={`column-${index}`} x1={x} y1={grid.top} x2={x} y2={bottom} stroke="#cbd5e1" />;
        })}
        {Array.from({length: grid.rows + 1}, (_, index) => {
            const y = grid.top + index * grid.pitch;
            return <line key={`row-${index}`} x1={grid.left} y1={y} x2={right} y2={y} stroke="#cbd5e1" />;
        })}
        {shape && <rect x={grid.left} y={bottom - height} width={width} height={height} fill="none"
            stroke="#0369a1" strokeWidth="2.5" data-role="scale-reproduction-outline" />}
    </svg>;
}
