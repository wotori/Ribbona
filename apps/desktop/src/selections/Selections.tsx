import { useState } from 'react'
import { Icon } from '../Icon'
import { Dialog } from '../Dialog'
import type { Action, View } from '../bridge/client'
function reveal(tab: HTMLButtonElement | null) {
	tab?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' })
}
export function Selections({
	view,
	send,
	pending,
}: {
	view: View
	send: (a: Action, selection?: string) => void
	pending: boolean
}) {
	const [mode, setMode] = useState<'new' | 'rename' | null>(null)
	const [name, setName] = useState('')
	const active = view.selections.find((s) => s.id === view.selection)
	const revision = view.revision
	const close = () => setMode(null)
	return (
		<div className="selections">
			<div className="tabs">
				{view.selections.map((s) => (
					<button
						key={s.id}
						aria-pressed={view.selection === s.id}
						title={s.name}
						ref={view.selection === s.id ? reveal : undefined}
						disabled={pending}
						onClick={() => send({ op: 'focus', revision, item: null }, s.id)}
					>
						{s.name}
					</button>
				))}
			</div>
			<button
				className={active ? 'icon' : 'primary'}
				title={active ? '+ Отбор' : 'Создать отбор'}
				aria-label={active ? '+ Отбор' : 'Создать отбор'}
				disabled={pending}
				onClick={() => {
					setName('')
					setMode('new')
				}}
			>
				{active ? <Icon name="add" /> : 'Создать отбор'}
			</button>
			{active && (
				<button
					className="icon"
					title="Переименовать"
					aria-label="Переименовать"
					disabled={pending}
					onClick={() => {
						setName(active.name)
						setMode('rename')
					}}
				>
					<Icon name="rename" />
				</button>
			)}
			{mode && (
				<Dialog
					title={mode === 'new' ? 'Новый отбор' : 'Переименовать отбор'}
					close={close}
				>
					<form
						onSubmit={(e) => {
							e.preventDefault()
							if (!name.trim()) return
							send(
								mode === 'new'
									? {
											op: 'create_selection',
											revision,
											id: crypto.randomUUID(),
											name: name.trim(),
										}
									: { op: 'rename_selection', revision, name: name.trim() },
							)
							close()
						}}
					>
						<label>
							Название
							<input
								autoFocus
								required
								maxLength={96}
								value={name}
								onChange={(e) => setName(e.target.value)}
							/>
						</label>
						<div className="actions">
							<button type="button" onClick={close}>
								Отмена
							</button>
							<button className="primary" disabled={!name.trim()}>
								Сохранить
							</button>
						</div>
					</form>
				</Dialog>
			)}
		</div>
	)
}
