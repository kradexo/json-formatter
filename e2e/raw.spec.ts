import { expect, test } from '@playwright/test'

const status = (page: import('@playwright/test').Page) => page.getByTestId('status')
const editorText = (page: import('@playwright/test').Page) => page.locator('.cm-content')

async function typeJson(page: import('@playwright/test').Page, text: string) {
  await page.locator('.cm-content').click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(text)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('starts empty and validates sample data', async ({ page }) => {
  await expect(status(page)).toHaveText('Paste, type or open JSON')
  await page.getByRole('button', { name: 'Sample' }).click()
  await expect(status(page)).toHaveText('✓ Valid JSON')
  await expect(page.locator('.side')).toContainText('Object')
})

test('shows line and column for invalid JSON', async ({ page }) => {
  await typeJson(page, '{\n  "a": 1,\n}')
  await expect(status(page)).toContainText('✗ Line 3, col 1')
  await expect(page.locator('.side')).toContainText('Invalid')
})

test('beautify, minify, indent and sort keys', async ({ page }) => {
  await typeJson(page, '{"b":1,"a":{"c":2}}')
  await page.getByRole('button', { name: 'Beautify' }).click()
  await expect(page.locator('.cm-line')).toHaveCount(6)

  await page.getByRole('button', { name: 'Minify' }).click()
  await expect(editorText(page)).toHaveText('{"b":1,"a":{"c":2}}')

  await page.getByRole('switch', { name: 'Sort keys' }).click()
  await expect(page.locator('.cm-line').nth(1)).toHaveText('  "a": {')

  await page.getByRole('button', { name: '4 spaces' }).click()
  await expect(page.locator('.cm-line').nth(1)).toHaveText('    "a": {')
})

test('opens a file', async ({ page }) => {
  await page.getByTestId('file-input').setInputFiles({
    name: 'trip.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"trip": 7}'),
  })
  await expect(status(page)).toHaveText('✓ Valid JSON')
  await expect(editorText(page)).toHaveText('{"trip": 7}')
})

test('theme toggle switches and persists', async ({ page }) => {
  const html = page.locator('html')
  const before = await html.getAttribute('data-theme')
  await page.getByRole('button', { name: /Switch to (dark|light) theme/ }).click()
  await expect(html).not.toHaveAttribute('data-theme', before!)
  const after = await html.getAttribute('data-theme')
  await page.reload()
  await expect(html).toHaveAttribute('data-theme', after!)
})

test('other tabs show placeholders', async ({ page }) => {
  await page.getByRole('tab', { name: 'Tree' }).click()
  await expect(page.getByText('Tree view is coming next.')).toBeVisible()
})
