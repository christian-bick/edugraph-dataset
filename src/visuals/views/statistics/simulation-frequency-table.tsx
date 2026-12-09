export function SimulatedFrequencies({label, entries}: {label: string; entries: readonly (readonly [string, number])[]}) {
    return (
        <table className="w-full border-collapse text-center text-sm">
            <tbody>
                <tr>
                    <th scope="row" className="border border-slate-400 bg-slate-100 p-1 text-left">
                        {label}
                    </th>
                    {entries.map(([value]) => (
                        <td className="border border-slate-400 p-1" key={value}>
                            {value}
                        </td>
                    ))}
                </tr>
                <tr>
                    <th scope="row" className="border border-slate-400 bg-slate-100 p-1 text-left">
                        Runs
                    </th>
                    {entries.map(([value, count]) => (
                        <td className="border border-slate-400 p-1" key={value}>
                            {count}
                        </td>
                    ))}
                </tr>
            </tbody>
        </table>
    );
}
