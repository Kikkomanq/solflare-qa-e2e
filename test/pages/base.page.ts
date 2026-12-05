export default class BasePage {
    async open(path: string) {
        await browser.url(path)
    }

    protected async walletAddressOf(row: WebdriverIO.Element) {
        const testId = await row.getAttribute('data-testid') ?? ''
        return testId.replace('li-wallets-', '')
    }
}
