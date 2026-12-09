import {Area} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

const profiles=[
    [[Area.NumericFunction,Area.FunctionZeros,Area.FunctionValueAtZero,Area.AffineExpressionDependence,Area.LineGraphing],'linear',1],
    [[Area.NumericFunction,Area.FunctionZeros,Area.FunctionValueAtZero,Area.QuadraticExpressionDependence,Area.FunctionExtrema],'quadratic',1],
    [[Area.NumericFunction,Area.Root,Area.RootIndex,Area.FunctionDomain],'root',1],
    [[Area.PiecewiseFunction,Area.NumericFunction,Area.BranchCondition],'piecewise',1],
    [[Area.PiecewiseFunction,Area.NumericFunction,Area.BranchCondition,Area.Constant],'step',1],
    [[Area.PiecewiseFunction,Area.AbsoluteValueFunction],'absolute',1],
    [[Area.NumericFunction,Area.RationalExpressionDependence,Area.FunctionEndBehavior],'rational',1],
    [[Area.NumericFunction,Area.RationalExpressionDependence,Area.FunctionEndBehavior,Area.FunctionZeros,Area.FunctionAsymptotes],'factored-rational',1],
    [[Area.NumericFunction,Area.ExponentialExpressionDependence,Area.FunctionZeros,Area.FunctionValueAtZero,Area.FunctionEndBehavior],'exponential',1],
    [[Area.LogarithmicFunction,Area.FunctionZeros,Area.FunctionValueAtZero,Area.FunctionEndBehavior],'logarithmic',1]
] as const;
const labels=[...new Set(profiles.flatMap<string>(([set])=>set))];
export const spec:GeneratorSpec={generatorId:'symbolic-function-feature-graphs',generalLabels:[],
    compatibility:[{id:'construct-the-requested-function-family-and-features',
        dependencies:labels.flatMap(label=>[{scope:'target' as const,label},{scope:'generator' as const,label}]),
        predicate:context=>labels.every(label=>context.exact('target',label)===context.exact('generator',label))
    }]};
export const SymbolicFunctionFeatureGraphsGeneratorSchema={
    family:[labels,selectWeightedLabelSetMap(profiles),profiles.map(([set])=>set)]
} as const;
export type SymbolicFunctionFeatureGraphsGeneratorConfig=ConfigFromSchema<typeof SymbolicFunctionFeatureGraphsGeneratorSchema>;
