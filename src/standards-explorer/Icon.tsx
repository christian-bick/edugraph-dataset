const search = 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6';
const circle = 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0Z';

const paths = {
    'arrow-left': 'M20 12H4m7-7-7 7 7 7',
    'arrow-right': 'M4 12h16m-7-7 7 7-7 7',
    'arrows-rotate': 'M21 4v5h-5M3 20v-5h5M4 9a8.5 8.5 0 0 1 14-3l3 3M3 15l3 3a8.5 8.5 0 0 0 14-3',
    ban: circle + 'M5.5 5.5l13 13',
    'book-open': 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    check: 'm4 12 5 5L20 6',
    'check-check': 'm2 12 5 5L15 7m-3 8 2 2 8-10',
    'chevron-down': 'm5 9 7 7 7-7',
    'chevron-left': 'm15 5-7 7 7 7',
    'chevron-right': 'm9 5 7 7-7 7',
    'circle-check': circle + 'M8 12l3 3 5-6',
    'circle-half-stroke': circle + 'M12 3v18',
    'circle-xmark': circle + 'M9 9l6 6m0-6-6 6',
    copy: 'M15 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2ZM8 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2',
    expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    'external-link': 'M14 3h7v7m0-7L10 14M9 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
    eye: 'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    filter: 'M2 4h20l-8 9v6l-4 2v-8Z',
    folder: 'M4 5h5l2 2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
    gear: 'M10 2h4l.7 2.8 2.2 1.3 2.8-.8 2 3.4-2.1 2v2.6l2.1 2-2 3.4-2.8-.8-2.2 1.3L14 22h-4l-.7-2.8-2.2-1.3-2.8.8-2-3.4 2.1-2v-2.6l-2.1-2 2-3.4 2.8.8 2.2-1.3ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
    grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
    hash: 'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
    'hourglass-half': 'M5 3h14M5 21h14M6 3v3c0 3 5 4 5 6s-5 3-5 6v3m12 0v-3c0-3-5-4-5-6s5-3 5-6V3M7 7h10',
    image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 17l5-5 4 4 5-6 4 4M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
    info: circle + 'M12 8v.1M11 12h1v4h1',
    layers: 'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
    'list-check': 'M3 6l1.5 1.5L8 4M11 6h10M3 12l1.5 1.5L8 10m3 2h10M3 18l1.5 1.5L8 16m3 2h10',
    'magnifying-glass': search,
    menu: 'M3 5h18M3 12h18M3 19h18',
    'panel-right': 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM15 4v16',
    school: 'M2 9l10-6 10 6-10 6ZM6 12v5q6 5 12 0v-5m4-3v7',
    search,
    sitemap: 'M9 3h6v5H9ZM2 16h6v5H2Zm14 0h6v5h-6ZM12 8v4M5 16v-4h14v4',
    'triangle-exclamation': 'M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3ZM12 9v4m0 3.5v.1',
    xmark: 'M5 5l14 14m0-14L5 19',
};

export type IconName = keyof typeof paths;

interface IconProps {
    name: IconName;
    className?: string;
    size?: number | string;
}

export function Icon({ name, className = '', size = '1em' }: IconProps) {
    return (
        <svg
            aria-hidden="true"
            className={`inline-block shrink-0 align-middle ${className}`}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d={paths[name]} />
        </svg>
    );
}
