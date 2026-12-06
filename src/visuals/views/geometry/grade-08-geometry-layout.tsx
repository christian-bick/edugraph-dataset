import type {ReactNode} from 'react';

export function GeometryExercise({prompt, children, solution}: {
    prompt: string;
    children: ReactNode;
    solution?: ReactNode;
}) {
    return <article className="w-[720px] space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-800">
        <p className="text-xl font-semibold leading-snug">{prompt}</p>
        {children}
        {solution && <div className="space-y-2 rounded-xl border border-emerald-500 bg-emerald-50 p-4 text-base">
            {solution}
        </div>}
    </article>;
}
