import {existsSync, readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {Area, Scope, Ability} from 'edugraph-ts';
import {capabilitySatisfies} from '../lib/ontology.ts';
import {extractSchemaLabels} from '../lib/utils.ts';
import {findLeafModules} from '../lib/module-resolver.ts';

export interface LabelUsageIssue {
    file: string;
    type: 'generator' | 'view';
    used: string;
    supported: string[];
    usedEnum: string;
}

const enums = {Area, Scope, Ability};
const camelCase = (value: string) => value.replace(/-([a-z])/g, match => match[1].toUpperCase());

function getEnumString(reference: string): string | null {
    const [prefix, key] = reference.split('.');
    const target = enums[prefix as keyof typeof enums] as Record<string, string> | undefined;
    return target?.[key] || null;
}

/** Audit implementation label references without reading command-line state. */
export async function runLabelCheck(
    projectRoot: string,
    output: Pick<Console, 'log' | 'error'>,
): Promise<LabelUsageIssue[]> {
    const issues: LabelUsageIssue[] = [];
    const checkDirectory = async (directory: string, type: LabelUsageIssue['type']) => {
        for (const module of findLeafModules(directory)) {
            const targetPath = join(module.absolutePath, type === 'generator' ? 'generator.ts' : 'view.tsx');
            const specPath = join(module.absolutePath, 'spec.ts');
            if (!existsSync(targetPath) || !existsSync(specPath)) continue;
            const references = [...new Set(readFileSync(targetPath, 'utf8').match(/(Area|Scope|Ability)\.[A-Za-z0-9]+/g) || [])];
            if (!references.length) continue;
            try {
                const specModule = await import(pathToFileURL(specPath).href);
                const prefix = camelCase(module.id[0].toUpperCase() + module.id.slice(1));
                const schema = specModule[`${prefix}${type === 'generator' ? 'Generator' : 'View'}Schema`];
                const generalLabels = Array.from(new Set<string>([
                    ...(specModule.spec?.generalLabels || []),
                    ...(schema ? extractSchemaLabels(schema) : []),
                ]));
                for (const usedEnum of references) {
                    const used = getEnumString(usedEnum);
                    if (used && !generalLabels.some(supported => capabilitySatisfies(supported, used))) {
                        issues.push({file: targetPath, type, usedEnum, used, supported: generalLabels});
                    }
                }
            } catch (error) {
                output.error(`Error loading spec ${specPath}:`, error);
            }
        }
    };
    await checkDirectory(resolve(projectRoot, 'src/generators'), 'generator');
    await checkDirectory(resolve(projectRoot, 'src/visuals/views'), 'view');
    output.log(issues.length > 0 ? JSON.stringify(issues, null, 2) : 'ALL GOOD');
    return issues;
}
