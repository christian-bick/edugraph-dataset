import type {MatrixProcessComposition, MatrixProcessReversal} from '../../../types/staged-matrix-process.ts';
import {ExactMatrixDisplay} from './exact-matrix-display.tsx';
import {KeyedMatrix} from './keyed-matrix-display.tsx';

const requirementContexts = {
    'classroom-kits': {
        location: 'A workshop assembles two kinds of classroom kit.',
        items: ['Art kit', 'Design kit'], components: ['tray', 'divider', 'lid'],
        materials: [{name: 'cardboard', unit: 'sheets'}, {name: 'rivets', unit: 'pieces'}, {name: 'tape', unit: 'cm'}]
    },
    'display-stands': {
        location: 'A workshop assembles two kinds of display stand.',
        items: ['Desk stand', 'Floor stand'], components: ['frame', 'brace', 'base'],
        materials: [{name: 'wood', unit: 'cm'}, {name: 'bolts', unit: 'pieces'}, {name: 'felt', unit: 'strips'}]
    }
} as const;
const productionContexts = {
    printing: {
        location: 'A print shop makes posters and tickets in two types of print run.',
        inputs: ['Run A', 'Run B'], outputs: ['posters', 'tickets']
    },
    'seed-packing': {
        location: 'A seed company packs beans and peas in two types of packing run.',
        inputs: ['Run A', 'Run B'], outputs: ['bean packets', 'pea packets']
    }
} as const;
function materialQuantity(amount: number, material: {name: string; unit: string}) {
    const {name, unit} = material;
    if (unit === 'pieces') return `${amount} ${amount === 1 ? name.slice(0, -1) : name}`;
    return `${amount} ${amount === 1 && unit !== 'cm' ? unit.slice(0, -1) : unit} of ${name}`;
}
const formatQuantityList = new Intl.ListFormat('en-US', {style: 'long', type: 'conjunction'});
const card = 'space-y-1 rounded-lg bg-slate-100 px-4 py-3';
const answer = 'space-y-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4';

export function MatrixProcessCompositionTask({data, solved}: {data: MatrixProcessComposition; solved: boolean}) {
    const {requirements: {left, right, result}, focus} = data;
    const {location, items, components, materials} = requirementContexts[data.context];
    const [item, material] = focus;
    const materialNames = materials.map(({name, unit}) => `${name} (${unit})`);
    const focusMaterial = materials[material]!;
    return <main className="mx-auto max-w-4xl space-y-3 bg-white p-5 text-base text-slate-900">
        <h1 className="text-xl font-semibold">Model a two-stage production process</h1>
        <p>{location}</p>
        <div className="grid gap-3 md:grid-cols-2" data-role="process-requirements">
            <section className={card}>
                <h2 className="font-semibold">Components per item</h2>
                {items.map((name, i) => <p key={name}>{name} uses {formatQuantityList.format(components.map((component, j) => {
                    const count = left[i]![j]!;
                    return `${count} ${component}${count === 1 ? '' : 's'}`;
                }))}.</p>)}
            </section>
            <section className={card}>
                <h2 className="font-semibold">Materials per component</h2>
                {components.map((name, i) => <p key={name}>Each {name} uses {formatQuantityList.format(
                    materials.map((material, j) => materialQuantity(right[i]![j]!, material)))}.</p>)}
            </section>
        </div>
        <p>Write keyed matrices <strong>A</strong> for the item-to-component requirements and <strong>B</strong> for the component-to-material
            requirements. Form the correctly ordered product. Explain the entry for <strong>{items[item]}</strong> and <strong>{focusMaterial.name}</strong> with its unit.</p>
        {solved && <section className={answer} data-role="composition-worked">
            <div className="grid gap-3 md:grid-cols-2">
                <KeyedMatrix entries={left} rows={items} columns={components} label="A · Components per item" />
                <KeyedMatrix entries={right} rows={components} columns={materialNames} label="B · Materials per component" />
            </div>
            <p>A has 2 rows and 3 columns. B has 3 rows and 3 columns. The inner keys of AB are the same three
                components in order, giving 2 item rows and 3 material columns. BA has unmatched inner dimensions.</p>
            <KeyedMatrix entries={result} rows={items} columns={materialNames} label="AB · Materials per item" focus={focus} />
            <p className="font-medium" data-role="composition-dot-product">{items[item]}, {focusMaterial.name} gives {left[item]!
                .map((quantity, k) => `${quantity} × ${right[k]![material]}`).join(' + ')} = {result[item]![material]}.</p>
            <p data-role="composition-unit-meaning">One {items[item]!.toLowerCase()} requires {materialQuantity(result[item]![material]!, focusMaterial)}.</p>
        </section>}
    </main>;
}

export function MatrixProcessReversalTask({data, solved}: {data: MatrixProcessReversal; solved: boolean}) {
    const {location, inputs, outputs} = productionContexts[data.context];
    const {forward, input, output, determinant, inverse} = data;
    const [first, second] = output;
    const [a, b] = forward[0]!;
    const [c, d] = forward[1]!;
    return <main className="mx-auto max-w-4xl space-y-3 bg-white p-5 text-base text-slate-900">
        <h1 className="text-xl font-semibold">Recover production inputs</h1>
        <p>{location}</p>
        <section className={card} data-role="reversal-production-record">
            {inputs.map((name, j) => <p key={name}>One {name} makes {forward[0]![j]} {outputs[0]} and {forward[1]![j]} {outputs[1]}.</p>)}
            <p>The total output was <strong>{first![0]} {outputs[0]}</strong> and <strong>{second![0]} {outputs[1]}</strong>.</p>
        </section>
        <p>Write a forward matrix rule relating the column of run counts to the column of output counts.
            Explain why the rule can be reversed. Use its inverse on the correct side to recover and interpret the two run counts.</p>
        {solved && <section className={answer} data-role="reversal-worked">
            <KeyedMatrix entries={forward} rows={outputs} columns={inputs} label="A · Outputs per run" />
            <p>With run counts in the column x and output counts in the column y, the forward rule is <strong>Ax = y</strong>.</p>
            <p data-role="reversal-determinant">det(A) = {a} × {d} − {b} × {c} = {determinant}, which is nonzero, so A is invertible.
                Multiply on the left by A<sup>−1</sup> to get A<sup>−1</sup>Ax = A<sup>−1</sup>y and hence x = A<sup>−1</sup>y.</p>
            <p className="flex flex-wrap items-center gap-y-2" data-role="reversal-inverse-product">
                <strong>x = A<sup>−1</sup>y =</strong><ExactMatrixDisplay entries={inverse} label="A inverse"/>
                <ExactMatrixDisplay entries={output} label="Output counts y"/><span>=</span><ExactMatrixDisplay entries={input} label="Input counts x"/>
            </p>
            <p data-role="reversal-context-meaning">The output came from {input[0]![0]} {input[0]![0] === 1 ? 'execution' : 'executions'} of {inputs[0]} and {input[1]![0]} of {inputs[1]}.</p>
        </section>}
    </main>;
}
