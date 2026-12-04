import {fileURLToPath} from 'node:url';
import {defineConfig, includeIgnoreFile} from 'eslint/config';
import tsParser from '@typescript-eslint/parser';
import {noScriptImports, SCRIPT_IMPORT_GLOB} from './src/lib/eslint/no-script-imports.ts';

export default defineConfig([
    includeIgnoreFile(fileURLToPath(new URL('./.gitignore', import.meta.url))),
    {
        name: 'edugraph/module-dependencies',
        files: [SCRIPT_IMPORT_GLOB],
        settings: {'edugraph/repositoryRoot': import.meta.dirname},
        linterOptions: {noInlineConfig: true},
        languageOptions: {parser: tsParser, parserOptions: {jsDocParsingMode: 'all'}},
        plugins: {edugraph: {rules: {'no-script-imports': noScriptImports}}},
        rules: {'edugraph/no-script-imports': 'error'},
    },
]);
