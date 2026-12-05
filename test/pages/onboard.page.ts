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

    async clickGetStarted() {
        await this.click(this.btnGetStarted, 'Get started button')
    }

    async clickCreateNewWallet() {
        await this.click(this.btnCreateNewWallet, 'Create new wallet button')
    }

    async enterPassword(password: string) {
        await this.type(this.inputPassword, password, 'password field', true)
    }

    async enterRepeatPassword(password: string) {
        await this.type(this.inputRepeatPassword, password, 'repeat password field', true)
    }

    async checkTermsAndPrivacy() {
        await this.click(this.checkboxTermsClickArea, 'Terms of Service checkbox')
    }

    async clickContinue() {
        await this.click(this.btnContinue, 'Continue button')
    }
}
export default new OnboardPage()
