import { expect, test } from '@playwright/test'

const cases = [
  { path: '/python-dict-to-json/', input: "{'active': True, 'phone': None}", button: 'Repair', expected: '"phone": null' },
  { path: '/json-repair/', input: "{name: 'Asha',}", button: 'Repair', expected: '"name": "Asha"' },
  { path: '/json-formatter-big-numbers/', input: '{"orderId":12345678901234567890}', button: 'Beautify', expected: '"orderId": 12345678901234567890' },
]

for (const c of cases) {
  test(`${c.path} does what its page says`, async ({ page }) => {
    await page.goto(c.path)
    await page.locator('.cm-content').click()
    await page.keyboard.press('Control+a')
    await page.keyboard.insertText(c.input)
    await page.locator(`button:has-text("${c.button}")`).first().click()
    await expect(page.locator('.cm-content')).toContainText(c.expected)
    await expect(page.locator('.faq-example')).toBeVisible()
  })
}
