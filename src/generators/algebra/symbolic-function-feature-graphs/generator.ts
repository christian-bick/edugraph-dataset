import {GeneratorValidationError,validateConfigFields} from '../../../lib/errors.ts';
import {buildFeatureGraph,type FunctionFeatureFamily,type FunctionFeatureRule} from '../../../types/function-feature-graph-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {SymbolicFunctionFeatureGraphProblem} from '../../../types/problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {SymbolicFunctionFeatureGraphsGeneratorSchema,type SymbolicFunctionFeatureGraphsGeneratorConfig as Config} from './spec.ts';

const id='symbolic-function-feature-graphs';
function sample(family:FunctionFeatureFamily):FunctionFeatureRule {
    const h=pick([-2,-1,0,1,2]), k=pick([-2,-1,0,1,2]), sign=pick([-1,1] as const);
    switch(family) {
        case 'linear': return {family,slope:pick([-2,-1,1,2]),zero:h};
        case 'quadratic': return {family,h:pick([-1,0,1]),k:sign*pick([-4,-1,0,1,2]) || 0,sign};
        case 'root': return {family,index:pick([2,3] as const),h,k};
        case 'step': return {family,h,leftSlope:0,rightSlope:0,leftHeight:k,rightHeight:k+sign*2};
        case 'piecewise': return {family,h,leftSlope:sign,rightSlope:-sign,leftHeight:k,rightHeight:k+pick([0,2])};
        case 'absolute': return {family,h,k,sign};
        case 'rational': return {family,leading:sign,constant:sign*pick([1,3,4])};
        case 'factored-rational': return {family,leading:sign,zero:h-2*sign,pole:h,hole:h+2*sign};
        case 'exponential': return {family,base:pick([0.5,2] as const),h,k:pick([-2,-1,1,2])};
        case 'logarithmic': return {family,base:pick([0.5,2] as const),h,k:pick([-1,0,1])};
        default: throw new GeneratorValidationError(id,'Choose a supported function family.');
    }
}
export class SymbolicFunctionFeatureGraphsGenerator implements ProblemGenerator<SymbolicFunctionFeatureGraphProblem,Config> {
    readonly type='arithmetic' as const;
    readonly schema=SymbolicFunctionFeatureGraphsGeneratorSchema;
    generate(config:Config) {
        validateConfigFields(id,config,['family']);
        if(!config.family) throw new GeneratorValidationError(id,'A function family is required.');
        return {data:buildFeatureGraph(sample(config.family))};
    }
}
export default new SymbolicFunctionFeatureGraphsGenerator();
