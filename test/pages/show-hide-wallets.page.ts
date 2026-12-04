import BasePage from './base.page.ts'

class ShowHideWalletsPage extends BasePage {
    private readonly list = '[data-testid="section-manage-recovery-phrase"]'


    get toggles() { return $$(`${this.list} [data-testid^="tgl-li-wallets-"]`) }

    get btnSave() { return $('[data-testid="btn-save"]') }

    async switchOn(index: number) {
        await this.toggles[index].click()
    }

    async clickSave() {
        await this.btnSave.click()
    }
}

export default new ShowHideWalletsPage()
