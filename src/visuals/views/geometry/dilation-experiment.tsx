import type {PlaneTransformationProblem} from '../../../types/problems.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {GeometryExercise} from './geometry-exercise-layout.tsx';
import {MotionDiagram,pointList} from './plane-motion-rendering.tsx';
import {coordsEquation} from '../coordinate/proof-coordinate-format.ts';

export function DilationExperiment({data,answer}:{data:PlaneTransformationProblem;answer:boolean}){
    const lines=data.relation==='parallel';
    const prompt=lines?'Dilate about O = (0, 0). In each trial plot A′, B′, C′ and D′ on the image grid. Compare each original line with its image: which line coincides with its image and which becomes a distinct parallel line? Use your plotted points to justify both decisions.':
        'Dilate about O = (0, 0). Measure each original and image segment on the unit grids. Does the dilation preserve its length? Compare image length divided by original length with the scale factor in each trial.';
    return <GeometryExercise prompt={prompt} solution={answer&&<p>{lines?'In both trials, the line through O maps onto itself. The other line keeps its direction and changes its offset from O, giving a distinct parallel line.':'Increasing or decreasing the scale factor multiplies the length by that factor. Both measured ratios agree with the given factor.'}</p>}>
        {data.trials.map((trial,i)=>{
            const [source,image]=trial.stages,e=trial.dilationEvidence,motion=trial.motions[0];
            if(!source || !image || !e || motion?.kind!=='dilation')throw new ViewValidationError('plane-transformation-experiment','Expected the exact dilation stages.');
            const bound=Math.max(4,...[...source,...image].flat().map(Math.abs)),unit=Math.min(19,90/bound);
            return <section key={i} className="space-y-1 rounded border border-slate-300 p-2 text-sm"><h2 className="font-semibold">Trial {i+1} · Scale factor {motion.scale}</h2>
                <div className="mx-auto flex max-w-[410px] gap-3"><MotionDiagram points={source} shape={lines?'parallel':'segment'} label="Original" unit={unit} markOrigin/>
                    <MotionDiagram points={image} shape={lines?'parallel':'segment'} label="Image grid" unit={unit} names={['A′','B′','C′','D′']} blank={lines&&!answer} markOrigin/></div>
                {lines && <p>Original points: {pointList(source)}.</p>}
                {answer && (e.kind==='line-incidence'?<><p>Image points in A′, B′, C′, D′ order: {image.map(p=>'('+p.join(', ')+')').join(' · ')}.</p><p>AB and A′B′ both satisfy {coordsEquation([...e.normal,0])}. CD satisfies {coordsEquation([...e.normal,e.sourceOffset])}, while C′D′ satisfies {coordsEquation([...e.normal,e.imageOffset])}. The latter two have the same normal and different constants.</p></>:
                    <p>Original = {trial.correspondingMeasures[0]} units. Image = {trial.correspondingMeasures[1]} units. Image/original = {trial.correspondingMeasures[1]}/{trial.correspondingMeasures[0]} = {e.ratio}.</p>)}
            </section>;
        })}
    </GeometryExercise>;
}
