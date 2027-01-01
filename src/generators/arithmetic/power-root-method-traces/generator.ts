import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {bisectSquareRoot, isIrrationalRootSheetInput, type RootBracket, runningProducts} from '../../../types/power-root-method-trace.ts';
import type {PowerRootMethodTraceProblem} from '../../../types/problems.ts';
import {PowerRootMethodTracesGeneratorSchema, type PowerRootMethodTracesGeneratorConfig} from './spec.ts';

const id = 'power-root-method-traces';
const kind = 'power-root-method-trace';
const radicands = Array.from({length: 98}, (_, index) => index + 2).filter(isIrrationalRootSheetInput);
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export class PowerRootMethodTracesGenerator implements ProblemGenerator<PowerRootMethodTraceProblem, PowerRootMethodTracesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = PowerRootMethodTracesGeneratorSchema;

    generate(config: PowerRootMethodTracesGeneratorConfig): ProblemStub<PowerRootMethodTraceProblem> {
        validateConfigFields(id, config, ['operation']);
        const {operation} = config;
        if (operation === 'power') {
            const base = integer(2, 7), exponent = integer(3, 6), proposal = integer(0, 2);
            const products = runningProducts(base, exponent);
            const proposedMultiplier = proposal === 2 ? base + 1 : base;
            const proposedProducts = runningProducts(proposedMultiplier, proposal === 1 ? exponent - 1 : exponent);
            return {data: {kind, operation, base, exponent, products, proposedMultiplier, proposedProducts}};
        }
        if (operation === 'root') {
            const radicand = radicands[integer(0, radicands.length - 1)]!;
            const floor = Math.floor(Math.sqrt(radicand));
            const seed: RootBracket = [0, floor + 1];
            const updates = integer(3, 5);
            const reverseUpdateAt = integer(0, 1) === 0 ? null : integer(0, updates - 1);
            return {data: {kind, operation, radicand, updates, trace: bisectSquareRoot(radicand, seed, updates),
                proposedTrace: bisectSquareRoot(radicand, seed, updates, reverseUpdateAt), reverseUpdateAt,
                sheet: {trace: bisectSquareRoot(radicand, [0, 10], 6), updates: 6}}};
        }
        throw new GeneratorValidationError(id, 'Expected one power or square-root iteration.');
    }
}
