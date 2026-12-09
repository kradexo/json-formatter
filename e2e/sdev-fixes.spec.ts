import { expect, test, type Page } from '@playwright/test'

async function typeIn(page: Page, scope: ReturnType<Page['locator']>, text: string) {
  await scope.locator('.cm-content').click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(text)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('a Tab indent shows 5 spaces wide', async ({ page }) => {
  await page.getByRole('button', { name: 'Try an example' }).click()
  await page.getByRole('button', { name: 'Tab', exact: true }).click()
  const spaces = await page.evaluate(() => {
    const line = document.querySelectorAll('.cm-line')[1] as HTMLElement
    const r = document.createRange()
    r.setStart(line.firstChild!, 0)
    r.setEnd(line.firstChild!, 1)
    const probe = document.createElement('span')
    probe.textContent = ' '
    line.appendChild(probe)
    const space = probe.getBoundingClientRect().width
    probe.remove()
    return Math.round(r.getBoundingClientRect().width / space)
  })
  expect(spaces).toBe(5)
})

test('tool tabs end with Generate, JWT, Compare', async ({ page }) => {
  const labels = await page.getByRole('tab').allInnerTexts()
  const g = labels.indexOf('Generate')
  expect(labels.slice(g, g + 3)).toEqual(['Generate', 'JWT', 'Compare'])
})

test('record count drops leading zeros and stops at 5000', async ({ page }) => {
  await page.getByRole('tab', { name: 'Generate' }).click()
  const box = page.getByLabel('Number of records')
  await box.fill('012')
  await expect(box).toHaveValue('12')
  await expect(page.getByTestId('generate-out')).toContainText('12 records')
  await box.fill('99999')
  await expect(box).toHaveValue('5000')
  await expect(page.getByText('Up to 5,000 records')).toBeVisible()
  await box.fill('')
  await box.blur()
  await expect(box).toHaveValue('1')
})

test('Query chips are built from the loaded JSON', async ({ page }) => {
  await page.getByRole('button', { name: 'Try an example' }).click()
  await page.getByRole('tab', { name: 'Query' }).click()
  const chips = page.getByTestId('query-suggestions').getByRole('button')
  await expect(chips).toHaveCount(5)
  await expect(chips.nth(2)).toHaveText('trips with fare above 250')
  await chips.nth(3).click()
  await expect(page.getByLabel('JSONPath query')).toHaveValue('$.trips[?(@.status == "completed")].id')
  await expect(page.getByTestId('query-count')).toHaveText('2 results')

  await page.getByRole('tab', { name: 'Raw' }).click()
  await typeIn(page, page.getByTestId('editor'), JSON.stringify({ products: [{ name: 'Pen', price: 10 }, { name: 'Lamp', price: 900 }, { name: 'Ink', price: 40 }] }))
  await page.getByRole('tab', { name: 'Query' }).click()
  await expect(chips.first()).toHaveText('all 3 products')
  await expect(chips.nth(1)).toHaveText('every name')
  await chips.nth(2).click()
  await expect(page.getByTestId('query-count')).toHaveText('1 result')
})

test('Clear on the JWT tab clears only the token', async ({ page }) => {
  await page.getByRole('button', { name: 'Try an example' }).click()
  await page.getByRole('tab', { name: 'JWT' }).click()
  await page.getByRole('button', { name: 'Try a sample token' }).click()
  await expect(page.getByLabel('JWT token')).not.toHaveValue('')
  await page.getByRole('button', { name: 'Actions' }).click()
  await page.getByRole('menuitem', { name: 'Clear' }).click()
  await expect(page.getByLabel('JWT token')).toHaveValue('')
  await page.getByRole('tab', { name: 'Raw' }).click()
  await expect(page.locator('.cm-content')).toContainText('Ravi Kumar')
})

test('Clear on the Compare tab clears only the comparison', async ({ page }) => {
  await page.getByRole('button', { name: 'Try an example' }).click()
  await page.getByRole('tab', { name: 'Compare' }).click()
  await typeIn(page, page.getByTestId('diff-left'), '{"a":1}')
  await typeIn(page, page.getByTestId('diff-right'), '{"a":2}')
  await page.getByRole('button', { name: 'Actions' }).click()
  await page.getByRole('menuitem', { name: 'Clear' }).click()
  await expect(page.getByTestId('diff-left').locator('.cm-content')).toHaveText('Paste the original JSON')
  await expect(page.getByTestId('diff-right').locator('.cm-content')).toHaveText('Paste the changed JSON')
  await page.getByRole('tab', { name: 'Raw' }).click()
  await expect(page.locator('.cm-content')).toContainText('Ravi Kumar')
})

test('Try a sample token makes a new token on every click', async ({ page }) => {
  await page.getByRole('tab', { name: 'JWT' }).click()
  const btn = page.getByRole('button', { name: 'Try a sample token' })
  const box = page.getByLabel('JWT token')
  await btn.click()
  const first = await box.inputValue()
  await btn.click()
  await expect(box).not.toHaveValue(first)
  await expect(page.getByTestId('jwt-out')).toContainText('"alg": "HS256"')
})

test('switching Sort keys off brings back the original order', async ({ page }) => {
  const text = '{\n  "zeta": 1,\n  "alpha": { "y": 2, "b": 3 }\n}'
  await page.locator('.cm-content').click()
  await page.keyboard.insertText(text)
  const sw = page.getByRole('switch', { name: 'Sort keys' })
  await sw.click()
  await expect.poll(async () => {
    const t = await page.locator('.cm-content').innerText()
    return t.indexOf('"alpha"') < t.indexOf('"zeta"')
  }).toBe(true)
  await sw.click()
  await expect(page.locator('.cm-content')).toHaveText(text.replace(/\n/g, ''))
})
