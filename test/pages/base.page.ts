import type { ChainablePromiseElement } from 'webdriverio'
import { log } from '../utils/logger.ts'
import { injectMutationAfter } from '../utils/mutations.ts'

export default class BasePage {
    async open(path: string) {
        log.info(`Open: ${path}`)
        await browser.url(path)
    }

    protected async click(element: ChainablePromiseElement, name: string) {
        log.info(`Click: ${name}`)
        await element.click()
        await injectMutationAfter(name)
    }

    protected async type(element: ChainablePromiseElement, value: string, name: string, secret = false) {
        const shown = secret ? '*****' : value
        log.info(`Type: "${shown}" into ${name}`)
        await element.setValue(value)
    }

    protected async walletAddressOf(row: WebdriverIO.Element) {
        const testId = await row.getAttribute('data-testid') ?? ''
        return testId.replace('li-wallets-', '')
    }
}
