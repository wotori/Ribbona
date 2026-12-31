import { test, expect } from '@playwright/test'

test('photo contact sheet fits the frame and works with its tools hidden', async ({ page }) => {
	const network: string[] = []
	page.on('request', (req) => {
		if (!req.url().startsWith('http://127.0.0.1:1421/')) network.push(req.url())
	})
	await page.goto('/')
	await page.getByText('Неаполь, 1944').click()
	const current = page.locator('.card[aria-pressed=true]')
	const key = (k: string) => page.keyboard.press(k)
	await expect(current).toContainText('Пять мальчиков')
	await expect(page.locator('.card:visible')).toHaveCount(13)
	await expect
		.poll(() =>
			page
				.locator('.card img')
				.evaluateAll(
					(imgs) =>
						imgs.filter((img) => (img as HTMLImageElement).naturalWidth > 0).length,
				),
		)
		.toBe(13)
	for (const lane of await page.locator('.lane').all()) {
		const [left, right] = await lane
			.locator('.card:visible')
			.evaluateAll((cards) => [
				cards[0].getBoundingClientRect().left,
				cards.at(-1)!.getBoundingClientRect().right,
			])
		expect(Math.abs((left + right) / 2 - 590)).toBeLessThan(1)
	}
	await key('f')
	await expect(page.locator('footer')).toBeHidden()
	await expect(page.locator('.bar')).toBeHidden()
	await expect(page.locator('.lane h2:visible')).toHaveCount(0)
	await key('Shift+ArrowUp')
	await expect(page.locator('.lane.active')).toHaveAttribute('aria-label', 'Финал')
	await key('u')
	await expect(page.locator('.lane.active')).toHaveAttribute('aria-label', 'Кандидаты')
	await key('ArrowRight')
	await expect(current).toContainText('Фрукты')
	await key('F2')
	await expect(page.locator('.lane')).toHaveCount(1)
	await key('Escape')
	await expect(page.locator('footer')).toBeVisible()
	await key('Escape')
	await expect(page.locator('.lane')).toHaveCount(3)
	await expect(current).toContainText('Фрукты')
	await page.getByRole('button', { name: 'Портреты' }).click()
	await expect(page.locator('.lane.active')).toHaveAttribute('aria-label', 'Финал')
	await page.getByRole('button', { name: 'Улица' }).click()
	await expect(current).toContainText('Фрукты')
	expect(network).toEqual([])
})

test('tool shortcuts respect text input, modal dialogs, zoom and narrow windows', async ({
	page,
}) => {
	await page.goto('/')
	await page.getByText('Неаполь, 1944').click()
	const current = page.locator('.card[aria-pressed=true]')
	const key = (k: string) => page.keyboard.press(k)
	await expect(current).toBeVisible()
	const width = () => current.evaluate((c) => c.clientWidth)
	await key('t')
	const search = page.getByLabel('Тег', { exact: true })
	await search.pressSequentially('ft0+-?')
	await expect(search).toHaveValue('ft0+-?')
	await search.blur()
	await key('t')
	await expect(search).toBeHidden()
	const initial = await width()
	await key('=')
	await expect.poll(width).toBeGreaterThan(initial)
	await key('0')
	await expect.poll(width).toBe(initial)
	await key('?')
	await expect(page.getByRole('dialog', { name: 'Клавиши' })).toBeVisible()
	await key('f')
	await key('Escape')
	await expect(page.locator('.bar')).toBeVisible()
	for (const [width, height] of [
		[1440, 900],
		[760, 560],
		[390, 690],
	]) {
		await page.setViewportSize({ width, height })
		await key('End')
		await expect(current).toBeInViewport({ ratio: 0.99 })
		await expect
			.poll(() => page.evaluate(() => document.documentElement.scrollWidth))
			.toBe(width)
		await key('f')
		await key('Home')
		await expect(current).toBeInViewport({ ratio: 0.99 })
		await page.getByRole('button', { name: 'Вернуть панели' }).click()
		await expect(page.locator('.bar')).toBeVisible()
	}
})
