import BasePage from './base.page.ts'

class WalletManagementPage extends BasePage {
    get btnAvatar() { return $('[data-testid="wallet-picker-avatar"]') }

    private readonly section = '[data-testid="section-Recovery phrase"]'

    get btnRecoveryPhraseMenu() { return $(`${this.section} [data-testid="icon-btn-wallet-section-options"]`) }
    get menuShowOrHideWallets() { return $('[data-testid="li-recovery-phrase-show-or-hide"]') }
    get recoveryPhraseWallets() { return $$(`${this.section} [data-testid^="li-wallets-"]`) }
    get recoveryPhraseWalletNames() { return $$(`${this.section} [data-testid="text-wallet-name"]`) }

    async open() {
        await this.btnAvatar.click()
    }

    async openShowOrHideWallets() {
        await this.btnRecoveryPhraseMenu.click()
        await this.menuShowOrHideWallets.click()
    }

    async getRecoveryPhraseWalletAddresses(): Promise<string[]> {
        const addresses: string[] = []
        for (const row of await this.recoveryPhraseWallets) {
            addresses.push(await this.walletAddressOf(row))
        }
        return addresses
    }
}

export default new WalletManagementPage()
