import type {MatrixProductProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {MatrixDisplay, signedOperand} from './matrix-rendering.tsx';

type Props = {data: MatrixProductProblem; answer: boolean};

export function MatrixProductComputeTask({data, answer}: Props) {
    const {left, right, result, terms} = data;
    const rows = left.length, inner = left[0]!.length, columns = right[0]!.length;
    return <ExerciseCard title={columns === 1 ? 'Multiply the matrix by the column vector' : 'Find the matrix product'}>
        <p><MatrixDisplay entries={left} label="Left factor" /> <span className="mx-2">×</span>
            <MatrixDisplay entries={right} label="Right factor" /></p>
        <p>Check that the two factors are conformable. Give the dimensions of the result and calculate its entries.</p>
        {answer && <WorkedAnswer>
            <p>A {rows} × {inner} matrix times a {right.length} × {columns} matrix has agreeing inner dimensions.
                The result has {rows} rows and {columns} {columns === 1 ? 'column' : 'columns'}.</p>
            <p>Pair row 1 and column 1 to get {left[0]!.map((n, k) =>
                `${signedOperand(n)} · ${signedOperand(right[k]![0]!)}`).join(' + ')} = {result[0]![0]}.</p>
            <p>The sum in each position is its row–column calculation.</p>
            <MatrixDisplay entries={terms.map((row, i) => row.map((values, j) =>
                <span className="text-sm">{values.map(signedOperand).join(' + ')} = {result[i]![j]}</span>))}
                label="Entrywise row by column calculations" />
            <p><MatrixDisplay entries={result} label="Product matrix" /></p>
            {columns === 1 && <p>The output vector has coordinates ({result.map(row => row[0]).join(', ')}).</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function MatrixVectorMapExplainTask({data, answer}: Props) {
    const {left, right, result} = data;
    const inputCount = left[0]!.length;
    return <ExerciseCard title="Interpret the matrix as a vector map">
        <p>The map is T(v) = Av. Its matrix and one input vector are shown.</p>
        <p>A = <MatrixDisplay entries={left} label="Matrix of the vector map" /> <span className="mx-2">v =</span>
            <MatrixDisplay entries={right} label="Input vector" /></p>
        <p>Describe the images of the coordinate basis vectors. Use those images to find T(v) and explain why it is unique.</p>
        {answer && <WorkedAnswer>
            <div className="flex flex-wrap gap-3">
                {Array.from({length: inputCount}, (_, index) => <p key={index}>
                    T(e<sub>{index + 1}</sub>) = <MatrixDisplay entries={left.map(row => [row[index]!])}
                        label={`Image of basis vector ${index + 1}`} />
                </p>)}
            </div>
            <p>Each basis vector selects the corresponding column of A. The coordinates of v determine the weights in their sum.</p>
            <p>T(v) = {right.map((row, index) => `${signedOperand(row[0]!)}T(e${index + 1})`).join(' + ')}
                {' '}= <MatrixDisplay entries={result} label="Mapped vector" />.</p>
            <p>Every coordinate vector fixes one set of these weights, so it has a single image.</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}
