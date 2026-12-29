import {parseCliArgs} from '../lib/cli.ts';
import path from 'node:path';
import { Area, Scope, Ability } from 'edugraph-ts';
import {
  coverageManifestIdentityIssues,
  toCoverageCoreInputIdentity
} from '../lib/coverage-identity.ts';
import {
  projectCoverageData,
  readCoverageCoreArtifact
} from '../lib/coverage-core.ts';
import {digestIdentity} from '../lib/content-identity.ts';
import {
  coverageInputReader,
  coverageSelectionIssues,
  coverageSpecIssues,
  coverageTree
} from '../lib/coverage-bundles.ts';
import {readCurrentCoveragePublication, type CoverageBundle} from '../lib/coverage-publication.ts';
import {publishCoverageInputObservation} from '../lib/coverage-observation.ts';
import {selectedCoverageLeaves} from '../lib/standards-coverage.ts';

const PROJECT_ROOT = path.resolve('.');
const args = parseCliArgs(process.argv.slice(2), {
  command: 'npm run validate:coverage --',
  values: ['coverage-dir', 'core-cache-dir'],
  flags: ['rebuild-graph']
});
const coverageDirArg = args.value('coverage-dir');
const COVERAGE_DIR = path.resolve(PROJECT_ROOT, coverageDirArg || path.join('public', 'coverage', 'preview'));
const coreCacheDirArg = args.value('core-cache-dir');
const CORE_CACHE_DIR = path.resolve(PROJECT_ROOT, coreCacheDirArg || path.join('temp', 'coverage-core'));
const rebuildGraph = args.flag('rebuild-graph');

interface ValidationResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
}

async function runValidation() {
  console.log('=== Initiating Standards Coverage Validation ===\n');
  const result: ValidationResult = { passed: true, errors: [], warnings: [] };
  const bundles = await readCurrentCoveragePublication(COVERAGE_DIR);
  const readInputs = coverageInputReader({
    projectRoot: PROJECT_ROOT, root: CORE_CACHE_DIR, rebuildGraph, log: console.log
  });
  const observations = [];
  for (const bundle of bundles) {
    const {standard, dimension} = bundle.manifest.inputs.selection;
    const prefix = `[${standard}/${dimension}]`;
    const errors = result.errors.length;
    const warnings = result.warnings.length;
    try {
      observations.push(await validateBundle(bundle, readInputs, result));
    } catch (error) {
      result.errors.push(error instanceof Error ? error.message : String(error));
      result.passed = false;
    }
    for (let i = errors; i < result.errors.length; i++) result.errors[i] = `${prefix} ${result.errors[i]}`;
    for (let i = warnings; i < result.warnings.length; i++) result.warnings[i] = `${prefix} ${result.warnings[i]}`;
  }
  if (result.passed) {
    for (const observation of observations) publishCoverageInputObservation(CORE_CACHE_DIR, observation);
  }
  printReport(result);
}

