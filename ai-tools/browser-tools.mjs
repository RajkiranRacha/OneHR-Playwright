
import { chromium } from '@playwright/test';

let browser;
let page;

export async function openBrowser(url) {
    browser = await chromium.launch({
        headless: false
    });

    page = await browser.newPage();

    await page.goto(url);

    return {
        title: await page.title(),
        url: page.url()
    };
}

export async function getPageContent() {
    if (!page) {
        throw new Error('Browser is not initialized');
    }

    return await page.locator('body').innerText();
}

export async function closeBrowser() {
    if (browser) {
        await browser.close();
        browser = undefined;
        page = undefined;
    }
}
