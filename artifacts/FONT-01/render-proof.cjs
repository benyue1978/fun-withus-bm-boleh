const { chromium } = require("@playwright/test");
const { pathToFileURL, fileURLToPath } = require("node:url");
const path = require("node:path");
const fs = require("node:fs");

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.FONT_PROOF_CHROME ? { executablePath: process.env.FONT_PROOF_CHROME } : {}),
  });
  const page = await browser.newPage({ viewport: { width: 900, height: 850 }, deviceScaleFactor: 1 });
  const requests = [];
  page.on("request", request => requests.push(request.url()));
  await page.goto(pathToFileURL(path.resolve("artifacts/FONT-01/font-proof.html")).href);
  await page.evaluate(() => document.fonts.ready);
  const session = await page.context().newCDPSession(page);
  await session.send("DOM.enable");
  await session.send("CSS.enable");
  const { root } = await session.send("DOM.getDocument");
  const selected = {};
  for (const selector of ["h1", "h2", "section:nth-of-type(2) p", ".fallback", ".body-fallback"]) {
    const { nodeId } = await session.send("DOM.querySelector", { nodeId: root.nodeId, selector });
    selected[selector] = (await session.send("CSS.getPlatformFontsForNode", { nodeId })).fonts;
  }
  const external = requests.filter(url => /^https?:/.test(url));
  if (external.length) throw new Error("External requests: " + external.join(", "));
  for (const selector of ["h1", "h2", "section:nth-of-type(2) p"]) {
    if (!selected[selector].some(font => font.isCustomFont && font.glyphCount > 0))
      throw new Error("Local font missing for " + selector);
  }
  for (const selector of [".fallback", ".body-fallback"]) {
    if (!selected[selector].length || selected[selector].some(font => font.isCustomFont))
      throw new Error("System fallback missing for " + selector);
  }
  await page.screenshot({ path: "artifacts/FONT-01/font-proof.png", fullPage: true });
  fs.writeFileSync("artifacts/FONT-01/render-report.json", JSON.stringify({
    browser: browser.version(), selected, externalRequests: external,
    requests: requests.map(url => url.startsWith("file:") ? path.relative(process.cwd(), fileURLToPath(url)) : url),
    note: "File URLs are local. Fallback rows explicitly select system fonts."
  }, null, 2) + "\n");
  await browser.close();
})().catch(error => { console.error(error); process.exitCode = 1; });
