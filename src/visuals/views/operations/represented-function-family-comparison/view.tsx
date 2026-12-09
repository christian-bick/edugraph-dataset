import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {FamilyComparisonTask} from './task.tsx';
import {
    RepresentedFunctionFamilyComparisonViewSchema,
    type RepresentedFunctionFamilyComparisonViewConfig as Config
} from './spec.ts';
import '../../../../tailwind.css';
const id = 'represented-function-family-comparison';
const View = withConfig(
    RepresentedFunctionFamilyComparisonViewSchema,
    ({config, payload}: {config: Config; payload: ViewRenderPayload<typeof id>}) => {
        const forms = config.representations;
        if (!forms) throw new ViewValidationError(id, 'Two different function representations are required.');
        return (
            <FamilyComparisonTask
                data={payload.problem.data}
                forms={payload.seed & 1 ? [forms[1], forms[0]] : forms}
                answer={payload.isSolutionView}
            />
        );
    }
);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined')
    window.renderView = (payload: ViewRenderPayload<typeof id>) => {
        const el = document.getElementById('view');
        if (!el) return;
        root ??= createRoot(el);
        root.render(<View payload={payload} />);
    };
