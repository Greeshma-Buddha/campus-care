import puppeteer from 'puppeteer';

(async () => {
    try {
        const browser = await puppeteer.launch();
        const page = await browser.newPage();
        page.on('console', msg => console.log('LOG:', msg.text()));
        page.on('pageerror', err => console.log('ERR:', err.message));
        
        await page.setViewport({ width: 1280, height: 800 });
        await page.goto('http://localhost:8080', { waitUntil: 'networkidle2' });
        await page.screenshot({ path: 'preview_screenshot.png' });
        
        await browser.close();
        console.log("Screenshot saved to preview_screenshot.png");
    } catch (e) {
        console.error("Puppeteer error:", e);
    }
})();
