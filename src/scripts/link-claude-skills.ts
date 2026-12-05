// Run by the SessionStart hook in .claude/settings.json. Standard output becomes session context,
// so it stays silent when nothing changed. A failure is reported but never blocks the session.
import {fileURLToPath} from 'node:url';
import {linkClaudeSkills} from '../lib/claude-skills-link.ts';

try {
    const {action, message} = linkClaudeSkills(fileURLToPath(new URL('../../', import.meta.url)));
    if (message) (action === 'create' || action === 'replace' ? console.log : console.error)(message);
} catch (error) {
    console.error(`Could not link .claude/skills: ${error instanceof Error ? error.message : String(error)}`);
}
