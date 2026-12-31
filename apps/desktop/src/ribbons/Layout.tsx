import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { gap } from './geometry'
import type { Lane } from '../context/navigation'

const formats = {
	photo: { aspect: 1, columns: 6, minWidth: 120, minHeight: 70 },
	poster: { aspect: 540 / 278, columns: 4, minWidth: 120, minHeight: 70 },
	transcript: { aspect: 1.4, columns: 4, minWidth: 170, minHeight: 136 },
}

// Fit the contact sheet to the space left by the toolbars. Keep all lanes
// at one scale, even while the focused card moves between them.
export function Layout({
	format,
	lanes,
	zoom,
	quiet,
	children,
}: {
	format: keyof typeof formats
	lanes: Lane[]
	zoom: number
	quiet: boolean
	children: (size: number) => ReactNode
}) {
	const sheet = useRef<HTMLDivElement>(null)
	const [bounds, setBounds] = useState({ width: 1180, height: 700 })
	useLayoutEffect(() => {
		const board = sheet.current!.parentElement!
		if (typeof ResizeObserver === 'undefined') return
		const observer = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect
			setBounds({ width, height })
		})
		observer.observe(board)
		return () => observer.disconnect()
	}, [])
	const filled = lanes.filter((l) => l.total)
	const rows = Math.max(1, filled.length)
	const { aspect, columns: maxColumns, minWidth, minHeight } = formats[format]
	const limit = lanes.length === 1 ? 3 : maxColumns
	const columns = Math.min(
		limit,
		Math.max(
			1,
			lanes.reduce((sum, l) => sum + l.total, 0),
		),
	)
	const compact = bounds.width < 930
	const gutter = quiet || compact ? 16 : 94
	const header = compact && !quiet ? 27 : 0
	const empty = quiet ? 0 : lanes.length - filled.length
	// The sheet has 12px above, below and between lanes. Empty lanes
	// retain their label but take no space in the distraction-free view.
	const spacing = 12
	const vacant = compact ? header + 30 : 36
	const h =
		(bounds.height - spacing - empty * (vacant + spacing)) / rows - header - spacing - gap * 2
	const w = (bounds.width - gutter * 2 - (columns + 1) * gap) / columns
	const size = Math.floor(
		Math.max(minWidth, Math.min(540, (Math.min(w, h * aspect) * zoom) / 100)),
	)
	const height = Math.round(Math.max(minHeight, size / aspect))
	return (
		<div
			ref={sheet}
			className={'lanes' + (compact ? ' compact' : '')}
			style={
				{
					'--cell-gap': gap + 'px',
					'--gutter': gutter + 'px',
					'--cell-height': height + 'px',
				} as React.CSSProperties
			}
		>
			{children(size)}
		</div>
	)
}
