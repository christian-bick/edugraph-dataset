// Offline comparison for the CCSS migration baseline. See docs/history/artifacts/ccss-baseline.md for inputs.
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {isAssetIndex, missingTargetAssetEvidence, requestedLabelKey} from '../src/lib/asset-index.ts';
import {digestFile, digestIdentity} from '../src/lib/content-identity.ts';
import {createMatchingSnapshot} from '../src/lib/matching-diff.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from '../src/lib/model-catalog.ts';
import {loadSpecTodos, loadTargets} from '../src/lib/spec-catalog.ts';
import {getTargetPrefix, normalizeAndValidateSpec, normalizeTargetLabels} from '../src/lib/spec-validator.ts';
import {findStandardIdForTarget} from '../src/lib/standards-coverage.ts';

const root = 'temp/iqb-baseline/';
const read = name => JSON.parse(readFileSync(root + name + '.json', 'utf8'));
const write = (name, data) => writeFileSync(root + name + '.json', JSON.stringify(data, null, 2) + '\n');
const index = read('asset-index');
assert(isAssetIndex(index));
assert.equal(index.dataset.revision, 'v0.40.0-01');

// Compare all source and coverage fields, preserving array order.
const tree = read('preview/ccss-tree');
const coverage = read('preview/ccss-coverage');
delete coverage.metadata.generated_at;
const manifest = read('preview/coverage-manifest');
assert.equal(manifest.channel, 'preview');
assert.equal(manifest.inputs.standards.sha256, digestFile('public/coverage/ccss-tree.json').sha256);
for (const name of ['repeat', 'release']) {
    const other = read(name + '/ccss-coverage');
    delete other.metadata.generated_at;
    assert.deepEqual(other, coverage);
    assert.deepEqual(read(name + '/ccss-tree'), tree);
    const publication = read(name + '/coverage-manifest');
    assert.equal(publication.core_input_key, manifest.core_input_key);
    assert.equal(publication.channel, name === 'repeat' ? 'preview' : 'latest');
    if (name === 'release') assert.equal(publication.source_ref, index.dataset.revision);
}

const leaves = Object.values(tree.standardsMap).filter(node => node.children?.length === 0);
const ids = leaves.map(node => node.id);
assert.deepEqual(Object.keys(coverage.coverage).sort(), [...ids].sort());
const groups = {};
for (let node of leaves) {
    const id = node.id;
    while (!['Grade', 'HS Category'].includes(node.level)) node = tree.standardsMap[node.parent];
    (groups[node.id] ??= []).push(id);
}

const raw = normalizeTargetLabels(await loadTargets('ccss'));
const spec = await normalizeAndValidateSpec('ccss');
assert.deepEqual(spec.errors, []);
const representatives = new Map(spec.targets.map(t => [requestedLabelKey(t.labels), t.id]));
const authored = raw.map(({id, labels}) => {
    const leaf = findStandardIdForTarget(id, ids);
    assert(leaf, id);
    return {leaf, definition: getTargetPrefix(id), id, labels, representative: representatives.get(requestedLabelKey(labels))};
});
// Compare before deduplication so a lost secondary leaf cannot hide behind its representative.
const byLeaf = Object.groupBy(authored, target => target.leaf);
for (const leaf of ids) {
    const expected = (byLeaf[leaf] ?? []).map(t => requestedLabelKey(t.labels)).sort();
    assert.deepEqual(coverage.coverage[leaf].competencies.map(requestedLabelKey).sort(), expected, leaf);
}
assert.deepEqual(index.label_sets.map(item => requestedLabelKey(item.requested_labels)).sort(),
    [...representatives.keys()].sort());
const matching = createMatchingSnapshot('ccss', raw.map(target => ({target, disposition: 'spec'})),
    await loadGeneratorModelCatalog(), await loadViewModelCatalog());
const matched = spec.targets.map(({id}) => [id, matching.targets[id].pairs]);
const pairs = matched.flatMap(([, paths]) => paths);
const missing = missingTargetAssetEvidence(index, spec.targets);
const references = index.label_sets.flatMap(entry => entry.samples);
const samples = new Map(references.map(sample => [sample.split + '/' + sample.file_name, sample]));
const snapshot = {
    groups, authored, todos: await loadSpecTodos('ccss'), equivalences: spec.equivalences,
    backlog: coverage.tasks, requested: [...representatives.keys()].sort().map(key => JSON.parse(key)),
    matched, missing, coverage
};
for (const [name, data] of Object.entries(snapshot)) write(name, data);
write('matching', matching);
const summary = {
    metadata: coverage.metadata,
    definitions: new Set(authored.map(record => record.definition)).size,
    equivalences: spec.equivalences.length, ...spec.stats,
    rawTuples: Object.values(matching.targets).reduce((sum, item) => sum + item.pairs.length, 0),
    tuples: pairs.length, distinctPairs: new Set(pairs).size, unmatched: matched.filter(([, paths]) => !paths.length),
    index: digestFile(root + 'asset-index.json'), revision: index.dataset.revision,
    labelSets: index.label_sets.length, missing: missing.length, references: references.length, samples: samples.size,
    bySplitAndMode: Object.fromEntries(Object.entries(Object.groupBy([...samples.values()],
        sample => sample.split + '/' + sample.mode)).map(([key, rows]) => [key, rows.length])),
    sha256: Object.fromEntries(Object.entries(snapshot).map(([name, data]) => [name, digestIdentity(data)]))
};
write('summary', summary);
console.log(summary);
