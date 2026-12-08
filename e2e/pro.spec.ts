import { expect, test, type Page } from '@playwright/test'

/** The tools (Convert, Diff, Query…) sit in the Tools menu next to the view tabs. */
async function openTool(page: Page, name: string) {
  await page.locator('.tools-tab').click()
  await page.getByRole('menuitem', { name }).click()
}

async function typeJson(page: Page, text: string) {
  await page.locator('.cm-content').first().click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(text)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('big numbers keep every digit after beautify', async ({ page }) => {
  await typeJson(page, '{"id":12345678901234567890}')
  await page.getByRole('button', { name: 'Beautify' }).click()
  await expect(page.locator('.cm-content')).toContainText('12345678901234567890')
})

test('an error shows a fix hint', async ({ page }) => {
  await typeJson(page, '{"a": 1,}')
  await expect(page.getByTestId('hint')).toContainText('Remove the trailing comma')
})

test('loads JSON from a URL and undo brings the old text back', async ({ page }) => {
  await page.route('https://api.example.test/data.json', (r) => r.fulfill({ body: '{"fromUrl": true}', headers: { 'access-control-allow-origin': '*' } }))
  await typeJson(page, '{"before": 1}')
  await page.getByRole('button', { name: 'Import' }).click()
  await page.getByLabel('Or load from a URL').fill('https://api.example.test/data.json')
  await page.getByRole('button', { name: 'Load' }).click()
  await expect(page.locator('.cm-content')).toHaveText('{"fromUrl": true}')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.locator('.cm-content')).toHaveText('{"before": 1}')
  await page.getByRole('button', { name: 'Redo' }).click()
  await expect(page.locator('.cm-content')).toHaveText('{"fromUrl": true}')
})

test('?url= opens a document on load', async ({ page }) => {
  await page.route('https://api.example.test/link.json', (r) => r.fulfill({ body: '[1,2]', headers: { 'access-control-allow-origin': '*' } }))
  await page.goto('/?url=' + encodeURIComponent('https://api.example.test/link.json'))
  await expect(page.locator('.cm-content')).toHaveText('[1,2]')
})

test('tree: edit a value, delete a key, undo', async ({ page }) => {
  await page.getByRole('button', { name: 'Sample' }).click()
  await page.getByRole('tab', { name: 'Tree' }).click()
  const tree = page.getByTestId('tree')
  await tree.getByText('"Ravi Kumar"').dblclick()
  await page.getByLabel('New value').fill('Amit')
  await page.getByLabel('New value').press('Enter')
  await expect(tree).toContainText('"Amit"')
  await tree.getByRole('button', { name: 'Delete $.promo' }).click()
  await expect(tree).not.toContainText('promo')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(tree).toContainText('promo')
  await expect(tree).toContainText('"Amit"')
})

test('tree previews colours, links and dates', async ({ page }) => {
  await typeJson(page, '{"color":"#1e90ff","site":"https://kradexo.com","createdAt":"2026-12-08T10:00:00Z"}')
  await page.getByRole('tab', { name: 'Tree' }).click()
  await expect(page.locator('.t-swatch')).toHaveCount(1)
  await expect(page.getByRole('link', { name: '"https://kradexo.com"' })).toHaveAttribute('rel', /noopener/)
  await expect(page.locator('.t-date')).toHaveCount(1)
})

test('table sorts and filters rows', async ({ page }) => {
  await page.getByRole('button', { name: 'Sample' }).click()
  await page.getByRole('tab', { name: 'Table' }).click()
  const table = page.getByTestId('table')
  await expect(table.locator('tbody tr')).toHaveCount(3)
  await page.getByRole('button', { name: 'Sort by fare' }).click()
  await expect(table.locator('tbody tr').first()).toContainText('118')
  await page.getByRole('button', { name: 'Sort by fare' }).click()
  await expect(table.locator('tbody tr').first()).toContainText('399.75')
  await page.getByLabel('Filter rows').fill('cancelled')
  await expect(table.locator('tbody tr')).toHaveCount(1)
})

test('query runs JSONPath with filters', async ({ page }) => {
  await page.getByRole('button', { name: 'Sample' }).click()
  await openTool(page, 'Query')
  await page.getByLabel('JSONPath query').fill('$.trips[?(@.fare > 200)].id')
  await expect(page.getByTestId('query-count')).toHaveText('2 results')
  await expect(page.getByTestId('query-out')).toContainText('"T-903"')
})

test('JWT tab decodes a token and shows its expiry', async ({ page }) => {
  await openTool(page, 'JWT')
  await page.getByRole('button', { name: 'Try a sample token' }).click()
  const out = page.getByTestId('jwt-out')
  await expect(out).toContainText('"alg": "HS256"')
  await expect(out).toContainText('"name": "Ravi Kumar"')
  await expect(out).toContainText('Expires')
  await expect(out).toContainText('signature is not checked')
})

test('schema: generate from data, then catch a wrong type', async ({ page }) => {
  await page.getByRole('button', { name: 'Sample' }).click()
  await openTool(page, 'Convert')
  await page.getByRole('button', { name: 'Schema', exact: true }).click()
  await expect(page.getByTestId('convert-out')).toContainText('"$schema": "https://json-schema.org/draft/2020-12/schema"')

  await openTool(page, 'Schema')
  await page.getByRole('button', { name: 'Generate from data' }).click()
  await expect(page.getByTestId('schema-out')).toContainText('The JSON matches the schema')

  await page.getByRole('tab', { name: 'Raw' }).click()
  await typeJson(page, '{"driver":{"id":"x"}}')
  await openTool(page, 'Schema')
  await expect(page.getByTestId('schema-out')).toContainText('$.driver.id')
  await expect(page.getByTestId('schema-out')).toContainText('must be integer')
})

test('graph draws a box per object and closes on click', async ({ page }) => {
  await page.getByRole('button', { name: 'Sample' }).click()
  await page.getByRole('tab', { name: 'Graph' }).click()
  const graph = page.getByTestId('graph')
  await expect(graph.locator('.g-card')).toHaveCount(7)
  await graph.getByRole('button', { name: /^\$\.trips, click to close/ }).click()
  await expect(graph.locator('.g-card')).toHaveCount(4)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '⤓ PNG' }).click()
  expect((await download).suggestedFilename()).toBe('json-graph.png')
})
