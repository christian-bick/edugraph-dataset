import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ReportedRiskGraphicProblem} from '../../../types/statistical-display-decisions.ts';
import {ReportedRiskGraphicsGeneratorSchema} from './spec.ts';

const reports: readonly Pick<ReportedRiskGraphicProblem, 'source' | 'group' | 'event' | 'horizon'>[] = [
    {source: 'Park visitor forecast', group: 'bicycle rentals started at the park on Saturdays in June',
        event: 'the bicycle is returned after its scheduled hour', horizon: 'the rental day'},
    {source: 'Library borrowing forecast', group: 'three-week book loans made at the central branch in autumn',
        event: 'the book is renewed before the due date', horizon: 'the initial three-week loan'},
    {source: 'Community garden forecast', group: 'newly sown trays in the community garden kept under the covered shelter in April',
        event: 'a tray needs additional watering', horizon: 'the first week after sowing'},
    {source: 'Bus service forecast', group: 'weekday Route 6 buses scheduled to leave the station between 7 and 9 a.m. in May',
        event: 'the bus leaves at least five minutes late', horizon: 'departure from the station'}
];

export class ReportedRiskGraphicsGenerator implements ProblemGenerator<ReportedRiskGraphicProblem, typeof ReportedRiskGraphicsGeneratorSchema> {
    type = 'statistics' as const;
    schema = ReportedRiskGraphicsGeneratorSchema;

    generate(): ProblemStub<ReportedRiskGraphicProblem> {
        const report = reports[Math.floor(random() * reports.length)]!;
        const count = 12 + Math.floor(random() * 38);
        return {data: {kind: 'reported-risk-graphic', ...report, count, total: 100}};
    }
}
