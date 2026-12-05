import BasePage from './base.page.ts'

class ShowHideWalletsPage extends BasePage {
    private readonly list = '[data-testid="section-manage-recovery-phrase"]'


    get listItems() { return $$(`${this.list} [data-testid^="li-wallets-"]`) }
    get toggles() { return $$(`${this.list} [data-testid^="tgl-li-wallets-"]`) }

    get btnSave() { return $('[data-testid="btn-save"]') }

    async selectItem(index: number) {
        await this.toggles[index].click()
    }

    async clickSave() {
        await this.btnSave.click()
    }

    async getWalletAddress(index: number) {
        const rows = await this.listItems
        return this.walletAddressOf(rows[index])
    }
}

export default new ShowHideWalletsPage()
