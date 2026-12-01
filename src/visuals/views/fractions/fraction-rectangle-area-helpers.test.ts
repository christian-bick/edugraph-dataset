import {describe, expect, it} from 'vitest';
import {fractionRectangleCandidates, rectangleAreaProblem, rectangleLatticeProblem, rectangleTilingProblem} from '../../../generators/fraction/rectangle-area-domain.ts';
import {formatRectangleRational, isValidFractionRectangleArea, isValidFractionRectangleLattice,
    isValidFractionRectangleTiling, rectangleGridGeometry} from './fraction-rectangle-area-helpers.ts';
const c=fractionRectangleCandidates[17]!;

describe('rectangle narrow view contracts', () => {
    it('accepts every member only of its declared producer family', () => {
        for(const candidate of fractionRectangleCandidates) {
            const values=[rectangleAreaProblem(candidate),rectangleLatticeProblem(candidate),rectangleTilingProblem(candidate)];
            const validators=[isValidFractionRectangleArea,isValidFractionRectangleLattice,isValidFractionRectangleTiling];
            validators.forEach((validate,i)=>values.forEach((value,j)=>expect(validate(value)).toBe(i===j)));
        }
    });
    it('rejects invalid products and incomplete or rebased lattices', () => {
        const product=rectangleAreaProblem(c),lattice=rectangleLatticeProblem(c);
        expect(isValidFractionRectangleArea(null)).toBe(false);
        expect(isValidFractionRectangleArea({...product,areaSquareUnits:{numerator:11,denominator:1}})).toBe(false);
        expect(isValidFractionRectangleArea({...product,outerRectangle:{length:c.length,width:c.length}})).toBe(false);
        expect(isValidFractionRectangleArea({...product,outerRectangle:{length:{numerator:1,denominator:0},width:c.width}})).toBe(false);
        expect(isValidFractionRectangleLattice({...lattice,lattice:{...lattice.lattice,step:{numerator:2,denominator:2*c.partitionDenominator}}})).toBe(false);
        expect(isValidFractionRectangleLattice({...lattice,lattice:{...lattice.lattice,rows:c.rows+1}})).toBe(false);
        expect(isValidFractionRectangleLattice({...lattice,lattice:null})).toBe(false);
        expect(isValidFractionRectangleLattice({...lattice,lattice:{...lattice.lattice,columns:0}})).toBe(false);
        expect(isValidFractionRectangleLattice({...lattice,areaSquareUnits:{numerator:1,denominator:1}})).toBe(false);
    });
    it('requires all exact tile/count/row evidence and rejects false equalities', () => {
        const data=rectangleTilingProblem(c),grid=data.tileGrid,proof=data.tileProof;
        expect(isValidFractionRectangleTiling({...data,tileProof:undefined})).toBe(false);
        expect(isValidFractionRectangleTiling({...data,tileGrid:{...grid,cells:grid.cells.slice(1)}})).toBe(false);
        expect(isValidFractionRectangleTiling({...data,tileGrid:{...grid,cells:[{row:0,column:0},...grid.cells.slice(0,-1)]}})).toBe(false);
        expect(isValidFractionRectangleTiling({...data,tileGrid:{...grid,partitionDenominator:grid.partitionDenominator+1}})).toBe(false);
        expect(isValidFractionRectangleTiling({...data,tileGrid:{...grid,squareTile:{...grid.squareTile,side:{numerator:2,denominator:2*c.partitionDenominator}}}})).toBe(false);
        expect(isValidFractionRectangleTiling({...data,tileGrid:{...grid,squareTile:{...grid.squareTile,areaSquareUnits:{numerator:2,denominator:2*c.partitionDenominator**2}}}})).toBe(false);
        expect(isValidFractionRectangleTiling({...data,tileProof:{...proof,countedAreaSquareUnits:{numerator:11,denominator:1}}})).toBe(false);
        expect(isValidFractionRectangleTiling({...data,tileProof:{...proof,tileCount:grid.tileCount+1}})).toBe(false);
        expect(isValidFractionRectangleTiling({...data,tileProof:{...proof,oneRowAreaSquareUnits:{numerator:11,denominator:1}}})).toBe(false);
        expect(isValidFractionRectangleTiling({...data,tileGrid:{...grid,tileCount:0}})).toBe(false);
    });
    it('uses the same physical pixel scale in each direction without adding assessed numbers', () => {
        for(const data of [rectangleAreaProblem(c),rectangleLatticeProblem(c),rectangleTilingProblem(c)]) {
            const g=rectangleGridGeometry(data,data.kind==='fraction-rectangle-lattice-product');
            expect((g.viewWidth-g.plotX-38)/g.gridColumns).toBeCloseTo(g.tilePixels);
            expect((g.viewHeight-g.plotY-82)/g.gridRows).toBeCloseTo(g.tilePixels);
        }
        expect(formatRectangleRational({numerator:3,denominator:1})).toBe('3');
    });
});
