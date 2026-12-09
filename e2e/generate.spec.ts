import { expect, test, type Page } from '@playwright/test'

async function openTool(page: Page, name: string) {
  await page.getByRole('tab', { name, exact: true }).click()
}

async function typeJson(page: Page, text: string) {
  await page.locator('.cm-content').first().click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(text)
}

test('makes 50 records shaped like my JSON and opens them in Raw', async ({ page }) => {
  await page.goto('/')
  await typeJson(page, '{"id": 7, "name": "Asha Rao", "email": "asha@example.com"}')
  await openTool(page, 'Generate')
  await page.getByRole('button', { name: '50', exact: true }).click()
  await expect(page.getByTestId('generate-out')).toContainText('50 records shaped like the Raw tab JSON')
  await page.getByRole('button', { name: 'Open in Raw' }).click()
  await expect(page.getByRole('tab', { name: 'Raw' })).toHaveAttribute('aria-selected', 'true')
  const text = await page.evaluate(() => (document.querySelector('.cm-content') as HTMLElement).innerText)
  expect(text).toContain('"email"')
})

test('a template with kinds makes 100 records', async ({ page }) => {
  await page.goto('/dummy-json-generator/')
  await page.getByRole('button', { name: 'From a template' }).click()
  await page.getByRole('button', { name: '100', exact: true }).click()
  await expect(page.getByTestId('generate-out')).toContainText('100 records from the template')
})

test('a tool page opens its tool, and switching tabs moves the address', async ({ page }) => {
  await page.goto('/json-to-csv/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Convert JSON to CSV')
  await expect(page.getByRole('tab', { name: 'Convert' })).toHaveAttribute('aria-selected', 'true')
  await expect(page).toHaveTitle(/JSON to CSV/)
  await openTool(page, 'JWT')
  await expect(page).toHaveURL(/\/jwt-decoder\/$/)
})

test('the keyword pages open the right tab with their own heading and title', async ({ page }) => {
  const pages: [string, string, RegExp, string][] = [
    ['/json-beautifier/', 'Beautify JSON with one click', /JSON Beautifier/, 'Raw'],
    ['/json-unescape/', 'Unescape a JSON string', /JSON Unescape/, 'Raw'],
    ['/json-to-excel/', 'Convert JSON to Excel (CSV)', /JSON to Excel/, 'Convert'],
    ['/json-compare/', 'Compare two JSON files', /JSON Compare/, 'Compare'],
  ]
  for (const [path, h1, title, tab] of pages) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1)
    await expect(page).toHaveTitle(title)
    await expect(page.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true')
  }
})
