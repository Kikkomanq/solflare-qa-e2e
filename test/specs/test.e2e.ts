describe('e2e', () => {
    it('opens the page', async () => {
        await browser.url('/onboard')
        await expect($('[data-testid="btn-get-started"]')).toBeDisplayed()
    })
})
