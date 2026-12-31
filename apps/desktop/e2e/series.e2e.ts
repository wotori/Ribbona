import { test, expect } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build, offline, start, connect } from './native'
import type { Scene } from '../src/features/canvas/model'

test('Return from a canvas pick to its ranked series and branch without losing the parent', async ({
	page,
}, info) => {
	test.setTimeout(180000)
	page.setDefaultTimeout(9000)
	const cli = build('../..', '--bin', 'ribbona')
	const bridge = build('src-tauri', '--example', 's2_bridge')
	const tmp = mkdtempSync(join(process.env.IG_S2_TEST_ROOT || tmpdir(), 'ig-branches-'))
	const project = join(tmp, 'project')
	const input = join(tmp, 'input')
	execFileSync('python3', ['../../tests/fixtures/generate.py', input])
	const ig = (...args: string[]) =>
		JSON.parse(execFileSync(...offline(cli, '--json', ...args), { encoding: 'utf8' }))
	ig('project', 'create', project, 'harbor', 'Зимний порт')
	const ids = ig('import', project, 'seed', join(input, 'posters')).added
	ig('selection', 'create', project, 'main', 'Афиша')
	ig('focus', project, 'main', ids[6])
	let native = await start(bridge, project)
	let session = ''
	let launches = 0
	let writes = 0
	try {
		await page.exposeFunction('nativeFixture', async (cmd: string, args: any) => {
			const answer = await native.call(cmd, args)
			if (cmd === 'open_project' && answer.ok) session = answer.ok.session
			if (cmd === 'studio' && args.action.op === 'launch') launches++
			if (cmd === 'studio' && args.action.op === 'save_canvas') writes++
			if (cmd === 'thumbnail' && answer.ok)
				answer.ok = Buffer.from(answer.ok).toString('base64')
			return answer
		})
		const outside = await connect(page)
		const button = (name: string) => page.getByRole('button', { name, exact: true })
		const click = (name: string) => button(name).click()
		const label = (name: string) => page.getByLabel(name, { exact: true })
		const selected = page.locator('.card[aria-pressed=true]')
		const lane = page.locator('.lane.active')
		const stable = async (n: number) =>
			expect(page.locator('.cv-status')).toContainText('На диске · ' + n + ' /')
		const scene = async (): Promise<Scene> =>
			(await native.call('studio', { session, action: { op: 'canvas', selection: 'main' } }))
				.ok
		const generate = async (series: string, pick: string) => {
			await click('Проверить запрос')
			await click('Создать демо-серию')
			await expect(button(series + '3 · Готово')).toBeVisible({ timeout: 20000 })
			await click(pick + ' · Готово')
			await click('Серия ' + series + ' в лентах ↗')
			await expect(selected).toContainText(pick)
			await expect(page.locator('.card')).toHaveCount(4)
		}
		await page.goto('/')
		await click('Открыть проект…')
		await click('Визуальный проект')
		await label('Задача').fill('Афиша зимнего фестиваля в порту. Сохранить силуэт маяка.')
		await click('Сохранить версию B1')
		await expect(page.getByText('Бриф эскиза · B1', { exact: false })).toBeVisible()
		await click('+ Взять выбранную работу')
		await click('Закрепить · Референсы')
		await label('Что изменить').fill('Тёплый круг солнца над водой.')
		await generate('A', 'A1')
		await click('Кандидаты')
		await expect(lane).toHaveAttribute('aria-label', 'Кандидаты')
		await page.locator('.card[aria-label$=" A2"]').click()
		await expect(selected).toContainText('A2')
		await page.keyboard.press('Shift+ArrowUp')
		await expect(lane).toHaveAttribute('aria-label', 'Кандидаты')
		await page.keyboard.press('Shift+ArrowUp')
		await expect(lane).toHaveAttribute('aria-label', 'Финал')
		await page.keyboard.press('b')
		await stable(1)
		const first = (await scene()).nodes[0]
		expect(writes).toBe(1)
		await click('Серия A ↗')
		await expect(lane).toHaveAttribute('aria-label', 'Финал')
		await expect(page.locator('.card')).toHaveCount(4)
		await expect(button('Холст')).toBeEnabled()
		await page.keyboard.press('[')
		await expect(selected).toContainText('A1')
		await expect(page.locator('.tools .active-filter')).toHaveCount(0)
		await expect(lane).toHaveAttribute('aria-label', 'Кандидаты')
		await page.keyboard.press('Escape')
		await expect(selected).toContainText('A2')
		await expect(page.locator('.card')).toHaveCount(4)
		await click('На холст ↗')
		await stable(1)
		expect(writes).toBe(1)
		await click('История')
		await expect(button('Источник · 07.png · основа')).toBeVisible()
		await expect(button('Начать ветку отсюда')).toBeDisabled()
		await page.getByRole('checkbox', { name: /Заменить закреплённые/ }).check()
		await click('Начать ветку отсюда')
		await expect(label('Черновик').locator('option:checked')).toHaveText('Ветка · A2')
		await expect(label('Что изменить')).toHaveValue('Тёплый круг солнца над водой.')
		await expect(label('Роль 1')).toHaveValue('основа')
		expect(launches).toBe(1)
		await label('Что изменить').fill('Сохранить ритм волн. Попробовать холодную палитру.')
		await generate('B', 'B3')
		await click('Финал')
		await expect(lane).toHaveAttribute('aria-label', 'Финал')
		await click('На холст ↗')
		await stable(2)
		const saved = await scene()
		expect(saved.nodes[0]).toEqual(first)
		expect(saved.photos.map((p) => [p.title, p.series?.label, p.has_children])).toEqual([
			['A2', 'A', true],
			['B3', 'B', false],
		])
		await click('← К лентам')
		await expect(button('Холст')).toBeEnabled()
		await click('← К проектам')
		await native.close()
		native = await start(bridge, project)
		await page.goto('/')
		await click('Открыть проект…')
		await click('Холст')
		await stable(2)
		expect((await scene()).nodes).toEqual(saved.nodes)
		await click('На холст · B3')
		await click('Вписать всё')
		await expect(page.locator('.cv-grid img')).toHaveCount(20)
		await expect(button('Серия B ↗')).toBeVisible()
		await page.getByLabel('Лента холста').selectOption('final')
		await expect(page.locator('.cv-grid img')).toHaveCount(2)
		await page.screenshot({ path: info.outputPath('branches.png') })
		await click('История')
		await click('Источник · A2 · основа')
		await expect(button('Потомок · B3 · основа')).toBeVisible()
		await expect(page.locator('.history article').last()).toContainText(
			'Тёплый круг солнца над водой.',
		)
		await expect(page.locator('.lineage img')).toHaveCount(6)
		await expect(button('Начать ветку отсюда')).toBeDisabled()
		await page.screenshot({ path: info.outputPath('lineage.png') })
		await click('Серия A в лентах ↗')
		await expect(selected).toContainText('A2')
		await expect(lane).toHaveAttribute('aria-label', 'Финал')
		await expect(page.locator('.card')).toHaveCount(4)
		await expect(page.locator('.card img')).toHaveCount(4)
		await page.screenshot({ path: info.outputPath('ribbons.png') })
		await page.keyboard.press('Escape')
		await expect(page.locator('.tools .active-filter')).toHaveCount(0)
		await expect(page.locator('.lane[aria-label=Материал] h2')).toContainText('17')
		await expect(page.locator('.lane[aria-label=Кандидаты] h2')).toContainText('01')
		await expect(page.locator('.lane.active .card')).toHaveCount(2)
		expect(launches).toBe(2)
		expect(writes).toBe(2)
		expect(ig('verify', project).unreferenced).toEqual([])
		expect(outside).toEqual([])
		if (process.env.IG_S2_TEST_ROOT) console.log('Branches retained in ' + tmp)
	} finally {
		await native.close()
		if (!process.env.IG_S2_TEST_ROOT) rmSync(tmp, { recursive: true, force: true })
	}
})
