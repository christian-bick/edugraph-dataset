import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import {decimalColumnProposal} from '../../../types/decimal-algorithm-trace.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DecimalAlgorithmTraceProblem} from '../../../types/problems.ts';
import {columnMethodComparison, divisionMethodComparison, multiplicationMethodComparison} from '../decimal-method-work.ts';
import {buildDecimalStandardDivisionProblem} from '../decimal-standard-division-work.ts';
import {exactDecimal} from '../standard-decimal-helpers.ts';
import {DecimalAlgorithmTracesGeneratorSchema, type DecimalAlgorithmTracesGeneratorConfig} from './spec.ts';

const kind = 'decimal-algorithm-trace';
const generatorId = 'decimal-algorithm-traces';

export class DecimalAlgorithmTracesGenerator implements ProblemGenerator<DecimalAlgorithmTraceProblem, DecimalAlgorithmTracesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = DecimalAlgorithmTracesGeneratorSchema;

    generate(config: DecimalAlgorithmTracesGeneratorConfig): ProblemStub<DecimalAlgorithmTraceProblem> {
        validateConfigFields(generatorId, config, ['operation']);
        const {operation} = config;
        const revise = random() < 0.5;
        if (operation === 'addition' || operation === 'subtraction') {
            const comparison = columnMethodComparison(operation);
            if (comparison.operation !== operation) throw new GeneratorValidationError(generatorId, 'Expected aligned decimal columns.');
            const {work} = comparison;
            const regroupings = work.columns.filter(({regroupOut}) => regroupOut === 1);
            const droppedRegroupAt = revise ? regroupings[Math.floor(random() * regroupings.length)]!.placeExponent : null;
            const {columns, numeral} = decimalColumnProposal(work, droppedRegroupAt);
            return {data: {kind, operation, work, droppedRegroupAt, proposedColumns: columns, proposedNumeral: numeral}};
        }
        if (operation === 'multiplication') {
            const comparison = multiplicationMethodComparison({positivePartialRows: true});
            if (comparison.operation !== operation) throw new GeneratorValidationError(generatorId, 'Expected a decimal product.');
            const {work} = comparison;
            const proposedProduct = revise ? exactDecimal(work.unscaledProduct, work.multiplier.scale) : work.product;
            return {data: {kind, operation, work, proposedProduct}};
        }
        if (operation === 'division') {
            const comparison = divisionMethodComparison();
            if (comparison.operation !== operation) throw new GeneratorValidationError(generatorId, 'Expected terminating decimal division.');
            const {work} = comparison;
            const proposed = revise ? buildDecimalStandardDivisionProblem(work.dividend.numeral, String(work.normalization.divisor)) : work;
            return {data: {kind, operation, work, proposed}};
        }
        throw new GeneratorValidationError(generatorId, 'Expected addition, subtraction, multiplication or division.');
    }
}
