import {Scope} from 'edugraph-ts/generated';

/** The policy digest covers the domain default and concrete-label requirements. */
export const supervisionPolicy = {
    evaluatorVersion: 3,
    defaultRule: 'LD-DOMAIN-01',
    concrete: [
        {id: 'sign', parent: Scope.NumericSign}, {id: 'zero', parent: Scope.NumericZero},
        {id: 'referenceFrames', parent: Scope.ReferenceFrameComplexity}, {id: 'base', parent: Scope.NumericBase}
    ]
} as const;
