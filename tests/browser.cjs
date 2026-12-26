const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path"),
  { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: process.argv[2] || "chrome" },
  );
  try {
    const p = await browser.newPage({
      offline: true,
      viewport: { width: 1366, height: 768 },
    });
    p.setDefaultTimeout(8000);
    const errors = [],
      requests = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (/^https?:/.test(r.url())) requests.push(r.url());
    });
    const click = (selector) => p.locator(selector).click(),
      text = (selector) => p.locator(selector).innerText(),
      count = (selector) => p.locator(selector).count();
    await p.goto(
      pathToFileURL(path.resolve(process.argv[3] || "index.html")).href,
    );
    const cd = await p.context().newCDPSession(p);
    const heap = async () => {
      await cd.send("HeapProfiler.collectGarbage");
      return (
        (await cd.send("Runtime.getHeapUsage")).usedSize / 1048576
      ).toFixed(2);
    };
    console.log(
      process.platform,
      require("node:os").release(),
      browser.version(),
      "JS heap MiB initial",
      await heap(),
    );
    const layout = async () => {
      for (const width of [320, 390, 768, 1024, 1366]) {
        await p.setViewportSize({ width, height: 820 });
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "Overflow at " + width,
        );
      }
    };
    assert.equal(await count(".tiles button"), 16);
    await layout();
    for (let i = 0; i < 16; i++) {
      assert.equal(await count("#lesson .hand"), 1);
      await click("#next");
    }
    await click("#self");
    await click("#next");
    await click("#prev");
    assert.ok(await p.isDisabled("#self"));
    await click("[data-tab=library]");
    assert.equal(await count(".library button"), 16);
    await layout();
    await click("[data-filter=Angka]");
    assert.equal(await count(".library button"), 10);
    await click("[data-filter=Huruf]");
    assert.equal(await count(".library button"), 6);
    await click("[data-id=W]");
    assert.match(await text("#lesson"), /Huruf W/);
    await click("#practiceBtn");
    await layout();
    await p.evaluate(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        value: {
          getUserMedia: () =>
            Promise.reject(new DOMException("denied", "NotAllowedError")),
        },
        configurable: true,
      });
    });
    await click("#start");
    await p.waitForSelector("#hint.error");
    assert.match(await text("#hint"), /izin ditolak/);
    await click("#return");
    await click("[data-tab=quiz]");
    await layout();
    for (let i = 0; i < 16; i++) {
      await p.locator(".choices button").first().click();
      assert.equal(await count(".choices .correct"), 1);
      assert.equal(await count(".choices :disabled"), 4);
      await click("#advance");
    }
    assert.match(await text("#page"), /selesai/);
    await click("#again");
    await click("[data-tab=progress]");
    assert.equal(await count(".tiles .done"), 1);
    await click("#reset");
    await click("#clear");
    assert.equal(await count(".tiles .done"), 0);
    await click("#info");
    await p.keyboard.press("Escape");
    assert.ok(await p.isHidden("#guide"));
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    console.log("PASS, offline smoke test, JS heap MiB after", await heap());
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
