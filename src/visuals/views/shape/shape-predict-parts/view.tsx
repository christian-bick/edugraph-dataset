import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isDenseArray, isRecord, isSafeInteger} from '../../../../types/problem-guards/values.ts';
import type {ShapeDissectionSceneProblem} from '../../../../types/problems.ts';
import {type CutSection, type RectangleCut, rectangleCutPieces, shapeCutSignature} from '../../../../types/shape-dissection-scene.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {polygonPoints} from '../../measure/volume-unit-cube-helpers.ts';
import {withConfig} from '../../withConfig.tsx';
import {type ShapePredictPartsViewConfig, ShapePredictPartsViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'shape-predict-parts';
const choiceNames = ['A', 'B', 'C'] as const;
const pieceFills = ['#dbeafe', '#fef3c7'] as const;

function validScene(data: ShapeDissectionSceneProblem): boolean {
    const {width, height} = data;
    const validCut = (value: unknown): value is RectangleCut => isDenseArray(value) && value.length === 2
        && value.every(end => isSafeInteger(end) && end > 0 && end < height) && value[0] !== value[1];
    if (data.kind !== 'rectangle-cut-prediction' || !isSafeInteger(width) || !isSafeInteger(height)
        || width < 3 || height < 4 || !validCut(data.rectangleCut) || !isDenseArray(data.sections) || data.sections.length !== 3) return false;
    const signatures = new Set<string>();
    for (const section of data.sections) {
        if (!isRecord(section) || !validCut(section.cut) || !isDenseArray(section.pieces) || section.pieces.length !== 2) return false;
        const expected = rectangleCutPieces(width, height, section.cut);
        if (!section.pieces.every((piece, index) => isDenseArray(piece) && piece.length === 4 && piece.every((point, position) =>
            isRecord(point) && point.x === expected[index]![position]!.x && point.y === expected[index]![position]!.y))) return false;
        signatures.add(shapeCutSignature(height, section.cut));
    }
    return signatures.size === 3 && data.sections.some(section => section.cut.every((height, index) => height === data.rectangleCut[index]));
}

function CutPreview({data, completed}: {data: ShapeDissectionSceneProblem; completed: boolean}) {
    const {width, height, rectangleCut} = data;
    const [left, right] = rectangleCut;
    return <svg viewBox={`-1 -1 ${width + 2} ${height + 2}`} className="mx-auto h-36 max-w-full" role="img" aria-label="Rectangle with a slanted cut">
        <rect width={width} height={height} fill="#f8fafc" />
        {completed && rectangleCutPieces(width, height, rectangleCut).map((piece, index) => (
            <polygon key={index} points={polygonPoints(piece)} fill={pieceFills[index]} />
        ))}
        <rect width={width} height={height} fill="none" stroke="#334155" strokeWidth="0.16" />
        <line x1="0" y1={left} x2={width} y2={right} stroke="#3730a3" strokeDasharray="0.45 0.3" strokeWidth="0.22" />
    </svg>;
}

function PiecePreview({section, width, height, highlighted}: {section: CutSection; width: number; height: number; highlighted: boolean}) {
    return <svg viewBox={`0 0 ${2 * width + 4} ${height + 2}`} className="h-28 w-full" role="img" aria-label="Pair of separated pieces">
        {section.pieces.map((piece, index) => (
            <polygon key={index} points={polygonPoints(piece)} stroke="#334155" strokeWidth="0.16"
                transform={`translate(${index * (width + 2) + 1}, ${1 - Math.min(...piece.map(point => point.y))})`}
                fill={highlighted ? pieceFills[index] : '#f1f5f9'} />
        ))}
    </svg>;
}

export function ShapePredictPartsCore({payload}: {config: ShapePredictPartsViewConfig; payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const {problem: {data}, isSolutionView, seed} = payload;
    validateProblemData(VIEW_ID, data, ['kind', 'width', 'height', 'rectangleCut', 'sections']);
    if (!validScene(data)) throw new ViewValidationError(VIEW_ID, 'Expected one rectangle cut and three distinct pairs of valid pieces.');

    const rotated = Array.from({length: 3}, (_, index) => data.sections[(index + Math.abs(seed) % 3) % 3]!);
    const correct = rotated.findIndex(section => section.cut.every((end, index) => end === data.rectangleCut[index]));
    return (
        <main className="w-[860px] max-w-full rounded-xl bg-white p-5 font-sans text-slate-900">
            <p className="mb-3 text-center text-lg font-semibold">Which pair of pieces do you get when you cut along the dashed line?</p>
            <CutPreview data={data} completed={isSolutionView} />
            <div className="mt-3 grid grid-cols-3 gap-3">
                {rotated.map((section, index) => {
                    const highlighted = isSolutionView && index === correct;
                    return <section key={choiceNames[index]} data-correct-choice={highlighted ? choiceNames[index] : undefined}
                        className={`rounded-lg border p-2 text-center ${highlighted ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200'}`}>
                        <h2 className="font-bold">{choiceNames[index]}</h2>
                        <PiecePreview section={section} width={data.width} height={data.height} highlighted={highlighted} />
                    </section>;
                })}
            </div>
            {isSolutionView && <p className="mt-3 text-center" data-role="dissection-answer">
                {`Pair ${choiceNames[correct]} matches the pieces above and below the cut.`}
            </p>}
        </main>
    );
}

export const ShapePredictParts = withConfig(ShapePredictPartsViewSchema, ShapePredictPartsCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        root ??= createRoot(container);
        root.render(<ShapePredictParts payload={payload} />);
    };
}
