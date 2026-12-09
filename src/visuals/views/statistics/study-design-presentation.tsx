import type {StudyDesignProblem} from '../../../types/problems.ts';
import type {StudyCase, StudyTopic} from '../../../types/study-design-problems.ts';
import {validateProblemData} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

const name = (i: number) => String.fromCharCode(65 + i);
export function StudyDescription({study, topic}: {study: StudyCase; topic: StudyTopic}) {
    const assigned = study.assignment === 'balanced-lottery';
    const selection =
        study.selection === 'roster-lottery'
            ? 'A lottery drew names uniformly from the full roster without replacement. Everyone selected took part.'
            : 'The team invited volunteers. It enrolled the people who responded.';
    const purpose =
        study.purpose === 'population-description'
            ? 'Estimate how often the population completes the task and compare its existing groups.'
            : study.purpose === 'treatment-effect'
              ? 'Test whether the choice of method affects completion.'
              : 'Compare existing methods among participants.';
    return (
        <>
            <p>
                <strong>Aim.</strong> {purpose}
            </p>
            <p>
                {selection}{' '}
                {assigned
                    ? 'The team shuffled equal numbers of slips for the two methods and gave each participant one.'
                    : 'Researchers recorded the method each participant had already chosen.'}{' '}
                {study.measurement === 'questionnaire'
                    ? 'In a questionnaire each participant reported whether they completed the task.'
                    : 'The team checked completion records for each participant.'}
            </p>
            <p>
                Completed the task using {topic.treatments[0]}: {study.successes[0]} of {study.groupSizes[0]}. Using{' '}
                {topic.treatments[1]}: {study.successes[1]} of {study.groupSizes[1]}.
            </p>
        </>
    );
}
function classification(study: StudyCase, topic: StudyTopic, focus: 'association' | 'study-types') {
    const assigned = study.assignment === 'balanced-lottery';
    if (focus === 'association') {
        const method = topic.treatments[study.higherGroup];
        return assigned
            ? `Completion was more common with ${method}. Random assignment makes a causal comparison of the methods possible for these participants. Sampling variation can still affect the observed difference.`
            : `Completion was more common with ${method}. This is an observed association. Participants chose their own method, and ${topic.confounder} could affect both the choice and completion.`;
    }
    if (assigned)
        return `Randomized experiment. Shuffled treatment slips determine which method each person gets.${study.measurement === 'questionnaire' ? ' The questionnaire measures the treatment outcome. The study aims to compare assigned treatments.' : ''}`;
    return study.purpose === 'population-description'
        ? 'Sample survey and observational study. Researchers surveyed randomly selected members to describe the population and recorded their existing choices without assigning a method.'
        : 'Observational study. Researchers compared existing choices using completion records from volunteers.';
}
function randomization(study: StudyCase, topic: StudyTopic) {
    const sampled = study.selection === 'roster-lottery',
        assigned = study.assignment === 'balanced-lottery';
    const selection = sampled
        ? `The roster lottery supports inference to ${topic.population}.`
        : 'Volunteers selected themselves, so the results need not represent the whole roster.';
    const assignment = assigned
        ? 'The treatment lottery supports a causal comparison under the study conditions.'
        : `Methods were observed. An association could reflect ${topic.confounder}, so the design alone cannot isolate a treatment effect.`;
    return `${sampled ? (assigned ? 'Both selection and assignment' : 'Selection only') : assigned ? 'Assignment only' : 'Neither selection nor assignment'} used chance. ${selection} ${assignment}`;
}
export function StudyDesignExercise({
    data,
    action,
    answer
}: {
    data: StudyDesignProblem;
    action: 'classify' | 'explain';
    answer: boolean;
}) {
    validateProblemData(action === 'classify' ? 'study-case-classification' : 'study-randomization-explanation', data, [
        'kind',
        'topic',
        'cases',
        'focus'
    ]);
    const explain = action === 'explain';
    const focus = data.focus === 'association' ? 'association' : 'study-types';
    const title = explain
        ? 'What did chance determine?'
        : focus === 'association'
          ? 'What kind of claim does the design support?'
          : 'Which study designs apply?';
    return (
        <ExerciseCard title={title}>
            <p>
                The population is {data.topic.population}. The two methods are {data.topic.treatments[0]} and{' '}
                {data.topic.treatments[1]}. A completion means the participant {data.topic.response}.
            </p>
            <div className="space-y-2 text-sm">
                {data.cases.map((study, i) => (
                    <section key={i} className="rounded border border-slate-300 p-2">
                        <h2 className="font-bold">Study {name(i)}</h2>
                        <StudyDescription study={study} topic={data.topic} />
                    </section>
                ))}
            </div>
            <p>
                {explain
                    ? 'For each study, explain whether chance governed selection, treatment assignment, both, or neither. Which population can the results inform, and what can they tell us about the treatment effect?'
                    : focus === 'association'
                      ? 'For each study, identify the observed association. Classify the claim that the method caused the difference: does this design support a causal comparison? Explain using the design.'
                      : 'For each study, identify every applicable design: sample survey, observational study, or randomized experiment. Use the aim and the way participants and treatments were chosen to explain your classification.'}
            </p>
            {answer && (
                <WorkedAnswer>
                    {data.cases.map((study, i) => (
                        <p key={i} className="text-sm">
                            <strong>Study {name(i)}. </strong>
                            {explain ? randomization(study, data.topic) : classification(study, data.topic, focus)}
                        </p>
                    ))}
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
