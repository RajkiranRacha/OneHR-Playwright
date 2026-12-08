
import {
    openBrowser,
    getPageContent,
    closeBrowser
} from '../ai-tools/browser-tools.mjs';

async function testBrowserTools() {
    try {
        console.log('Opening browser...');

        const result = await openBrowser('https://nforce-one-hr-git-dev-nforce-one.vercel.app/dashboard');

        console.log('Page details:', result);

        console.log('\nReading page content...');

        const content = await getPageContent();

        console.log(content.substring(0, 1000));

    } catch (error) {
        console.error(error);
    } finally {
        await closeBrowser();
    }
}

testBrowserTools();
