import {listUnionSpecs} from '../lib/spec-catalog.ts';

// Keep the shell entry point and every per-spec release gate in the same declared order.
const specs = await listUnionSpecs();
if (!specs.length || specs.some(spec => !/^[a-z0-9][a-z0-9_-]*$/.test(spec))) {
    throw new Error('Expected at least one valid release module.');
}
console.log(specs.join(','));
