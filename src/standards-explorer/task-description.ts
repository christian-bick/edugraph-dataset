interface TaskDescriptionItem {
    id: string;
    description: string;
}

export function splitTaskDescription(description: string): {
    summary: string;
    detailLabel?: string;
    details: TaskDescriptionItem[];
} {
    const sections = [
        { marker: '\nTargets:\n', label: 'Targets' },
        { marker: ' Details:\n', label: 'Details' },
    ];
    const section = sections.find(candidate => description.includes(candidate.marker));
    if (!section) return { summary: description, details: [] };

    const [summary, detailText = ''] = description.split(section.marker, 2);
    const details = detailText
        .split('\n')
        .map(line => line.replace(/^\s*-\s*/, '').trim())
        .filter(Boolean)
        .map(line => {
            const separator = line.indexOf(':');
            return separator === -1
                ? { id: line, description: '' }
                : { id: line.slice(0, separator).trim(), description: line.slice(separator + 1).trim() };
        });

    return { summary: summary.trim(), detailLabel: section.label, details };
}
