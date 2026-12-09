import {toExactPoint, type ComplexPlaneOperationProblem, type ComplexPlanePoint} from '../../../types/complex-plane-problems.ts';
import {isComplexPlaneOperation} from '../../../types/problem-guards/complex-plane.ts';
import {ViewValidationError} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {ComplexGrid, exactComplex, origin, polarExpression, type Edge} from './complex-plane-display.tsx';

type Props = {data: ComplexPlaneOperationProblem; answer: boolean};
const vector = (to: ComplexPlanePoint, solution = false): Edge => ({from: origin, to, arrow: true, solution});
function PolarOperation({data, answer, construct}: {data: Extract<ComplexPlaneOperationProblem, {operation:'multiply'|'power'}>; answer: boolean; construct: boolean}) {
    const power = data.operation === 'power', {left, result} = data;
    const {rotation: by, scale} = data.image;
    const turnText = 'From z: rotate ' + by + '°, scale lengths by ' + scale + '.';
    const expression = power ? 'z' + (data.exponent === 2 ? '²' : data.exponent === 3 ? '³' : '^' + data.exponent) : 'zw';
    return <ExerciseCard title={(construct ? 'Construct ' : 'Calculate ') + 'a complex ' + (power ? 'power' : 'product')}>
        <p>z = {polarExpression(left)}{!power && <>, w = {polarExpression(data.right)}</>}.
            {' '}{power ? 'Use the repeated-product relation on the polar diagram.' : 'Use the moduli and arguments of the two factors.'}
            {' '}{construct ? 'Draw and label ' + expression + '. Mark the rotation from z and the factor by which its distance from the origin changes.' :
                'Calculate ' + expression + ' using the polar representation. Give its exact rectangular value.'}</p>
        <ComplexGrid extent={9} markers={[{point:left.point,label:'z'}, ...(!power ? [{point:data.right.point,label:'w'}] : []),
            ...(answer ? [{point:result.point,label:expression,solution:true}] : [])]} edges={[vector(left.point), ...(!power ? [vector(data.right.point)] : []),
                ...(answer ? [vector(result.point, true)] : [])]} turn={answer ? {from:left.givenAngle,by,caption:turnText} : undefined}/>
        {answer && <WorkedAnswer>{power ? <p>By De Moivre’s identity, raise the modulus to the power and multiply the argument by the exponent:
            {' '}r = {left.radius}<sup>{data.exponent}</sup> = {result.radius}, θ = {data.exponent} · {left.givenAngle}° = {result.givenAngle}°.</p>
            : <p>Multiplication rotates z through {data.right.givenAngle}° and dilates it about the origin by {data.right.radius}.
                {' '}The product has modulus {left.radius} · {data.right.radius} = {result.radius} and angle {left.givenAngle}° + ({data.right.givenAngle}°) = {result.givenAngle}°.</p>}
            <p>{expression} = {polarExpression(result)} = {exactComplex(result.point)}.</p></WorkedAnswer>}
    </ExerciseCard>;
}
function ComplexOperation({data, answer, construct}: Props & {construct: boolean}) {
    if (!isComplexPlaneOperation(data)) throw new ViewValidationError(construct ? 'complex-plane-operation-construction' : 'complex-plane-operation-calculation',
        'Expected compatible complex operands and an exact geometric image.');
    if (data.operation === 'multiply' || data.operation === 'power') return <PolarOperation data={data} answer={answer} construct={construct}/>;
    const conjugate = data.operation === 'conjugate', subtract = data.operation === 'subtract';
    const left = toExactPoint(data.left), right = !conjugate ? toExactPoint(data.right) : undefined, result = toExactPoint(data.result);
    const name = conjugate ? 'conjugate' : subtract ? 'difference' : 'sum', label = conjugate ? 'z̄' : subtract ? 'z − w' : 'z + w';
    const construction = conjugate ? 'Reflect z across the real axis.' : subtract ? 'Draw the displacement from w to z, then copy it to the origin.'
        : 'Copy the displacement from the origin to w so that its tail starts at z.';
    const marks: Edge[] = [vector(left), ...(right ? [vector(right)] : [])];
    if (answer) {
        marks.push(vector(result,true));
        if (conjugate) marks.push({from: left, to: result, dashed: true});
        else if (right) marks.push(subtract ? {from: right, to: left, solution: true, arrow:true} : {from:left,to:result,solution:true,arrow:true});
    }
    return <ExerciseCard title={(construct ? 'Construct' : 'Calculate') + ' the complex ' + name}>
        <p>z = {exactComplex(left)}{right && <>, w = {exactComplex(right)}</>}. {construction} {construct
            ? 'Construct and label the resulting point ' + label + '.' : 'Use that geometry to compute ' + label + ' in rectangular form.'}</p>
        <ComplexGrid extent={9} markers={[{point:left,label:'z'}, ...(right ? [{point:right,label:'w'}] : []),
            ...(answer ? [{point:result,label,solution:true}] : [])]} edges={marks}/>
        {answer && <WorkedAnswer>{conjugate ? <p>Reflection keeps the horizontal coordinate {data.left.real} and reverses the vertical coordinate from {data.left.imaginary} to {data.result.imaginary}.</p>
            : subtract ? <p>From w to z, the horizontal change is {data.left.real} − ({data.right.real}) = {data.result.real} and the vertical change is {data.left.imaginary} − ({data.right.imaginary}) = {data.result.imaginary}. The same displacement starts at the origin.</p>
                : <p>Starting at z, translate horizontally by {data.right.real} and vertically by {data.right.imaginary}. The new coordinates are ({data.result.real}, {data.result.imaginary}).</p>}
            <p>{label} = {exactComplex(result)}.</p></WorkedAnswer>}
    </ExerciseCard>;
}
export const ComplexOperationConstruction = (props: Props) => <ComplexOperation {...props} construct/>;
export const ComplexOperationCalculation = (props: Props) => <ComplexOperation {...props} construct={false}/>;
