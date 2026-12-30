import { beforeEach, describe, expect, it } from 'vitest';
import { ShapePositionGenerator } from './generator.ts';
import { spec } from './spec.ts';
import { setSeed } from '../../../lib/random.ts';
import { Scope } from 'edugraph-ts';
import { generateWithLabels } from '../../../lib/utils.ts';

describe('ShapePositionGenerator Spec Integration', () => {
    let generator: ShapePositionGenerator;

    beforeEach(() => {
        generator = new ShapePositionGenerator();
        setSeed(42);
    });

    it('should generate above problem from Scope.Above label', () => {
        expect(spec.generalLabels).toContain(Scope.SingleFrameOfReference);
        const stub = generateWithLabels(generator, [
            Scope.Above
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data.relation).toBe('above');
    });

    it('should generate below problem from Scope.Below label', () => {
        const stub = generateWithLabels(generator, [
            Scope.Below
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data.relation).toBe('below');
        expect(stub!.data.relation).toBe('below');
    });

    it('should generate beside problem from Scope.Beside label', () => {
        const stub = generateWithLabels(generator, [
            Scope.Beside
        ]);
        expect(stub).not.toBeNull();
        expect(stub!.data.relation).toBe('beside');
        expect(stub!.data.relation).toBe('beside');
    });

    it('should generate an in-front-of problem from Scope.Ahead label', () => {
        const stub = generateWithLabels(generator, [Scope.Ahead]);
        expect(stub).not.toBeNull();
        expect(stub!.data).toEqual({relation: 'ahead'});
    });
});
