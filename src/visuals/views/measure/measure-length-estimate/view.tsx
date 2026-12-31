import {createRoot} from 'react-dom/client';
import {Scope} from 'edugraph-ts';
import type {DistanceScaleLabel} from '../../../../lib/ontology.ts';
import {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {MeasureLengthEstimateViewConfig, MeasureLengthEstimateViewSchema} from './spec.ts';
import '../../../../tailwind.css';

interface CoreProps {config: MeasureLengthEstimateViewConfig; payload: ViewRenderPayload<'measure-length-estimate'>}

interface ReferenceProfile {
    name: string;
    estimates: readonly [number, number, number];
    sizeClass: string;
}

interface ScaleProfile {
    unit: string;
    unitPlural: string;
    references: Record<'small' | 'large', readonly [
        ReferenceProfile,
        ReferenceProfile,
        ReferenceProfile,
        ReferenceProfile
    ]>;
}

const compact = 'h-24 w-64 text-3xl';
const extended = 'h-32 w-80 text-4xl';
const SCALE_PROFILES: Record<DistanceScaleLabel, ScaleProfile> = {
    [Scope.CentimeterScale]: {
        unit: 'cm',
        unitPlural: 'centimeters',
        references: {
            small: [
                {name: 'Crayon', estimates: [8, 9, 10], sizeClass: compact},
                {name: 'Pencil', estimates: [15, 18, 20], sizeClass: compact},
                {name: 'Marker', estimates: [12, 14, 16], sizeClass: compact},
                {name: 'Eraser', estimates: [4, 5, 6], sizeClass: compact}
            ],
            large: [
                {name: 'Book', estimates: [20, 25, 30], sizeClass: extended},
                {name: 'Notebook', estimates: [24, 28, 32], sizeClass: extended},
                {name: 'Tablet', estimates: [22, 26, 30], sizeClass: extended},
                {name: 'Folder', estimates: [28, 32, 36], sizeClass: extended}
            ]
        }
    },
    [Scope.MeterScale]: {
        unit: 'm',
        unitPlural: 'meters',
        references: {
            small: [
                {name: 'Desk', estimates: [1, 1, 2], sizeClass: compact},
                {name: 'Table', estimates: [1, 2, 2], sizeClass: compact},
                {name: 'Sofa', estimates: [2, 2, 3], sizeClass: compact},
                {name: 'Bed', estimates: [2, 2, 3], sizeClass: compact}
            ],
            large: [
                {name: 'Door', estimates: [2, 2, 3], sizeClass: extended},
                {name: 'Room', estimates: [3, 4, 5], sizeClass: extended},
                {name: 'Hallway', estimates: [5, 8, 10], sizeClass: extended},
                {name: 'Wall', estimates: [3, 4, 6], sizeClass: extended}
            ]
        }
    },
    [Scope.InchScale]: {
        unit: 'in',
        unitPlural: 'inches',
        references: {
            small: [
                {name: 'Crayon', estimates: [3, 4, 5], sizeClass: compact},
                {name: 'Pencil', estimates: [6, 7, 8], sizeClass: compact},
                {name: 'Marker', estimates: [5, 6, 7], sizeClass: compact},
                {name: 'Eraser', estimates: [1, 2, 3], sizeClass: compact}
            ],
            large: [
                {name: 'Book', estimates: [8, 10, 12], sizeClass: extended},
                {name: 'Notebook', estimates: [9, 11, 13], sizeClass: extended},
                {name: 'Tablet', estimates: [8, 10, 12], sizeClass: extended},
                {name: 'Folder', estimates: [10, 12, 14], sizeClass: extended}
            ]
        }
    },
    [Scope.FootScale]: {
        unit: 'ft',
        unitPlural: 'feet',
        references: {
            small: [
                {name: 'Desk', estimates: [3, 4, 5], sizeClass: compact},
                {name: 'Table', estimates: [4, 5, 6], sizeClass: compact},
                {name: 'Sofa', estimates: [6, 7, 8], sizeClass: compact},
                {name: 'Bed', estimates: [6, 7, 8], sizeClass: compact}
            ],
            large: [
                {name: 'Door', estimates: [6, 7, 8], sizeClass: extended},
                {name: 'Room', estimates: [10, 12, 15], sizeClass: extended},
                {name: 'Hallway', estimates: [20, 25, 30], sizeClass: extended},
                {name: 'Wall', estimates: [10, 12, 18], sizeClass: extended}
            ]
        }
    },
    [Scope.SegmentScale]: {
        unit: 'segments',
        unitPlural: 'unit segments',
        references: {
            small: [
                {name: 'Short segment A', estimates: [2, 3, 4], sizeClass: compact},
                {name: 'Short segment B', estimates: [3, 4, 5], sizeClass: compact},
                {name: 'Short segment C', estimates: [2, 4, 6], sizeClass: compact},
                {name: 'Short segment D', estimates: [3, 5, 7], sizeClass: compact}
            ],
            large: [
                {name: 'Long segment A', estimates: [5, 6, 7], sizeClass: extended},
                {name: 'Long segment B', estimates: [6, 8, 10], sizeClass: extended},
                {name: 'Long segment C', estimates: [8, 10, 12], sizeClass: extended},
                {name: 'Long segment D', estimates: [10, 12, 15], sizeClass: extended}
            ]
        }
    }
};

/** The inside faces of the end walls are 480 px apart. Show a single benchmark, without tick marks. */
function HallwayPlan({estimate, unit}: {estimate: number; unit: string}) {
    const referenceLength = 480 / estimate;
    return (
        <svg viewBox="0 0 556 216" role="img" aria-label={`Hallway seen from above with a 1 ${unit} reference`}
            className="mt-5 w-full rounded-xl bg-slate-50">
            <path fill="#dbeafe" d="M38 12h480v148H38z" />
            <rect x="38" y="52" width="480" height="68" fill="#fef3c7" />
            <path stroke="#475569" strokeWidth="6" fill="none"
                d="M35 12V160 M521 12V160 M38 49H111 M145 49H411 M445 49H518 M240 12V49
                   M38 123H312 M346 123H518 M178 123V160" />
            <g fill="none" stroke="#64748b">
                <path strokeWidth="3" d="M111 49V15 M445 49V15 M312 123V157" />
                <path strokeWidth="1.5" d="M111 15a34 34 0 0 1 34 34 M445 15a34 34 0 0 0 -34 34 M312 157a34 34 0 0 0 34 -34" />
            </g>
            <text x="278" y="94" textAnchor="middle" fill="#78350f" fontWeight="700" fontSize="24">Hallway</text>
            <path stroke="#a16207" strokeWidth="2" fill="none"
                d="M208 86H45l8 -7 M45 86l8 7 M348 86H511l-8 -7 M511 86l-8 7" />
            <rect x="38" y="183" width={referenceLength} height="6" fill="#0369a1" />
            <text x={50 + referenceLength} y="192" fill="#075985" fontSize="17" fontWeight="700">1 {unit} reference</text>
        </svg>
    );
}

const MeasureLengthEstimateCore = ({config, payload}: CoreProps) => {
    const data = payload.problem.data;
    validateProblemData('measure-length-estimate', data, ['referenceSize', 'referenceVariant', 'estimateVariant']);
    if (data.referenceSize !== 'small' && data.referenceSize !== 'large') {
        throw new ViewValidationError('measure-length-estimate', 'Expected a small or large reference size.');
    }
    if (!Number.isInteger(data.estimateVariant) || data.estimateVariant < 0 || data.estimateVariant > 2) {
        throw new ViewValidationError('measure-length-estimate', 'Expected an estimate variant from 0 through 2.');
    }
    if (!Number.isInteger(data.referenceVariant) || data.referenceVariant < 0 || data.referenceVariant > 3) {
        throw new ViewValidationError('measure-length-estimate', 'Expected a reference variant from 0 through 3.');
    }
    if (!config.scale) {
        throw new ViewValidationError('measure-length-estimate', 'Expected a concrete distance scale.');
    }

    const profile = SCALE_PROFILES[config.scale.label];
    const reference = profile.references[data.referenceSize][data.referenceVariant];
    const estimate = reference.estimates[data.estimateVariant];
    const hallway = reference.name === 'Hallway';

    return (
        <div className="w-[620px] rounded-2xl bg-white p-8 font-sans shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
            <div className="text-center text-xl font-bold text-slate-800">Estimate the length</div>
            {hallway ? <HallwayPlan estimate={estimate} unit={profile.unit} /> : (
                <div className={`mx-auto mt-6 flex items-center justify-center rounded-xl bg-indigo-100 font-extrabold text-indigo-800 ${reference.sizeClass}`}>
                    {reference.name}
                </div>
            )}
            <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs font-semibold text-slate-700">
                <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-3">
                    <span className="block font-extrabold text-sky-800">{hallway ? '1. Look at the unit' : '1. Choose a unit'}</span>
                    {hallway ? `Use the blue 1 ${profile.unit} line.` : `Use a familiar 1 ${profile.unit} length.`}
                </div>
                <div className="rounded-lg border border-violet-200 bg-violet-50 px-3 py-3">
                    <span className="block font-extrabold text-violet-800">2. Repeat it mentally</span>
                    Place copies end to end along the {reference.name.toLowerCase()}.
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-3">
                    <span className="block font-extrabold text-amber-800">3. Estimate</span>
                    Decide how many copies fit.
                </div>
            </div>
            <div className="mt-5 text-center text-lg font-semibold text-slate-700">About how many {profile.unitPlural} long?</div>
            {hallway && payload.isSolutionView && (
                <div className="mt-3 text-center font-semibold text-emerald-700">One possible estimate</div>
            )}
            <div className="mx-auto mt-4 flex h-16 w-44 items-center justify-center rounded-xl border-2 border-slate-700 font-mono text-2xl font-bold text-emerald-700">
                {payload.isSolutionView ? `${estimate} ${profile.unit}` : ''}
            </div>
        </div>
    );
};
export const MeasureLengthEstimate = withConfig(MeasureLengthEstimateViewSchema, MeasureLengthEstimateCore);
let root: ReturnType<typeof createRoot> | null = null;
window.renderView = (payload: ViewRenderPayload<'measure-length-estimate'>) => {const el=document.getElementById('view'); if(el){if(!root)root=createRoot(el);root.render(<MeasureLengthEstimate payload={payload}/>);}};
