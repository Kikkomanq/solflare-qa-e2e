import { step } from '@wdio/allure-reporter'
import OnboardPage from '../pages/onboard.page.ts'
import WalletManagementPage from '../pages/wallet-management.page.ts'
import ShowHideWalletsPage from '../pages/show-hide-wallets.page.ts'
import { TEST_PASSWORD } from '../data/test-data.ts'

describe('Wallet management', () => {
    it('adds two wallets from the recovery phrase via "Show or hide wallets"', async () => {
        await step('Step 1: Go to https://solflare.com/onboard', async () => {
            await OnboardPage.open()
        })

        await step('Step 2: Click on button Get started', async () => {
            await OnboardPage.clickGetStarted()
        })

        await step('Step 2a: Click on button Create new wallet', async () => {
            await OnboardPage.clickCreateNewWallet()
        })

        await step('Step 3: Enter password', async () => {
            await OnboardPage.enterPassword(TEST_PASSWORD)
        })

        await step('Step 4: Enter the same password to the second input field', async () => {
            await OnboardPage.enterRepeatPassword(TEST_PASSWORD)
        })

        await step('Step 5: Check I agree to the Terms of Service and Privacy Policy', async () => {
            await OnboardPage.checkTermsAndPrivacy()
            await expect(OnboardPage.checkboxTerms).toBeSelected()
        })

        await step('Step 6: Click on button Continue', async () => {
            await OnboardPage.clickContinue()
        })

        await step('Step 7: Click on button Wallet management (avatar in the header)', async () => {
            await WalletManagementPage.clickWalletManagement()
        })

        await step('Step 8: Verify that the Main wallet is displayed', async () => {
            await expect(WalletManagementPage.recoveryPhraseWalletNames[0]).toHaveText('Main Wallet')
        })

        await step('Step 9: Click on button "Three dots" next to the RECOVERY PHRASE label', async () => {
            await WalletManagementPage.clickRecoveryPhraseThreeDots()
        })

        await step('Step 10: Click on button Show or hide wallets', async () => {
            await WalletManagementPage.clickShowOrHideWallets()
        })

        await step('Step 11: Verify that the first toggle is disabled', async () => {
            await expect(ShowHideWalletsPage.toggles[0]).toBeDisabled()
        })

        await step('Step 12: Verify that the first toggle is on', async () => {
            await expect(ShowHideWalletsPage.toggles[0]).toHaveAttribute('aria-checked', 'true')
        })

        const originalWallet = await ShowHideWalletsPage.getWalletAddress(0)

        // step() returns what its function returns.
        const addedWallets = await step('Step 13: Select the 3rd and 4th list item', async () => {
            await ShowHideWalletsPage.selectItem(2)
            await ShowHideWalletsPage.selectItem(3)
            await expect(ShowHideWalletsPage.toggles[2]).toHaveAttribute('aria-checked', 'true')
            await expect(ShowHideWalletsPage.toggles[3]).toHaveAttribute('aria-checked', 'true')
            return [
                await ShowHideWalletsPage.getWalletAddress(2),
                await ShowHideWalletsPage.getWalletAddress(3),
            ]
        })

        await step('Step 14: Click on button Save', async () => {
            await ShowHideWalletsPage.clickSave()
        })

        await step('Expected: recovery phrase list has the original wallet + 2 new ones', async () => {
            await expect(WalletManagementPage.recoveryPhraseWallets).toBeElementsArrayOfSize(3)
            const listed = await WalletManagementPage.getRecoveryPhraseWalletAddresses()
            expect(listed).toEqual([originalWallet, addedWallets[0], addedWallets[1]])
        })
    })
})
