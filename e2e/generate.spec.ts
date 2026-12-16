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
  await expect(page).toHaveURL(/\/developer\/jwt-decoder$/)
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

test('a query result can replace the JSON, and the original comes back in one click', async ({ page }) => {
  await page.goto('/')
  await typeJson(page, '{"name": "Asha", "city": "Pune"}')
  await openTool(page, 'Query')
  await page.getByRole('textbox', { name: 'JSONPath query' }).fill('$.city')
  await page.getByRole('button', { name: 'Replace JSON with result' }).click()
  await expect(page.locator('.cm-content')).not.toContainText('Asha')
  await page.getByRole('button', { name: 'Restore original' }).click()
  await expect(page.locator('.cm-content')).toContainText('Asha')
})

test('JSON can be pasted straight into an empty tree view', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Tree' }).click()
  await expect(page.getByRole('heading', { name: 'No JSON yet' })).toBeVisible()
  await page.evaluate(() => {
    const data = new DataTransfer()
    data.setData('text/plain', '{"pasted": true}')
    window.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data }))
  })
  await expect(page.locator('.view')).toContainText('pasted')
})

test('Ctrl and the mouse wheel zoom the graph, and the zoom buttons are shown', async ({ page }) => {
  await page.goto('/')
  await typeJson(page, '{"a": {"b": 1}}')
  await page.getByRole('tab', { name: 'Graph' }).click()
  await expect(page.getByText('Tip: Ctrl + mouse wheel to zoom')).toBeVisible()
  await page.getByTestId('graph').hover()
  await page.keyboard.down('Control')
  await page.mouse.wheel(0, -100)
  await page.keyboard.up('Control')
  await expect(page.locator('.zoom-label')).toHaveText('110%')
})
