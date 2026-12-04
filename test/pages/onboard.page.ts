import BasePage from './base.page.ts'

class OnboardPage extends BasePage {
    get btnGetStarted() { return $('[data-testid="btn-get-started"]') }
    get btnCreateNewWallet() { return $('[data-testid="btn-manual-create"]') }

    get inputPassword() { return $('[data-testid="input-new-password"]') }
    get inputRepeatPassword() { return $('[data-testid="input-repeat-password"]') }
    get checkboxTerms() { return $('input[name="termsAccepted"]') }
    get checkboxTermsClickArea() {
        return $('[data-key="onboard-term-and-conditions-check"] label[data-id="checkbox"]')
    }

    get btnContinue() { return $('[data-testid="btn-continue"]') }

    async open() {
        await super.open('/onboard')
    }

    async startNewWallet() {
        await this.btnGetStarted.click()
        await this.btnCreateNewWallet.click()
    }

    async setPassword(password: string) {
        await this.inputPassword.setValue(password)
        await this.inputRepeatPassword.setValue(password)
    }

    async acceptTerms() {
        await this.checkboxTermsClickArea.click()
    }

    async clickContinue() {
        await this.btnContinue.click()
    }
}
export default new OnboardPage()
