const paths = {
	add: 'M12 5v14 M5 12h14',
	rename: 'M4 20l4-1L20 7l-3-3L5 16z M14 7l3 3',
	undo: 'M9 5l-6 6 6 6 M4 11h10a6 6 0 0 1 6 6v2',
	redo: 'M15 5l6 6-6 6 M20 11H10a6 6 0 0 0-6 6v2',
	tools: 'M3 7h8m4 0h6M3 17h3m4 0h11 M15 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M10 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
	focus: 'M9 4H4v5 M15 4h5v5 M9 20H4v-5 M15 20h5v-5',
	exit: 'M4 9h5V4 M20 9h-5V4 M4 15h5v5 M20 15h-5v5',
	notes: 'M5 3h14v12l-6 6H5z M13 21v-6h6 M8 8h8 M8 11h5',
	single: 'M3 8h18v8H3z M6 4h12 M6 20h12',
	keys: 'M2 5h20v14H2z M6 9h.1 M10 9h.1 M14 9h.1 M18 9h.1 M6 12h.1 M10 12h.1 M14 12h.1 M18 12h.1 M8 15h8',
}
export function Icon({ name }: { name: keyof typeof paths }) {
	return (
		<svg
			width="17"
			height="17"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={paths[name]} />
		</svg>
	)
}