async function validateBundle(
  bundle: CoverageBundle,
  readInputs: ReturnType<typeof coverageInputReader>,
  result: ValidationResult
) {
  const {coverage: coverageData, tree: treeData, manifest} = bundle;
  const selection = manifest.inputs.selection;
  const {standard, dimension} = selection;
  if (!standard || !dimension) throw new Error('Missing standard or dimension in coverage inputs.');
  const canonicalTree = coverageTree(PROJECT_ROOT, {standard, dimension});
  const hierarchy = canonicalTree.hierarchy;
  if (!hierarchy) throw new Error('Missing canonical source hierarchy.');
  const selectionIssues = [
    ...coverageSelectionIssues({...bundle, tree: canonicalTree}),
    ...await coverageSpecIssues(bundle, hierarchy)
  ];
  result.errors.push(...selectionIssues);
  if (selectionIssues.length > 0) result.passed = false;
  const resolvedInputs = await readInputs({
    standard, dimension, course: selection.course,
    sourceRef: manifest.source_ref,
    sourceSha: manifest.source_sha,
    grade: selection.grade ?? undefined,
    excludeHighSchool: selection.exclude_high_school,
    knownAssetsSha256: selection.known_assets_sha256 ?? undefined
  });
  const identityIssues = coverageManifestIdentityIssues({
    projectRoot: PROJECT_ROOT,
    manifest,
    expectedInputs: resolvedInputs.inputs
  });
  result.errors.push(...identityIssues);
  if (identityIssues.length > 0) result.passed = false;
  if (manifest.schema_version === 4 && manifest.inputs && manifest.core_input_key) {
    const core = readCoverageCoreArtifact({
      root: CORE_CACHE_DIR,
      key: manifest.core_input_key,
      expectedInputs: toCoverageCoreInputIdentity(manifest.inputs)
    });
    if (!core) {
      result.errors.push(
        `Coverage core ${manifest.core_input_key} is missing from ${CORE_CACHE_DIR}.`
      );
      result.passed = false;
    } else {
      const projectedCoverage = projectCoverageData(
        core.coverage,
        manifest.generated_at,
        manifest.ontology_version
      );
      if (digestIdentity(core.tree) !== digestIdentity(treeData)) {
        result.errors.push('Coverage tree does not match its immutable core artifact.');
        result.passed = false;
      }
      if (digestIdentity(projectedCoverage) !== digestIdentity(coverageData)) {
        result.errors.push('Coverage data does not match its immutable core artifact projection.');
        result.passed = false;
      }
    }
  }
  if (manifest.channel !== 'latest' && manifest.channel !== 'preview') {
    result.errors.push(`Invalid coverage manifest channel: ${manifest.channel}`);
    result.passed = false;
  }
  if (!manifest.source_ref || !manifest.source_sha) {
    result.errors.push('Coverage manifest must include source_ref and source_sha.');
    result.passed = false;
  }
  if (manifest.generated_at !== coverageData.metadata?.generated_at) {
    result.errors.push('Coverage manifest and data generated_at values do not match.');
    result.passed = false;
  }
  if (manifest.ontology_version !== coverageData.metadata?.ontology_version) {
    result.errors.push('Coverage manifest and data ontology versions do not match.');
    result.passed = false;
  }
  if (digestIdentity(treeData) !== digestIdentity(canonicalTree)) {
    result.errors.push('Coverage tree does not match the tracked canonical standards tree.');
    result.passed = false;
  }

  // Populate rdfNodes dynamically from edugraph-ts enums
  const rdfNodes: Record<string, string> = {};
  for (const a of Object.values(Area)) {
    rdfNodes[a] = 'Area';
  }
  for (const s of Object.values(Scope)) {
    rdfNodes[s] = 'Scope';
  }
  for (const ab of Object.values(Ability)) {
    rdfNodes[ab] = 'Ability';
  }
  console.log(`[Ontology] Loaded ${Object.keys(rdfNodes).length} valid concepts from edugraph-ts.`);

  const {standardsMap} = canonicalTree;
  const leaves = selectedCoverageLeaves(hierarchy);
  console.log(`[${standard}/${dimension}] Loaded ${Object.keys(standardsMap).length} standards, including ${leaves.length} leaf nodes.`);

  const {coverage, tasks, metadata} = coverageData;

  console.log(`[Coverage] Loaded evaluations for ${Object.keys(coverage).length} standards.`);
  console.log(`[Backlog] Loaded ${tasks.length} tasks.\n`);

  const implementationStrategies = new Set(['reuse', 'expand', 'new']);
  const isModuleImplementation = (item: any) => item
    && typeof item.module === 'string'
    && item.module.trim() !== ''
    && implementationStrategies.has(item.strategy);
  const isImplementation = (item: any) => item
    && typeof item.id === 'string'
    && item.id.trim() !== ''
    && typeof item.description === 'string'
    && item.description.trim() !== ''
    && Array.isArray(item.generators)
    && item.generators.length > 0
    && item.generators.every(isModuleImplementation)
    && Array.isArray(item.views)
    && item.views.length > 0
    && item.views.every(isModuleImplementation);
  const ontologyDimensions = new Set(['Area', 'Scope', 'Ability']);
  const isOntologyChange = (item: any) => item
    && ontologyDimensions.has(item.dimension)
    && Array.isArray(item.entities)
    && item.entities.length > 0
    && item.entities.every((entity: unknown) => typeof entity === 'string' && entity.trim() !== '')
    && new Set(item.entities).size === item.entities.length;
  const isOntologyPackage = (item: any) => item
    && typeof item.id === 'string'
    && item.id.trim() !== ''
    && typeof item.description === 'string'
    && item.description.trim() !== ''
    && Array.isArray(item.changes)
    && item.changes.length > 0
    && item.changes.every(isOntologyChange)
    && new Set(item.changes.map((change: any) => change.dimension)).size === item.changes.length;

  // --- CHECK 1: metadata count matches coverage length ---
  const coverageKeys = Object.keys(coverage);
  if (coverageKeys.length !== metadata.total_leaves_scanned) {
    result.errors.push(`Metadata scanned count (${metadata.total_leaves_scanned}) does not match coverage keys length (${coverageKeys.length})`);
    result.passed = false;
  }

  // --- CHECK 2: CCSS K–8 or K–12 count diagnostic. Exact membership was checked against the selected source. ---
  if (standard === 'ccss') {
    const isHSIncluded = coverageKeys.some(id => hierarchy.nodes[id]?.applicability.stage === 'HS');
    const expectedCount = isHSIncluded ? leaves.length : leaves.filter(leaf => leaf.applicability.stage !== 'HS').length;
    if (coverageKeys.length !== expectedCount) {
      result.warnings.push(`Scanned standard count (${coverageKeys.length}) does not match the expected count (${expectedCount}). (HS included: ${isHSIncluded})`);
    }
  }

  // --- CHECK 3: Standards and Ontology Integrity inside coverage ---
  const taskLevels = standard === 'ccss' ? ['cluster'] : ['strand', 'topic'];
  for (const [id, std] of Object.entries(coverage)) {
    // A. Verify standard ID exists in the tracked canonical tree.
    if (!standardsMap[id]) {
      result.errors.push(`[Standard ID Error] Standard ID "${id}" in coverage file does not exist in the canonical standards tree`);
      result.passed = false;
    } else if (standardsMap[id].children?.length) {
      result.errors.push(`[Leaf Node Error] Standard ID "${id}" is evaluated in coverage, but it is not a leaf node (has children)`);
      result.passed = false;
    }

    // B. Verify matched ontology classes exist in RDF
    const areas = std.matched_areas || [];
    const scopes = std.matched_scopes || [];
    const abilities = std.matched_abilities || [];

    for (const area of areas) {
      if (!rdfNodes[area]) {
        result.errors.push(`[Ontology Error] Standard "${id}" maps to non-existent URI: "${area}"`);
        result.passed = false;
      } else if (rdfNodes[area] !== 'Area') {
        result.errors.push(`[Ontology Classification Error] Standard "${id}" maps to "${area}" under areas, but it is classified as ${rdfNodes[area]} in RDF`);
        result.passed = false;
      }
    }

    for (const scope of scopes) {
      if (!rdfNodes[scope]) {
        result.errors.push(`[Ontology Error] Standard "${id}" maps to non-existent URI: "${scope}"`);
        result.passed = false;
      } else if (rdfNodes[scope] !== 'Scope') {
        result.errors.push(`[Ontology Classification Error] Standard "${id}" maps to "${scope}" under scopes, but it is classified as ${rdfNodes[scope]} in RDF`);
        result.passed = false;
      }
    }

    for (const ability of abilities) {
      if (!rdfNodes[ability]) {
        result.errors.push(`[Ontology Error] Standard "${id}" maps to non-existent URI: "${ability}"`);
        result.passed = false;
      } else if (rdfNodes[ability] !== 'Ability') {
        result.errors.push(`[Ontology Classification Error] Standard "${id}" maps to "${ability}" under abilities, but it is classified as ${rdfNodes[ability]} in RDF`);
        result.passed = false;
      }
    }

    // C. Verify competencies list of flat lists and their ontology URIs
    if (std.competencies !== undefined) {
      if (!Array.isArray(std.competencies)) {
        result.errors.push(`[Competencies Error] Standard "${id}" competencies is not an array`);
        result.passed = false;
      } else {
        for (let idx = 0; idx < std.competencies.length; idx++) {
          const comp = std.competencies[idx];
          if (!Array.isArray(comp)) {
            result.errors.push(`[Competencies Error] Standard "${id}" competency at index ${idx} is not a flat list array`);
            result.passed = false;
          } else {
            for (const labelIri of comp) {
              if (typeof labelIri !== 'string' || !rdfNodes[labelIri]) {
                result.errors.push(`[Ontology Error] Standard "${id}" competency at index ${idx} references invalid ontology URI: "${labelIri}"`);
                result.passed = false;
              }
            }
          }
        }
      }
    }

    // D. Verify implementation_todos structure
    if (std.implementation_todos !== undefined) {
      if (!Array.isArray(std.implementation_todos)) {
        result.errors.push(`[Implementation Todos Error] Standard "${id}" implementation_todos is not an array`);
        result.passed = false;
      } else {
        for (let idx = 0; idx < std.implementation_todos.length; idx++) {
          const item = std.implementation_todos[idx];
          if (!item
            || typeof item.id !== 'string'
            || !Array.isArray(item.labels)
            || !isImplementation(item.implementation)) {
            result.errors.push(`[Implementation Todos Error] Standard "${id}" implementation_todo at index ${idx} is invalid`);
            result.passed = false;
          }
        }
      }
    }

    // E. Verify ontology_todos structure
    if (std.ontology_todos !== undefined) {
      if (!Array.isArray(std.ontology_todos)) {
        result.errors.push(`[Ontology Todos Error] Standard "${id}" ontology_todos is not an array`);
        result.passed = false;
      } else {
        for (let idx = 0; idx < std.ontology_todos.length; idx++) {
          const item = std.ontology_todos[idx];
          if (!item
            || typeof item.title !== 'string'
            || typeof item.description !== 'string'
            || !isOntologyPackage(item.ontology)) {
            result.errors.push(`[Ontology Todos Error] Standard "${id}" ontology_todo at index ${idx} is invalid`);
            result.passed = false;
          }
        }
      }
    }

    // F. Verify beyond_scope structure and status flags
    if (std.beyond_scope !== undefined) {
      if (!Array.isArray(std.beyond_scope)) {
        result.errors.push(`[Beyond Scope Error] Standard "${id}" beyond_scope is not an array`);
        result.passed = false;
      } else {
        for (let idx = 0; idx < std.beyond_scope.length; idx++) {
          const item = std.beyond_scope[idx];
          if (!item || typeof item.title !== 'string' || typeof item.description !== 'string') {
            result.errors.push(`[Beyond Scope Error] Standard "${id}" beyond_scope item at index ${idx} is invalid`);
            result.passed = false;
          }
        }
      }
    }

    const hasBeyondScope = Array.isArray(std.beyond_scope) && std.beyond_scope.length > 0;
    if (Boolean(std.fully_beyond_scope) && (!hasBeyondScope || (std.competencies && std.competencies.length > 0))) {
      result.errors.push(`[Beyond Scope Status Error] Standard "${id}" has an inconsistent fully_beyond_scope flag`);
      result.passed = false;
    }
    if (Boolean(std.partially_beyond_scope) && (!hasBeyondScope || Boolean(std.fully_beyond_scope))) {
      result.errors.push(`[Beyond Scope Status Error] Standard "${id}" has an inconsistent partially_beyond_scope flag`);
      result.passed = false;
    }

    // G. Verify cluster_id exists in the tracked canonical tree.
    const clusterId = std.cluster_id;
    if (clusterId && clusterId !== 'Other') {
      if (!standardsMap[clusterId]) {
        result.errors.push(`[Cluster ID Error] Standard "${id}" references non-existent cluster ID "${clusterId}"`);
        result.passed = false;
      } else if (!taskLevels.includes(standardsMap[clusterId].level.toLowerCase())) {
        result.warnings.push(`[Cluster Level Warning] Standard "${id}" references cluster "${clusterId}", but its canonical-tree level is "${standardsMap[clusterId].level}"`);
      }
    }
  }

  // --- CHECK 4: Tasks referential integrity and coverage ---
  const taskStandardIds = new Set<string>();
  const taskIds = new Set<string>();
  const taskImplementationIds = new Set<string>();
  const taskOntologyIds = new Set<string>();
  const coverageImplementationIds = new Set<string>(Object.values(coverage)
    .flatMap((entry: any) => entry.implementation_todos || [])
    .map((todo: any) => todo.implementation?.id)
    .filter((id: unknown): id is string => typeof id === 'string'));
  const coverageOntologyIds = new Set<string>(Object.values(coverage)
    .flatMap((entry: any) => entry.ontology_todos || [])
    .map((todo: any) => todo.ontology?.id)
    .filter((id: unknown): id is string => typeof id === 'string'));

  for (const task of tasks) {
    // A. Check duplicate task IDs
    if (taskIds.has(task.id)) {
      result.errors.push(`[Task ID Error] Duplicate Task ID found: "${task.id}"`);
      result.passed = false;
    }
    taskIds.add(task.id);

    if (task.implementation !== undefined && !isImplementation(task.implementation)) {
      result.errors.push(`[Task Implementation Error] Task "${task.id}" has an invalid implementation definition`);
      result.passed = false;
    } else if (task.implementation) {
      taskImplementationIds.add(task.implementation.id);
    }
    if (task.ontology !== undefined && !isOntologyPackage(task.ontology)) {
      result.errors.push(`[Task Ontology Error] Task "${task.id}" has an invalid ontology package`);
      result.passed = false;
    } else if (task.ontology) {
      if (taskOntologyIds.has(task.ontology.id)) {
        result.errors.push(`[Task Ontology Error] Ontology package "${task.ontology.id}" has multiple backlog tasks`);
        result.passed = false;
      }
      taskOntologyIds.add(task.ontology.id);
    }
    if (task.type === 'ONTOLOGY_EXTENSION' && !task.ontology) {
      result.errors.push(`[Task Ontology Error] Ontology task "${task.id}" must reference an ontology package`);
      result.passed = false;
    }
    if (task.ontology && task.type !== 'ONTOLOGY_EXTENSION') {
      result.errors.push(`[Task Ontology Error] Task "${task.id}" references an ontology package but is not an ONTOLOGY_EXTENSION task`);
      result.passed = false;
    }

    // B. Check standard IDs in task
    const affectedStds = task.standards || [];
    if (affectedStds.length === 0) {
      result.warnings.push(`[Task Warning] Task "${task.id}" has an empty standards list`);
    }

    for (const stdId of affectedStds) {
      taskStandardIds.add(stdId);

      // Verify standard exists in coverage map
      const covEntry = coverage[stdId];
      if (!covEntry) {
        result.errors.push(`[Task Standard Error] Task "${task.id}" references standard "${stdId}" which does not exist in the coverage map`);
        result.passed = false;
        continue;
      }

      // Verify task type matches the standard's coverage status
      if (task.type === 'ONTOLOGY_EXTENSION' && covEntry.ontology_covered && (!covEntry.ontology_todos || covEntry.ontology_todos.length === 0)) {
        result.errors.push(`[Task Logic Error] Standard "${stdId}" is included in ONTOLOGY_EXTENSION task "${task.id}", but is marked as ontology_covered: true with no ontology_todos`);
        result.passed = false;
      }
      if (task.type === 'DATASET_ENRICHMENT'
        && covEntry.dataset_covered
        && (!covEntry.implementation_todos || covEntry.implementation_todos.length === 0)) {
        result.errors.push(`[Task Logic Error] Standard "${stdId}" is included in DATASET_ENRICHMENT task "${task.id}", but is marked as dataset_covered with no implementation_todos`);
        result.passed = false;
      }
      if (task.implementation
        && !covEntry.implementation_todos?.some(todo => todo.implementation?.id === task.implementation?.id)) {
        result.errors.push(`[Task Implementation Error] Task "${task.id}" assigns implementation "${task.implementation.id}" to unrelated standard "${stdId}"`);
        result.passed = false;
      }
      if (task.ontology
        && !covEntry.ontology_todos?.some(todo => todo.ontology?.id === task.ontology?.id)) {
        result.errors.push(`[Task Ontology Error] Task "${task.id}" assigns ontology package "${task.ontology.id}" to unrelated standard "${stdId}"`);
        result.passed = false;
      }
      if (covEntry.fully_beyond_scope) {
        result.errors.push(`[Task Logic Error] Fully beyond-scope standard "${stdId}" must not appear in backlog task "${task.id}"`);
        result.passed = false;
      }
    }
  }

  for (const implementationId of coverageImplementationIds) {
    if (!taskImplementationIds.has(implementationId)) {
      result.errors.push(`[Orphaned Implementation Error] Implementation "${implementationId}" has no package-level backlog task`);
      result.passed = false;
    }
  }
  for (const ontologyId of coverageOntologyIds) {
    if (!taskOntologyIds.has(ontologyId)) {
      result.errors.push(`[Orphaned Ontology Error] Ontology package "${ontologyId}" has no package-level backlog task`);
      result.passed = false;
    }
  }

  // --- CHECK 5: Orphaning check (Are all uncovered standards assigned to a task?) ---
  for (const [id, std] of Object.entries(coverage)) {
    if (std.fully_beyond_scope) continue;
    if (!std.ontology_covered || (std.ontology_todos && std.ontology_todos.length > 0)) {
      if (!taskStandardIds.has(id)) {
        result.errors.push(`[Orphaned Standard Error] Standard "${id}" is missing ontology coverage (or has pending ontology tasks) but has no associated task in the backlog`);
        result.passed = false;
      }
    } else if (!std.dataset_covered) {
      if (!taskStandardIds.has(id)) {
        result.errors.push(`[Orphaned Standard Error] Standard "${id}" is missing dataset coverage but has no associated task in the backlog`);
        result.passed = false;
      }
    }
  }

  return resolvedInputs.observation;
}

function printReport(result: ValidationResult) {
  console.log('=== Validation Report ===');
  if (result.errors.length > 0) {
    console.log(`❌ FAILED with ${result.errors.length} errors:`);
    result.errors.forEach(e => console.log(`  - ${e}`));
  } else {
    console.log('✅ ALL CRITICAL CHECKS PASSED SUCCESSFULLY!');
  }

  if (result.warnings.length > 0) {
    console.log(`\n⚠️  ${result.warnings.length} Warnings:`);
    result.warnings.forEach(w => console.log(`  - ${w}`));
  }

  console.log('\n=========================');
  process.exit(result.passed ? 0 : 1);
}

runValidation().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
