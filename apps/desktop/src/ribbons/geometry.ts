// Layout only. The client never assigns ranks to the underlying sequence.
export const gap = 4

export function span(width: number, size: number, count: number, focus: number) {
	const pitch = size + gap
	const visible = Math.min(16, Math.max(1, Math.floor((width + gap) / pitch)))
	const start = Math.min(
		Math.max(0, count - visible),
		Math.max(0, focus - Math.floor(visible / 2)),
	)
	const from = Math.max(0, start - 2)
	return {
		from,
		to: Math.min(count, start + visible + 2),
		shift:
			Math.floor((width - Math.min(count, visible) * pitch + gap) / 2) +
			(from - start) * pitch,
		start,
		visible,
	}
}
