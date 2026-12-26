// Optional, networked integration test with real model weights and a public fixture.
// Usage: node tests/model.cjs chrome [directory-of-cached-test-files]
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const cache = process.argv[3];
const cached = (url) =>
  path.join(cache, url.split("?")[0].slice(8).replaceAll("/", "_"));
(async () => {
  const browser = await chromium.launch({
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: process.argv[2] || "chrome" }),
    args: [
      "--enable-unsafe-swiftshader",
      "--use-gl=angle",
      "--use-angle=swiftshader",
    ],
  });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(150000);
    if (cache)
      await p.context().route(/^https?:/, async (r) => {
        const file = cached(r.request().url());
        if (!fs.existsSync(file)) return r.abort();
        return r.fulfill({
          path: file,
          headers: {
            "access-control-allow-origin": "*",
            "cross-origin-resource-policy": "cross-origin",
          },
          contentType: file.endsWith("js")
            ? "text/javascript"
            : file.endsWith("wasm")
              ? "application/wasm"
              : file.endsWith("json")
                ? "application/json"
                : "application/octet-stream",
        });
      });
    await p.goto(
      pathToFileURL(path.resolve(process.argv[4] || "index.html")).href,
    );
    const fixture = async (url) => {
      if (cache) return fs.readFileSync(cached(url));
      const res = await fetch(url);
      assert.ok(res.ok);
      return Buffer.from(await res.arrayBuffer());
    };
    await p.click("[data-id=V]");
    await p.click("#practiceBtn");
    await p.setInputFiles("#photo", {
      name: "hand.jpg",
      mimeType: "image/jpeg",
      buffer: await fixture(
        "https://storage.googleapis.com/mediapipe-assets/victory.jpg",
      ),
    });
    await p.waitForFunction(
      () => !document.querySelector("#start").dataset.loading,
    );
    const hint = await p.locator("#hint").innerText();
    assert.match(hint, /Pola jari sesuai/);
    assert.equal(await p.locator(".tiles .done").count(), 0);
    console.log(
      "PASS: MediaPipe on a photo, target V, no camera progress granted",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
