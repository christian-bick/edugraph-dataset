// Source ownership for docs/harness/module-dependencies.md. Paths are relative to the repository.
// The first matching role wins. An edge must be granted by its importer's row.
export const importFormRules = {
    noJsdocTypeImport: true,
    noLiteralUrlImport: true,
};

// Explicit .js imports in TypeScript and extensionless imports name the same authored module.
const modulePath = name => new RegExp('^' + name + '(?:\\.[cm]?[jt]sx?)?$');
const library = names => modulePath('src/lib/(?:' + names.join('|') + ')');
const flatGenerators = ['comparison', 'ordering', 'time-elapsed', 'time-interval-arithmetic', 'time', 'writing'];
const generatorDirectory = 'src/generators/(?:' + flatGenerators.join('|') + '|[^/]+/[^/]+)';

export const moduleRoles = [
    {name: 'generated', test: /^(?:(?:out|temp|coverage|dist|dist-ssr|src\/temp|src\/coverage|public\/dataset|public\/coverage\/(?:latest|preview))(?:\/|$)|public\/coverage\/(?:ccss-coverage|coverage-manifest)\.json$)/},
    // Colocated CLI tests may use the test runner; incoming imports of any script path remain forbidden.
    {name: 'script', importerRole: 'test', test: /^(?:src\/)?scripts\/.+\.test(?:\.[cm]?[jt]sx?)?$/},
    {name: 'script', test: /^(?:src\/)?scripts(?:\/|$)/},
    {name: 'test', test: /(?:^|\/)(?:test|tests|__tests__|fixtures)\/|\.test(?:\.[cm]?[jt]sx?)?$|(?:^|[/.\-])(?:fixtures|test-helpers)(?:\.[cm]?[jt]sx?)?$/},
    {name: 'asset', test: /^(?:public\/.+|src\/(?:(?:visuals|standards-explorer)\/.+|[^/]+))\.(?:css|scss|svg|png|jpe?g|webp|woff2?)$/},
    {name: 'explorerContract', test: modulePath('src/standards-explorer/types')},
    {name: 'explorer', test: /^src\/standards-explorer\//},
    {name: 'contract', test: /^src\/types\//},
    {name: 'validation', test: /^src\/validation\//},
    {name: 'target', test: /^src\/spec\//},

    // A public module's own imports are checked too. Browser and authoring APIs cannot
    // re-export private harness services or acquire Node dependencies through another API.
    {name: 'schemaApi', test: library(['ontology', 'resolvers', 'static-resolvers'])},
    {name: 'randomApi', test: library(['random', 'weighted-choice'])},
    {name: 'notationApi', test: library(['whole-number-notation'])},
    {name: 'generationApi', test: library(['errors', 'fraction-claims'])},
    {name: 'rangeApi', test: library(['canonical-numeric-range', 'canonical-range-labels'])},
    {name: 'specApi', test: library(['weighted-profiles', 'target-policies'])},
    {name: 'targetApi', test: library(['dataset-permutation-builder', 'target-range-variants'])},
    {name: 'explorerApi', test: library(['asset-index-reader'])},
    {name: 'assetIndexProducer', test: library(['asset-index'])},
    {name: 'schemaKey', test: library(['schema-resolution-key'])},
    {name: 'labelSetIdentity', test: library(['label-set-identity'])},
    {name: 'annotationProjection', test: library(['final-annotations'])},
    {name: 'compatibilityError', test: library(['compatibility-errors'])},
    {name: 'rowMetadata', test: library(['dataset-metadata'])},
    {name: 'harness', test: /^src\/lib\//},

    {name: 'generatorSpec', test: modulePath('src/generators/.+/spec')},
    {name: 'generator', test: modulePath('src/generators/.+/generator')},
    // Leaf helpers are private to the module. Category-level math can be shared by sibling generators.
    {name: 'generatorPrivate', test: new RegExp('^' + generatorDirectory + '/')},
    {name: 'generatorHelper', test: /^src\/generators\//},
    {name: 'viewSpec', test: modulePath('src/visuals/views/.+/spec')},
    {name: 'view', test: modulePath('src/visuals/views/.+/view')},
    {name: 'viewPrivateComponent', test: /^src\/visuals\/views\/[^/]+\/[^/]+\/.+\.[jt]sx$/},
    {name: 'visualComponent', test: /^src\/visuals\/(?:components\/|.*\.[jt]sx$)/},
    {name: 'viewPrivate', test: /^src\/visuals\/views\/[^/]+\/[^/]+\//},
    {name: 'visualHelper', test: /^src\/visuals\//},
    {name: 'tooling', test: /^(?:lint\/|tools\/|\.github\/|[^/]+\.config(?:\.[^/]+)*\.[cm]?[jt]s$)/},
    {name: 'unclassified', test: /.*/},
];

export const packageRoles = [
    {name: 'ontology', test: /^edugraph-ts(?:\/(?:core|generated))?$/},
    {name: 'react', test: /^(?:react|react-dom)(?:\/|$)/},
    {name: 'state', test: /^zustand(?:\/|$)/},
    {name: 'node', test: /^(?:node:|(?:assert|async_hooks|buffer|child_process|cluster|console|constants|crypto|dgram|diagnostics_channel|dns|domain|events|fs|http|http2|https|inspector|module|net|os|path|perf_hooks|process|punycode|querystring|readline|repl|stream|string_decoder|sys|timers|tls|trace_events|tty|url|util|v8|vm|wasi|worker_threads|zlib)(?:\/|$))/},
    {name: 'harnessPackage', test: /^(?:(?:@google\/genai|dotenv|playwright|typescript)(?:\/|$)|edugraph-ts\/package\.json$)/},
    {name: 'toolPackage', test: /^(?:vite|vitest\/config|@vitejs\/plugin-react|@tailwindcss\/vite|@biomejs\/runtime\/plugin)(?:\/|$)/},
    {name: 'testPackage', test: /^vitest(?:\/|$)/},
    {name: 'external', test: /.*/},
];

export const forbiddenTargets = [
    {role: 'script', message: 'Imports script {target}. Invoke the command or move the shared operation to src/lib/.'},
    {role: 'test', exceptFrom: ['test'], message: 'Production code cannot import test code or fixtures: {target}.'},
    {role: 'generated', message: 'Read generated artifacts through their data contracts instead of importing {target}.'},
];

const contracts = ['contract', 'ontology'];
const publicLibraries = ['schemaApi', 'randomApi', 'notationApi', 'generationApi', 'rangeApi', 'specApi', 'targetApi', 'explorerApi'];
const libraryInternals = ['schemaKey', 'labelSetIdentity', 'annotationProjection', 'compatibilityError', 'rowMetadata'];
const services = [...contracts, ...publicLibraries, ...libraryInternals, 'assetIndexProducer', 'harness', 'validation', 'node', 'harnessPackage'];
const declarations = [...contracts, 'schemaApi', 'randomApi', 'rangeApi'];
const generatorHelpers = [...declarations, 'notationApi', 'generationApi', 'generatorHelper', 'generatorPrivate'];
const visualHelpers = [...declarations, 'notationApi', 'visualHelper', 'viewPrivate'];

export const allowedDependencies = {
    script: services,
    tooling: [...services, 'tooling', 'toolPackage'],
    harness: services,
    contract: contracts,
    validation: [...contracts, 'validation'],
    target: [...contracts, 'target', 'targetApi'],
    targetApi: [...contracts, 'targetApi', 'labelSetIdentity'],
    schemaApi: [...contracts, 'schemaApi', 'schemaKey'],
    randomApi: [...contracts, 'randomApi'],
    notationApi: contracts,
    generationApi: [...contracts, 'annotationProjection'],
    rangeApi: [...contracts, 'rangeApi', 'schemaApi'],
    specApi: [...contracts, 'schemaApi', 'compatibilityError'],
    explorerApi: ['contract', 'labelSetIdentity'],
    assetIndexProducer: [...contracts, 'schemaApi', 'annotationProjection', 'rowMetadata', 'labelSetIdentity', 'explorerApi'],
    schemaKey: contracts,
    labelSetIdentity: contracts,
    compatibilityError: contracts,
    annotationProjection: [...contracts, 'schemaApi'],
    rowMetadata: contracts,
    generatorSpec: [...declarations, 'specApi', 'generatorPrivate', 'generatorHelper', 'generatorSpec'],
    generator: [...generatorHelpers, 'generatorSpec'],
    generatorPrivate: [...generatorHelpers, 'generatorSpec'],
    generatorHelper: generatorHelpers,
    viewSpec: [...declarations, 'specApi', 'visualHelper', 'viewPrivate', 'viewSpec'],
    view: [...visualHelpers, 'visualComponent', 'viewPrivateComponent', 'viewSpec', 'view', 'react', 'asset'],
    viewPrivateComponent: [...visualHelpers, 'visualComponent', 'viewPrivateComponent', 'viewSpec', 'react', 'asset'],
    visualComponent: [...visualHelpers, 'visualComponent', 'viewPrivateComponent', 'viewSpec', 'react', 'asset'],
    viewPrivate: [...visualHelpers, 'viewSpec'],
    visualHelper: visualHelpers,
    explorerContract: contracts,
    explorer: ['explorer', 'explorerContract', 'explorerApi', 'contract', 'react', 'state', 'asset'],
    // Tests exercise units, adapters and fixtures together. The global command/artifact boundaries still apply.
    test: [...moduleRoles, ...packageRoles].map(row => row.name),
    unclassified: [],
};

// Data producers share the published explorer types. A runtime edge would also load its implementation.
export const typeOnlyDependencies = {
    harness: ['explorerContract'],
    script: ['explorerContract'],
    tooling: ['explorerContract'],
};

// A renderer-free module must identify the helper source. An extensionless import or
// a TypeScript .js spelling could also resolve to a React component in a .tsx file.
export const explicitDependencyPaths = [
    {from: ['viewSpec', 'visualHelper', 'viewPrivate'], to: ['visualHelper', 'viewPrivate'],
        path: /\.(?:ts|[cm][jt]s)$/, message: 'Use an explicit helper source extension so the declaration cannot resolve to a renderer.'},
];

// Generators have six top-level modules alongside the category/leaf layout. A helper may be
// nested within its leaf. Category-level helpers have no private leaf of their own.
const generatorOwner = new RegExp('^(' + generatorDirectory + ')/');
const viewOwner = /^(src\/visuals\/views\/[^/]+\/[^/]+)\//;
export const sameOwnerDependencies = [
    {from: ['generator', 'generatorSpec', 'generatorPrivate', 'generatorHelper'], to: ['generatorSpec', 'generatorPrivate'], owner: generatorOwner},
    {from: ['view', 'viewSpec', 'viewPrivate', 'viewPrivateComponent', 'visualHelper', 'visualComponent'],
        to: ['viewSpec', 'view', 'viewPrivate', 'viewPrivateComponent'], owner: viewOwner},
];
