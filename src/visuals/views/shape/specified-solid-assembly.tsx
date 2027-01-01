import type {DimensionedSolidModelProblem} from '../../../types/dimensioned-solid-model.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {netValue} from './polyhedral-net-format.tsx';
import {edgeName, modelBaseNames, modelFaces, modelName, modelPoints, SpecifiedBasePlan, SpecifiedSolidScene,
    SpecifiedSticks, specifiedStickGroups} from './specified-solid-figures.tsx';
import {SpecifiedSolidWorkspace} from './specified-solid-workspace.tsx';

function SolidDimensions({data, digital}: {data: DimensionedSolidModelProblem; digital: boolean}) {
    const rise = netValue(data.elevation.rise);
    const apexId = data.elevation.kind === 'apex' ? data.elevation.vertexId : undefined;
    const apex = data.solid.vertices.find(vertex => vertex.vertexId === apexId);
    const apexGround = apex?.point.x.numerator === 0 && apex.point.y.numerator === 0 ? 'corner A' : 'the center of the base';
    const bottom = data.solid.faces.find(face => face.faceId === data.baseFaceIds[0])!;
    const pairs = data.solid.edges.filter(edge => !edge.incidences.some(pair => data.baseFaceIds.includes(pair.faceId)))
        .map(edge => [...edge.vertexIds].sort((a, b) => Number(bottom.vertexIds.includes(b)) - Number(bottom.vertexIds.includes(a))))
        .sort(([a], [b]) => a!.localeCompare(b!));
    return <div className={digital ? 'space-y-1 text-base' : 'space-y-1'}>
        <p>Make a <strong>{modelName(data)}</strong> using the base plan.</p>
        <p>{apex ? <>Place apex {apex.vertexId} directly above {apexGround}, {rise} cm above the base.</>
            : <>Make a matching base {rise} cm above the first. Keep the bases parallel and align corresponding corners vertically.</>}</p>
        {digital && <>
            {!apex && <p>Use {pairs.map(([base, above]) => `${above} above ${base}`).join(', ')}.</p>}
            <p>Start at A = (0, 0, 0). Use A–B for <i>x</i> and the indicated <i>y</i> direction.
                Plot the coordinates in cm. To join a face, enter its vertices in boundary order.</p>
        </>}
    </div>;
}

function SolidCorrespondence({data, physical}: {data: DimensionedSolidModelProblem; physical: boolean}) {
    const [bottom, top] = modelBaseNames(data);
    const apex = data.elevation.kind === 'apex' ? data.elevation.vertexId : undefined;
    const sides = data.solid.edges.filter(edge => !edge.incidences.some(pair => data.baseFaceIds.includes(pair.faceId)));
    return <div className="space-y-1" data-role="solid-assembly-correspondence">
        <p>{apex ? <>The base is <strong>{bottom}</strong>. The edges {sides.map(edgeName).join(', ')} all meet at apex <strong>{apex}</strong>.</>
            : <>The matching bases are <strong>{bottom}</strong> and <strong>{top}</strong>. The lateral edges
                {' '}{sides.map(edgeName).join(', ')} join corresponding vertices.</>}</p>
        {physical && <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm" aria-label="Stick lengths matched to frame edges">
            {specifiedStickGroups(data).map(group => <span key={netValue(group.squared)} className="inline-flex items-center gap-1">
                <span className="h-1 w-5 rounded" style={{backgroundColor: group.color}} />
                {group.edges.map(edgeName).join(', ')}
            </span>)}
        </div>}
    </div>;
}

export function SpecifiedSolidAssembly({data, medium, solved, seed}: {
    data: DimensionedSolidModelProblem;
    medium: 'sticks' | 'digital';
    solved: boolean;
    seed: number;
}) {
    const digital = medium === 'digital';
    return <ExerciseCard title={digital ? 'Assemble a solid in a 3D tool' : 'Build a solid frame'}>
        {digital ? <>
            <div className="grid items-start gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <SolidDimensions data={data} digital />
                <SpecifiedBasePlan data={data} axes />
            </div>
            <SpecifiedSolidWorkspace data={data} solved={solved} key={`${seed}-${solved}-${JSON.stringify(data.solid.vertices)}`} />
        </> : <>
            <SolidDimensions data={data} digital={false} />
            <p>Copy the base plan onto paper with a ruler. Use the cut sticks and joints to make the frame.
                The two drawings use the same scale.</p>
            <div className="grid items-start gap-3 sm:grid-cols-2">
                <SpecifiedBasePlan data={data} axes={false} />
                <SpecifiedSticks data={data} />
            </div>
        </>}
        {solved && <WorkedAnswer>
            {!digital && <SpecifiedSolidScene points={modelPoints(data)} faces={modelFaces(data)} targetEdges={data.solid.edges}
                baseIds={data.baseFaceIds} wire />}
            <SolidCorrespondence data={data} physical={!digital} />
        </WorkedAnswer>}
    </ExerciseCard>;
}
