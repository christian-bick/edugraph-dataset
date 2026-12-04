/** Identifies the kind of algebraic evidence that failed an exact calculation. */
export class AlgebraEvidenceError extends RangeError {
    readonly family: string;

    constructor(family: string, message: string) {
        super(message);
        this.family = family;
    }
}
