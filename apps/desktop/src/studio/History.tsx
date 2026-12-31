import { useEffect, useState } from 'react'
import { api, compare, message, type Draft, type NodeInfo } from './model'
import { Thumbnail } from '../import/Thumbnail'
function Info({ node, session, zoom }: { node: NodeInfo; session: string; zoom: number }) {
	const asset = node.graph.nodes[0],
		run = node.run
	const slot = run?.slots.find((s) => s.item === asset.item)
	const request = run?.snapshot.request
	return (
		<article>
			<h3>
				{asset.title} · {run ? 'Серия ' + run.label : 'Исходник'}
			</h3>
			<div className="still" style={{ height: zoom }}>
				{asset.available ? (
					<Thumbnail session={session} item={asset.item} />
				) : (
					<p>Оригинал недоступен</p>
				)}
			</div>
			{run && (
				<>
					<small>
						Бриф B{run.snapshot.brief.id} · {request?.model} · {request?.params.aspect}{' '}
						· ×{request?.params.count}
					</small>
					<pre>{request?.prompt}</pre>
					<small>
						Фактическая модель · {slot?.actual?.model ?? 'неизвестно'} · seed{' '}
						{slot?.actual?.seed ?? 'неизвестен'}
						{run.snapshot.schema === 2 && (
							<> · Расход {slot?.actual?.credits ?? 'неизвестен'} test-credit</>
						)}
					</small>
					{slot?.actual?.adjusted_prompt && <pre>{slot.actual.adjusted_prompt}</pre>}
					<p>Что сохранить · {run.snapshot.draft.keep || '—'}</p>
					{run.snapshot.draft.refs.map((r, i) => (
						<div key={i}>
							{i + 1} · {r.role} · {r.attach ? 'PNG' : 'идея'} {r.note}
						</div>
					))}
				</>
			)}
		</article>
	)
}
export function History({
	session,
	start,
	fromTrace,
	back,
	branch,
	draft,
	reveal,
}: {
	session: string
	start: NodeInfo
	fromTrace: boolean
	back: () => void
	branch: (node: NodeInfo) => void
	draft: Draft
	reveal: (item: string, run: string) => void
}) {
	const [node, setNode] = useState(start)
	const [zoom, setZoom] = useState(290)
	const [pending, setPending] = useState(false)
	const [error, setError] = useState('')
	const other = node.graph.nodes[0]
	const locked = (node.run?.snapshot.draft ?? draft).pins.includes('refs')
	const [replace, allow] = useState(false)
	const comparing = start.graph.nodes[0].item !== other.item
	const [peer, setPeer] = useState<NodeInfo>()
	const left = peer ?? start
	const changed = left.run && node.run ? compare(left.run.snapshot, node.run.snapshot) : []
	useEffect(() => {
		setNode(start)
		setPeer(undefined)
	}, [start])
	useEffect(() => allow(false), [other.item])
	async function open(item: string) {
		setPending(true)
		setError('')
		try {
			setNode(await api<NodeInfo>(session, 'node', { item }))
		} catch (e) {
			setError(message(e))
		} finally {
			setPending(false)
		}
	}
	return (
		<div className="history">
			<div className="spread">
				<button onClick={back}>{fromTrace ? 'К редактору' : '← Вернуться к лентам'}</button>
				<label>
					Масштаб сравнения{' '}
					<input
						type="range"
						min={150}
						max={640}
						value={zoom}
						onChange={(e) => setZoom(Number(e.target.value))}
					/>
				</label>
				<button disabled={pending} onClick={() => setPeer(node)}>
					Закрепить для сравнения
				</button>
				{node.run && (
					<button
						disabled={pending}
						onClick={() => node.run && reveal(other.item, node.run.id)}
					>
						Серия {node.run.label} в лентах ↗
					</button>
				)}
				{locked && (
					<label>
						<input
							type="checkbox"
							checked={replace}
							onChange={(e) => allow(e.target.checked)}
						/>{' '}
						Заменить закреплённые референсы этим кадром только в новой ветке
					</label>
				)}
				<button
					className="primary"
					disabled={pending || !other.available || !other.image || (locked && !replace)}
					onClick={() => branch(node)}
				>
					Начать ветку отсюда
				</button>
			</div>
			{error && <p role="alert">{error}</p>}
			<div className="links">
				{comparing && (
					<button disabled={pending} onClick={() => setNode(start)}>
						К выбранной работе
					</button>
				)}
				{node.graph.more && <small>Показана часть ближайших связей</small>}
			</div>
			<div className="lineage" aria-label="Связи кадра">
				{(['parents', 'current', 'children'] as const).map((side) => {
					if (side === 'current')
						return (
							<div key={side} className="lineage-current">
								{other.available && other.image && (
									<Thumbnail
										key={other.item}
										item={other.item}
										session={session}
									/>
								)}
								<b>{other.title}</b>
							</div>
						)
					const parent = side === 'parents'
					const links = node.graph.links.filter(
						(link) => (link.child === other.item) === parent,
					)
					return (
						<div key={side} className={'lineage-side ' + side}>
							{!links.length && (
								<small>{parent ? 'Без источников' : 'Нет продолжений'}</small>
							)}
							{links.map((link) => {
								const target = parent ? link.parent : link.child
								const a = node.graph.nodes.find((n) => n.item === target)!
								const role = parent ? 'Источник' : 'Потомок'
								const label = [
									role,
									a.title,
									link.role,
									...(!a.available ? ['нет файла'] : []),
								].join(' · ')
								return (
									<button
										key={link.child + ':' + link.position}
										title={label}
										aria-label={label}
										disabled={pending}
										onClick={() => open(target)}
									>
										{a.available && a.image && (
											<Thumbnail session={session} item={a.item} />
										)}
										<span>
											{a.title}
											<small>
												{link.role}
												{!a.available ? ' · нет файла' : ''}
											</small>
										</span>
									</button>
								)
							})}
						</div>
					)
				})}
			</div>
			{changed.length > 0 && <p>Изменились · {changed.join(' · ')}</p>}
			<div className="side-by-side">
				{left.graph.nodes[0].item !== other.item && (
					<Info session={session} node={left} zoom={zoom} />
				)}
				<Info session={session} node={node} zoom={zoom} />
			</div>
		</div>
	)
}
