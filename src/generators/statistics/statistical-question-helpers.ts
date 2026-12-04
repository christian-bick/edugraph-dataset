import type {StatisticalObservationUnit, StatisticalObservationOccasion,
    StatisticalInvestigationAttribute, StatisticalResponseDomain, StatisticalIndexedResponse,
    StatisticalQuestionsProblem, StatisticalObservationPlan, StatisticalVariabilityEvidence} from '../../types/problems.ts';
import {GeneratorValidationError} from '../../lib/errors.ts';
import {dense, fields, text, attributeMeaning, unit, occasion, isStatisticalQuestionsProblem} from '../../types/problem-guards/statistical-questions.ts';

export type StatisticalInvestigationInput = {
    id: string;
    populationName: string;
    units: readonly [StatisticalObservationUnit, ...StatisticalObservationUnit[]];
    occasions: readonly [StatisticalObservationOccasion, ...StatisticalObservationOccasion[]];
    attribute: StatisticalInvestigationAttribute;
};

const fail = (message = 'Expected coherent investigation semantics and anticipated-variability evidence.'): never => {
    throw new GeneratorValidationError('statistical-questions', message);
};

function indexedResponse(observationId: string, domain: StatisticalResponseDomain, index: number): StatisticalIndexedResponse {
    return {observationId, response: domain.kind === 'numeric'
        ? {kind: 'numeric', value: {...domain.values[index]}} : {kind: 'categorical', value: domain.values[index]}};
}

/** Construct index, domain and possibility proofs from source investigation semantics only. */
export function buildStatisticalQuestionsProblem(
    inputs: readonly [StatisticalInvestigationInput, ...StatisticalInvestigationInput[]]
): StatisticalQuestionsProblem {
    try {
        if (!dense(inputs, 1)) return fail('Supply a nonempty dense investigation collection.');
        const built = inputs.map(input => {
            if (!fields(input, ['id', 'populationName', 'units', 'occasions', 'attribute']) || !text(input.id) || !text(input.populationName)) return fail();
            const meaning = attributeMeaning(input.attribute);
            if (!meaning || !dense(input.units, 1) || !dense(input.occasions, 1)
                || !input.units.every(entry => unit(entry, meaning.unitKind)) || !input.occasions.every(occasion)) return fail();
            if (new Set(input.units.map(entry => entry.id)).size !== input.units.length
                || new Set(input.occasions.map(entry => entry.id)).size !== input.occasions.length) {
                return fail('Unit and occasion registries need unique IDs before constructing observation pairs.');
            }
            const count = BigInt(input.units.length) * BigInt(input.occasions.length);
            // A complete canonical index registry must itself fit a JavaScript array.
            if (count > 0xffff_ffffn) return fail('The complete observation-index array is not representable.');
            const cloneUnit = (entry: StatisticalObservationUnit) => ({id: entry.id, name: entry.name, kind: entry.kind});
            const cloneOccasion = (entry: StatisticalObservationOccasion) => ({id: entry.id, name: entry.name});
            const units: StatisticalObservationPlan['units'] = [cloneUnit(input.units[0]), ...input.units.slice(1).map(cloneUnit)];
            const occasions: StatisticalObservationPlan['occasions'] = [cloneOccasion(input.occasions[0]), ...input.occasions.slice(1).map(cloneOccasion)];
            const rows = units.flatMap((unit, unitIndex) => occasions.map((occasion, occasionIndex) => ({
                id: `${input.id}:observation:${unitIndex * occasions.length + occasionIndex + 1}`, unitId: unit.id, occasionId: occasion.id
            })));
            const indices: StatisticalObservationPlan['indices'] = [rows[0], ...rows.slice(1)];
            const observationPlan: StatisticalObservationPlan = {populationName: input.populationName, units, occasions, indices, observationCount: Number(count)};
            const domain = meaning.domain;
            const evidence: StatisticalVariabilityEvidence = indices.length === 1 ? {kind: 'single-observation', observationId: indices[0].id}
                : domain.values.length === 1 ? {kind: 'constant-response', response: indexedResponse(indices[0].id, domain, 0).response}
                    : {kind: 'anticipated-variation', possibilities: [indexedResponse(indices[0].id, domain, 0), indexedResponse(indices[1].id, domain, 1)]};
            return {id: input.id, observationPlan, attribute: meaning.attribute, responseDomain: domain, variability: evidence};
        });
        const investigations: StatisticalQuestionsProblem['investigations'] = [built[0], ...built.slice(1)];
        const result: StatisticalQuestionsProblem = {kind: 'statistical-questions', investigations};
        if (!isStatisticalQuestionsProblem(result)) return fail();
        return result;
    } catch (error) {
        if (error instanceof GeneratorValidationError) throw error;
        return fail('Investigation inputs must contain accessible canonical data fields.');
    }
}
