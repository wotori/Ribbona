import { Dialog } from '../Dialog'

export function KeyGuide({ close }: { close: () => void }) {
	return (
		<Dialog title="Клавиши" close={close}>
			<dl className="keys">
				{[
					['Соседние кадры в ленте', '←  →'],
					['В первую или последнюю позицию', 'Home  End'],
					['Переместить на ленту выше или ниже', 'Shift ↑  ↓'],
					['Соседи в исходном порядке', '[  ]'],
					['Отменить или повторить', 'U  /  Shift U'],
					['Одна лента', 'F2'],
					['На холст или найти на нём · локальный проект', 'B'],
					['Скрыть панели', 'F'],
					['Инструменты и фильтры', 'T'],
					['Масштаб и сброс', '−  +  0'],
					['Вернуться', 'Esc'],
				].map(([label, key]) => (
					<div key={key}>
						<dt>{label}</dt>
						<dd>{key}</dd>
					</div>
				))}
			</dl>
			<div className="actions">
				<button onClick={close}>Закрыть</button>
			</div>
		</Dialog>
	)
}
