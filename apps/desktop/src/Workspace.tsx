import { useRef, useState } from 'react'
import { Provenance } from './features/import-higgsfield/Library'
import { Canvas } from './features/canvas/Canvas'
import { Studio } from './studio/Studio'
import { Export } from './export/Export'
import { Icon } from './Icon'
import { Layout } from './ribbons/Layout'
import { KeyGuide } from './shortcuts/KeyGuide'
import { Annotations, Filters } from './annotations/Annotations'
import { defaults, type Options } from './bridge/client'
import { Selections } from './selections/Selections'
import { Inputs } from './import/Inputs'

import { invoke } from '@tauri-apps/api/core'
import { Ribbon } from './ribbons/Ribbon'
import { localBoard, direction } from './context/navigation'
import { Context } from './context/Context'
import { useKeys } from './shortcuts/keys'
import {
	accepts,
	names,
	ribbons,
	type View,
	type Client,
	type Action,
	type Edit,
} from './bridge/client'

export function Workspace({
	initial,
	api,
	close,
}: {
	initial: View
	api: Client
	close: () => void
}) {
	const [view, setView] = useState(initial)
	const [panel, show] = useState<'studio' | 'canvas' | null>(null)
	const Panel = panel === 'canvas' ? Canvas : Studio
	const [message, setMessage] = useState('')
	const [pending, setPending] = useState(false)
	const [version, setVersion] = useState(0)
	async function relink(item: string) {
		setPending(true)
		try {
			if (await invoke<boolean>('relink', { session: view.session, item })) {
				setVersion((v) => v + 1)
				setMessage('Содержимое проверено. Оригинал доступен.')
			}
		} catch (e) {
			setMessage(typeof e === 'string' ? e : 'Файл не совпадает с исходным.')
		} finally {
			setPending(false)
		}
	}
	const [isolated, setIsolated] = useState(false)
	const [failed, setFailed] = useState<[Action, string | null, number, Options] | null>(null)
	const busy = useRef(false)
	const ticket = useRef(0)
	async function send(
		action: Action,
		selection = view.selection,
		offset = view.offset,
		options = selection !== view.selection || action.op === 'create_selection'
			? defaults
			: (view.options ?? defaults),
	) {
		if (busy.current) return
		busy.current = true
		setFailed(null)
		setMessage('')
		const seq = ++ticket.current
		setPending(true)
		try {
			const reply = await api.request({ ...view, options }, action, selection, offset)
			if (seq !== ticket.current) return
			if (!accepts(view, reply)) throw new Error('Unconfirmed command')
			if (reply.selection !== view.selection) {
				setOrigin(null)
				setIsolated(false)
			}
			setView({ ...reply, options })
			setMessage(
				reply.conflict
					? 'Проект изменился в другом окне. Отбор обновлён, повторите действие.'
					: '',
			)
		} catch (e) {
			if (seq === ticket.current) setFailed([action, selection, offset, options])
			if (seq === ticket.current)
				setMessage(typeof e === 'string' ? e : 'Действие не выполнено. Обновите отбор.')
		} finally {
			busy.current = false
			if (seq === ticket.current) setPending(false)
		}
	}
	const edit = (edit: Edit) =>
		send({ op: 'edit', revision: view.revision, id: crypto.randomUUID(), edit })
	const focus = (item: string | null, selection = view.selection) =>
		send({ op: 'focus', revision: view.revision, item }, selection)
	const [zoom, setZoom] = useState(100)
	const [expanded, setExpanded] = useState(false)
	const [quiet, setQuiet] = useState(false)
	const [help, setHelp] = useState(false)
	const [origin, setOrigin] = useState<string | null>(null)
	const board = view.board ?? localBoard(view)
	const cards = new Map(view.cards.map((c) => [c.id, c]))
	const selected = view.focus ? cards.get(view.focus) : undefined
	const lane = board.lanes.find((l) => l.ribbon === selected?.ribbon)
	function source(id: string) {
		if (!origin) setOrigin(view.focus)
		void send({ op: 'focus', revision: view.revision, item: id }, view.selection, 0, {
			...(view.options ?? defaults),
			tag: '',
		})
	}
	function back() {
		if (origin) void focus(origin)
		setOrigin(null)
	}
	useKeys((event) => {
		const code = event.code || event.key
		const mod = event.metaKey || event.ctrlKey
		if (
			!mod &&
			(event.key === '?' ||
				code === 'KeyT' ||
				code === 'KeyF' ||
				(code === 'Escape' && quiet))
		) {
			if (event.repeat) return true
			if (event.key === '?') setHelp(true)
			else if (code === 'KeyT') {
				setExpanded(quiet || !expanded)
				setQuiet(false)
			} else if (quiet || selected) setQuiet(!quiet)
			return true
		}
		if (!mod && ['-', '+', '=', '0'].includes(event.key)) {
			setZoom((z) =>
				event.key === '0'
					? 100
					: Math.max(60, Math.min(180, z + (event.key === '-' ? -10 : 10))),
			)
			return true
		}
		if (code === 'Escape' && expanded && !isolated && !origin) {
			setExpanded(false)
			return true
		}
		if (!view.selection) return false
		const undo = mod
			? code === 'KeyZ' || code === 'KeyY'
			: code === 'KeyU' || /^[uUуУ]$/.test(code)
		const step =
			event.shiftKey && !mod ? (code === 'ArrowUp' ? 1 : code === 'ArrowDown' ? -1 : 0) : 0
		if (undo || step || code === 'F2') {
			if (pending || event.repeat) return true
			if (undo) void edit({ op: event.shiftKey || code === 'KeyY' ? 'redo' : 'undo' })
			else if (step && selected) {
				const target = ribbons[ribbons.findIndex((r) => r === selected.ribbon) + step]
				if (target) void edit({ op: 'move', item: selected.id, target })
			} else if (code === 'F2' && selected) setIsolated(!isolated)
			return true
		}
		if (pending || mod || event.shiftKey) return false
		if (code === 'Escape' && isolated) {
			setIsolated(false)
			return true
		}
		if (!lane) return false
		if (code === 'Escape' && origin) {
			back()
			return true
		}
		if (code === 'BracketLeft' || code === 'BracketRight') {
			const id = board.source[code === 'BracketLeft' ? 0 : 1]
			if (id) source(id)
			return true
		}
		const target =
			code === 'Home'
				? lane.first
				: code === 'End'
					? lane.last
					: code === 'ArrowLeft'
						? direction(lane, view.focus, -1)
						: code === 'ArrowRight'
							? direction(lane, view.focus, 1)
							: false
		if (target === false) return false
		if (target) void focus(target)
		return true
	})
	const lanes = [...board.lanes]
		.reverse()
		.filter((row) => !isolated || !selected || row.ribbon === selected.ribbon)
	const format =
		view.example === 'posters'
			? 'poster'
			: view.cards.some((c) => c.text)
				? 'transcript'
				: 'photo'
	const filtered = view.options?.tag || view.options?.presentation
	const details = expanded || !view.count
	return (
		<main className={quiet ? 'workspace quiet' : 'workspace'}>
			<div className="bar">
				<div className="path">
					<button onClick={close}>← К проектам</button>
					<h1 title={view.title}>{view.title}</h1>
				</div>
				<Selections view={view} send={send} pending={pending} />
				<div className="commands">
					{view.selection && !view.example && (
						<>
							<button disabled={pending || !!failed} onClick={() => show('canvas')}>
								Холст
							</button>
							<button disabled={pending || !!failed} onClick={() => show('studio')}>
								Визуальный проект
							</button>
						</>
					)}
					{!view.example && (
						<Export
							key={view.session + view.revision}
							view={view}
							disabled={pending || !!failed}
						/>
					)}
					{view.selection && (
						<>
							<button
								className="icon"
								aria-label="Отменить"
								title="Отменить · U"
								onClick={() => edit({ op: 'undo' })}
								disabled={pending}
							>
								<Icon name="undo" />
							</button>
							<button
								className="icon"
								aria-label="Повторить"
								title="Повторить · Shift U"
								onClick={() => edit({ op: 'redo' })}
								disabled={pending}
							>
								<Icon name="redo" />
							</button>
						</>
					)}
					{selected && (
						<button
							className="icon"
							aria-label="Одна лента"
							aria-keyshortcuts="F2"
							title={isolated ? 'Все ленты · Esc' : 'Одна лента · F2'}
							aria-pressed={isolated}
							onClick={() => setIsolated(!isolated)}
						>
							<Icon name="single" />
						</button>
					)}
					<button
						className="icon"
						aria-label="Инструменты"
						aria-keyshortcuts="T"
						title="Инструменты · T"
						aria-expanded={expanded}
						aria-controls="tools"
						onClick={() => setExpanded(!expanded)}
					>
						<Icon name="tools" />
					</button>
					<button
						className="icon"
						aria-label="Клавиши"
						aria-keyshortcuts="?"
						title="Клавиши · ?"
						onClick={() => setHelp(true)}
					>
						<Icon name="keys" />
					</button>
					{selected && (
						<button
							className="icon"
							aria-label="Только ленты"
							aria-keyshortcuts="F"
							title="Только ленты · F"
							onClick={() => setQuiet(true)}
						>
							<Icon name="focus" />
						</button>
					)}
				</div>
			</div>
			{quiet && (
				<button
					className="restore icon"
					aria-label="Вернуть панели"
					title="Вернуть панели · Esc"
					onClick={() => setQuiet(false)}
				>
					<Icon name="exit" />
				</button>
			)}
			<div id="tools" className="tools">
				{!view.example && (
					<Inputs
						key={view.session}
						view={view}
						refresh={() => send({ op: 'state' })}
						expanded={details && !quiet}
					/>
				)}
				{expanded && !quiet && (
					<>
						{view.selection && view.count > 0 && (
							<Filters
								key={view.selection}
								card={selected}
								lane={lane}
								pending={pending}
								options={view.options ?? defaults}
								apply={(opt) => send({ op: 'state' }, view.selection, 0, opt)}
								edit={edit}
							/>
						)}
						{!view.example && selected && (
							<button disabled={pending} onClick={() => relink(selected.id)}>
								Связать файл…
							</button>
						)}
						<button onClick={() => send({ op: 'state' })} disabled={pending}>
							Обновить
						</button>
						<label className="zoom">
							Масштаб
							<input
								type="range"
								min="60"
								max="180"
								step="10"
								value={zoom}
								onChange={(e) => setZoom(Number(e.target.value))}
							/>
							<button title="Сбросить масштаб · 0" onClick={() => setZoom(100)}>
								{zoom}%
							</button>
						</label>
					</>
				)}
				{!expanded && !quiet && filtered && (
					<button className="active-filter" onClick={() => setExpanded(true)}>
						{[
							view.options?.tag && '#' + view.options.tag,
							view.options?.presentation && 'Порядок показа',
						]
							.filter(Boolean)
							.join(' · ')}
					</button>
				)}
			</div>
			{message && (
				<div role="alert">
					{message}{' '}
					{failed && <button onClick={() => send(...failed)}>Повторить действие</button>}
				</div>
			)}
			{!view.example && selected && !quiet && (
				<Provenance
					key={selected.id + '/' + view.revision}
					session={view.session}
					item={selected.id}
				/>
			)}
			<div className="board">
				{view.options?.tag && !selected ? (
					<p className="empty" role="status">
						Нет карточек с тегом «{view.options.tag}»
					</p>
				) : view.count ? (
					<Layout format={format} lanes={lanes} zoom={zoom} quiet={quiet}>
						{(size) =>
							lanes.map((row) => (
								<Ribbon
									key={row.ribbon}
									name={names[ribbons.findIndex((r) => r === row.ribbon)]}
									view={view}
									cards={cards}
									lane={row}
									size={size}
									version={version}
									pending={pending}
									go={focus}
								/>
							))
						}
					</Layout>
				) : (
					<p className="empty">В проекте пока нет карточек</p>
				)}
			</div>
			<footer>
				<div className="record">
					{selected && (
						<>
							<span className="filename" title={selected.text ?? selected.title}>
								{selected.title}
							</span>
							<Annotations
								key={view.selection}
								card={selected}
								pending={pending}
								edit={edit}
							/>
						</>
					)}
					<div className="save">
						{pending
							? 'Сохранение…'
							: failed
								? 'Ошибка записи'
								: view.example
									? 'Пример'
									: 'На диске'}{' '}
						· Карточек · {view.count}
					</div>
				</div>
				{view.selection && selected && (
					<Context
						board={board}
						go={source}
						back={origin ? back : undefined}
						pending={pending}
					/>
				)}
				{selected && (
					<div className="destinations">
						{ribbons.map((r, i) => (
							<button
								key={r}
								title={'В ленту «' + names[i] + '»'}
								onClick={() => edit({ op: 'move', item: selected.id, target: r })}
								disabled={pending || selected.ribbon === r}
								aria-current={selected.ribbon === r ? 'true' : undefined}
							>
								{names[i]}
							</button>
						))}
					</div>
				)}
			</footer>
			{help && <KeyGuide close={() => setHelp(false)} />}
			{panel && (
				<Panel
					view={view}
					finish={(item, revision) => {
						show(null)
						if (item && revision !== undefined) {
							setOrigin(null)
							setIsolated(false)
							void send({ op: 'reveal', revision, item }, view.selection, 0, defaults)
						} else void send({ op: 'state' })
					}}
				/>
			)}
		</main>
	)
}
