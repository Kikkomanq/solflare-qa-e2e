import { log } from './logger.ts'

type Mutation = {
    description: string
    afterClick: string
    caughtBy: string
    target: string
    index?: number
    attribute?: Record<string, string>
    text?: string
    enable?: boolean
    blockClicks?: boolean
}

const RECOVERY_SECTION = '[data-testid="section-Recovery phrase"]'
const SHOW_HIDE_LIST = '[data-testid="section-manage-recovery-phrase"]'

export const MUTATIONS: Record<string, Mutation> = {
    'main-wallet-renamed': {
        description: 'First wallet is called "Wallet 1" instead of "Main Wallet"',
        afterClick: 'Wallet management avatar',
        caughtBy: 'Step 8',
        target: `${RECOVERY_SECTION} [data-testid="text-wallet-name"]`,
        text: 'Wallet 1',
    },

    'first-toggle-enabled': {
        description: 'Main wallet toggle can be switched off (not disabled)',
        afterClick: 'Show or hide wallets menu item',
        caughtBy: 'Step 11',
        target: `${SHOW_HIDE_LIST} [data-testid^="tgl-li-wallets-"]`,
        enable: true,
    },

    'first-toggle-off': {
        description: 'Main wallet toggle shows as OFF',
        afterClick: 'Show or hide wallets menu item',
        caughtBy: 'Step 12',
        target: `${SHOW_HIDE_LIST} [data-testid^="tgl-li-wallets-"]`,
        attribute: { 'aria-checked': 'false' },
    },

    'toggle-click-ignored': {
        description: 'Clicking the 3rd toggle does nothing',
        afterClick: 'Show or hide wallets menu item',
        caughtBy: 'Step 13',
        target: `${SHOW_HIDE_LIST} [data-testid^="tgl-li-wallets-"]`,
        index: 2,
        blockClicks: true,
    },

    'wallet-missing-after-save': {
        description: 'After Save, the 3rd wallet is missing from the list',
        afterClick: 'Save button',
        caughtBy: 'Expected result (count)',
        target: `${RECOVERY_SECTION} [data-testid^="li-wallets-"]`,
        index: 2,
        attribute: { 'data-testid': 'mutated-row' },
    },

    'wrong-wallet-after-save': {
        description: 'After Save, the 3rd wallet is a DIFFERENT wallet (count is still 3)',
        afterClick: 'Save button',
        caughtBy: 'Expected result (addresses)',
        target: `${RECOVERY_SECTION} [data-testid^="li-wallets-"]`,
        index: 2,
        attribute: { 'data-testid': 'li-wallets-SomeOtherWalletAddress111111111111' },
    },
}

export async function injectMutationAfter(clickName: string) {
    const name = process.env.MUTATION
    if (!name) {
        return
    }

    const mutation = MUTATIONS[name]
    if (!mutation || mutation.afterClick !== clickName) {
        return
    }

    log.warn(`MUTATION "${name}": ${mutation.description}`)

    await $$(mutation.target)[mutation.index ?? 0].waitForExist()

    await browser.execute((m: Mutation) => {
        const element = document.querySelectorAll<HTMLElement>(m.target)[m.index ?? 0]

        if (m.attribute) {
            for (const [attributeName, value] of Object.entries(m.attribute)) {
                element.setAttribute(attributeName, value)
            }
        }
        if (m.text !== undefined) {
            element.textContent = m.text
        }
        if (m.enable) {
            element.removeAttribute('disabled')
        }
        if (m.blockClicks) {
            element.addEventListener('click', (event) => {
                event.stopImmediatePropagation()
                event.preventDefault()
            }, true)
        }
    }, mutation)
}
