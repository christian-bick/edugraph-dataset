import type {ComparisonProperty, ComparisonStudy} from '../../../../types/function-family-comparison-problems.ts';
import type {FunctionFamilyComparisonProblem} from '../../../../types/problems.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import type {FormPair, Representation} from '../paired-function-representations.ts';
import {ComparisonRepresentation} from './representation.tsx';
const questions: Record<ComparisonProperty, string> = {
    maximum: 'Which function has the larger global maximum value, or are the maximum values equal?',
    zeros: 'Which function has more distinct real zeros, or do they have equally many?',
    monotonicity: 'Decide whether each function increases or decreases on its entire domain. Compare their directions.',
    asymptotes:
        'Name both asymptotes of each function. Which horizontal asymptote is higher, or are they at the same height?',
    period: 'Which function has the longer fundamental period, or do their least positive periods agree?'
};
const quantity: Record<Exclude<ComparisonProperty, 'monotonicity'>, string> = {
    maximum: 'global maximum',
    zeros: 'number of distinct real zeros',
    asymptotes: 'horizontal asymptote height',
    period: 'fundamental period'
};
function evidence(d: ComparisonStudy, form: Representation) {
    const r = d.rule;
    switch (r.family) {
        case 'absolute':
        case 'quadratic': {
            const reason =
                form === 'graph'
                    ? 'The graph reaches its highest point'
                    : form === 'table'
                      ? 'Equal outputs on either side identify the symmetry axis. The middle output is higher, giving the vertex'
                      : form === 'description'
                        ? 'The least amount subtracted is zero, giving the highest point'
                        : 'The subtracted term is nonnegative and vanishes at the vertex';
            return reason + ' at (' + r.h + ', ' + r.k + '). The maximum value is ' + d.value + '.';
        }
        case 'cubic': {
            const zs = [...new Set(r.roots)].sort((a, b) => a - b);
            const reason =
                form === 'graph'
                    ? 'The graph meets the x-axis'
                    : form === 'table'
                      ? 'The full list of possible inputs gives output zero'
                      : form === 'description'
                        ? 'One or more of the three differences vanish'
                        : 'One or more factors vanish';
            return (
                reason +
                ' at x = ' +
                zs.join(', ') +
                '. Counting each location once gives ' +
                d.value +
                ' distinct ' +
                (d.value === 1 ? 'zero.' : 'zeros.')
            );
        }
        case 'linear':
        case 'exponential': {
            const increasing = d.value > 0,
                a = d.table[1]!,
                b = d.table[2]!;
            const reason =
                form === 'graph' || form === 'table'
                    ? 'From x = ' +
                      a.x +
                      ' to x = ' +
                      b.x +
                      ', the output moves from ' +
                      a.y +
                      ' to ' +
                      b.y +
                      '. A nonconstant ' +
                      r.family +
                      ' function of this form has the same direction throughout its domain.'
                    : r.family === 'linear'
                      ? 'The signed change for one input unit is ' + r.slope + '.'
                      : form === 'equation'
                        ? 'The positive exponential term has base ' + r.base + '. A vertical shift preserves its direction.'
                        : 'The positive distance above the fixed baseline ' +
                          (increasing ? 'doubles' : 'halves') +
                          ' with every additional input unit.';
            return reason + ' The function is ' + (increasing ? 'increasing.' : 'decreasing.');
        }
        case 'reciprocal': {
            const reason =
                form === 'graph'
                    ? 'The dashed vertical and horizontal lines are'
                    : form === 'table'
                      ? 'The excluded input gives the vertical line. The mean of the outputs ' +
                        d.table[1]!.y +
                        ' and ' +
                        d.table[3]!.y +
                        ' at equally spaced inputs is ' +
                        r.k +
                        ', giving the horizontal line. The two asymptotes are'
                      : 'The divisor is zero at ' +
                        r.h +
                        '. Far from that input the reciprocal term approaches zero, leaving ' +
                        r.k +
                        '. The asymptotes are';
            return reason + ' x = ' + r.h + ' and y = ' + r.k + '.';
        }
        case 'cosine': {
            if (form === 'equation')
                return (
                    'The argument travels through one full turn, 2π radians, when x increases by ' +
                    r.period +
                    '. The nonconstant cosine has fundamental period ' +
                    r.period +
                    '.'
                );
            if (form === 'description')
                return (
                    'The peak and next trough are ' +
                    r.period / 2 +
                    ' input units apart, half a cycle. The fundamental period is ' +
                    r.period +
                    '.'
                );
            return (
                'The consecutive peaks at inputs ' +
                r.h +
                ' and ' +
                (r.h + r.period) +
                ' are ' +
                r.period +
                ' units apart, one fundamental period.'
            );
        }
    }
}
export function FamilyComparisonTask({
    data,
    forms,
    answer
}: {
    data: FunctionFamilyComparisonProblem;
    forms: FormPair;
    answer: boolean;
}) {
    validateProblemData('represented-function-family-comparison', data, ['property', 'studies']);
    const [f, g] = data.studies,
        p = data.property;
    const comparison =
        p === 'monotonicity'
            ? f.value === g.value
                ? 'The two functions have the same direction.'
                : 'The functions change in opposite directions.'
            : f.value === g.value
              ? 'Both functions have the same ' + quantity[p] + ' (' + f.value + ').'
              : (f.value > g.value ? 'f' : 'g') + ' has the greater ' + quantity[p] + '.';
    return (
        <ExerciseCard title="Compare the two functions">
            <p>{questions[p]} Use evidence from both representations.</p>
            <div className="grid grid-cols-2 gap-3">
                {data.studies.map((d, i) => (
                    <section key={i} className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <h2 className="mb-2 font-semibold">Function {'fg'[i]}</h2>
                        <ComparisonRepresentation d={d} form={forms[i]!} name={'fg'[i]!} />
                    </section>
                ))}
            </div>
            {answer && (
                <WorkedAnswer>
                    <p>
                        <b>f.</b> {evidence(f, forms[0])}
                    </p>
                    <p>
                        <b>g.</b> {evidence(g, forms[1])}
                    </p>
                    <p>{comparison}</p>
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
