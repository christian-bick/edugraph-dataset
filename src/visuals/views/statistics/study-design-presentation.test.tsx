import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import generator from '../../../generators/statistics/study-design-cases/generator.ts';
import {StudyDesignExercise} from './study-design-presentation.tsx';
it.each(['study-types', 'randomization', 'association'] as const)('shows a complete %s exercise in both modes', focus => {
    const data = generator.generate({focus}).data;
    const action = focus === 'randomization' ? 'explain' : 'classify';
    const q = renderToStaticMarkup(<StudyDesignExercise data={data} answer={false} action={action} />);
    const s = renderToStaticMarkup(<StudyDesignExercise data={data} answer action={action} />);
    expect(q).not.toContain('Worked answer');
    expect(q).toContain('without replacement');
    expect(q).toContain('shuffled');
    expect(s).toContain(
        focus === 'study-types'
            ? 'Sample survey and observational study'
            : focus === 'randomization'
              ? 'Assignment only used chance'
              : 'This is an observed association'
    );
    expect(s).toContain(focus === 'study-types' ? 'questionnaire measures the treatment outcome' : 'causal comparison');
});
