// Captures README screenshots from the running preview (npm run preview).
import { chromium } from "@playwright/test";
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 300)));
await page.goto("http://localhost:4300/#/campaigns");
await page.getByLabel("Nome").fill("Promoção de Natal");
await page.getByLabel("Público").fill("21700");
await page.getByRole("button", { name: "Criar" }).click();
await page.getByRole("status").waitFor();
await page.evaluate(() => { location.hash = "#/analytics"; });
await page.getByText("Mensagens por canal").waitFor();
await page.waitForTimeout(400);
await page.screenshot({ path: "docs/analytics.png" });
await page.route("http://localhost:4302/**", (r) => r.abort());
await page.evaluate(() => { location.hash = "#/"; });
await page.getByTestId("fallback-analytics").waitFor();
await page.screenshot({ path: "docs/fallback.png" });
await browser.close();
