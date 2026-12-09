import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {KeyedMatrix, MatrixIndexChange} from '../../../types/matrix-problems.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {changedMatrix} from '../../../types/problem-guards/matrix.ts';
import type {MatrixIndexedProblem} from '../../../types/problems.ts';
import {MatrixIndexedDataGeneratorSchema, type MatrixIndexedDataGeneratorConfig as Config} from './spec.ts';

const draw = (count: number) => Math.floor(random() * count);
function shuffle<T>(values: readonly T[]): T[] {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
        const j = draw(i + 1);
        [result[i], result[j]] = [result[j]!, result[i]!];
    }
    return result;
}
function network(): KeyedMatrix {
    const keys = shuffle(['K', 'M', 'R', 'T']).slice(0, 3 + draw(2));
    const entries = keys.map(() => keys.map(() => 0));
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
        if (j === i + 1 || draw(3) === 0) {
            const [from, to] = draw(2) ? [i, j] : [j, i];
            entries[from!]![to!] = 1;
        }
    }
    return {rows: keys, columns: keys, entries};
}
function change(source: KeyedMatrix, context: MatrixIndexedProblem['context']): MatrixIndexChange {
    const rows = source.rows.map((_, i) => i), columns = source.columns.map((_, j) => j);
    switch (draw(3)) {
        case 0: {
            const row = draw(rows.length);
            const column = context === 'network' ? (row + 1 + draw(columns.length - 1)) % columns.length : draw(columns.length);
            const old = source.entries[row]![column]!;
            return {kind: 'replace', row, column, value: context === 'network' ? 1 - old : old + 1 + draw(4)};
        }
        case 1: return {kind: 'select', rows: shuffle(rows).slice(0, rows.length - 1), columns: shuffle(columns).slice(0, columns.length - 1)};
        default: return {kind: 'reorder', rows: [...rows.slice(1), rows[0]!], columns: columns.reverse()};
    }
}
export class MatrixIndexedDataGenerator implements ProblemGenerator<MatrixIndexedProblem, Config> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = MatrixIndexedDataGeneratorSchema;
    generate(config: Config): ProblemStub<MatrixIndexedProblem> {
        validateConfigFields('matrix-indexed-data', config, ['profile']);
        if (config.profile !== 'network' && config.profile !== 'records') throw new GeneratorValidationError('matrix-indexed-data', 'Unknown indexed data profile.');
        const context = config.profile === 'network' ? 'network' : draw(2) ? 'inventory' : 'payoff';
        const inventory = context === 'inventory';
        const rows = shuffle(inventory ? ['Harbor', 'Park', 'Hill'] : ['Hold', 'Trade', 'Scout']).slice(0, 2 + draw(2));
        const columns = shuffle(inventory ? ['Pens', 'Pads', 'Clips'] : ['Red', 'Blue', 'Gold']).slice(0, 2 + draw(2));
        const source = context === 'network' ? network() : {rows, columns, entries: rows.map(() => columns.map(() => inventory ? draw(16) : draw(11) - 5))};
        const records = shuffle(source.entries.flatMap((r, row) => r.map((value, column) => ({row, column, value}))));
        const edges = context === 'network' ? records.filter(r => r.value === 1).map(r => ({from: r.row, to: r.column})) : [];
        const modification = change(source, context);
        return {data: {kind: 'matrix-indexed-data', context, source, records, edges,
            change: modification, result: changedMatrix(source, modification)}};
    }
}
