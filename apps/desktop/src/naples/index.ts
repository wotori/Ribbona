// Offline study. Frame order and edits are illustrative. See THIRD_PARTY_NOTICES.md.
const sequence = [
	[30, 'Во дворе'],
	[31, 'Переход'],
	[44, 'Тележка'],
	[43, 'Газеты'],
	[52, 'За работой'],
	[34, 'Пять мальчиков'],
	[51, 'Бельё'],
	[33, 'Фрукты'],
	[37, 'Брат и сестра'],
	[53, 'Платок'],
	[45, 'Уличная игра'],
	[47, 'У воды'],
	[32, 'На улице'],
] as const

export const naples = {
	title: 'Неаполь, 1944',
	items: sequence.map(([frame, title], index) => ({
		id: String(index + 1).padStart(2, '0'),
		title,
		frame,
	})),
	selections: {
		street: [0, 2, 1, 0, 1, 1, 0, 1, 2, 0, 1, 0, 0],
		portraits: [0, 0, 0, 1, 0, 2, 1, 1, 2, 1, 0, 0, 1],
	},
}
