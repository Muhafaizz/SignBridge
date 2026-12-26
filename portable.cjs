// Produce a self-contained UI. ML features still fetch external model assets on demand.
const fs = require("node:fs");
const read = (path) => fs.readFileSync(path, "utf8");
const name = read("index.html").match(/<title>(\w+)/)[1];
const style = read("style.css").replace(
  /url\((fonts\/[^)]+\.ttf)\)/g,
  (_, file) =>
    "url(data:font/ttf;base64," +
    fs.readFileSync(file).toString("base64") +
    ")",
);
const page = read("index.html")
  .replace(
    /<link rel="stylesheet" href="style.css"\s*\/>/,
    () => "<style>\n/*" + read("fonts/OFL.txt") + "*/\n" + style + "</style>",
  )
  .replace(
    /<script src="([a-z]+\.js)"><\/script>/g,
    (_, file) => "<script>\n" + read(file) + "\n</script>",
  );
if (/<script src=|<link rel="stylesheet"/.test(page))
  throw Error("Some application files were not embedded");
fs.writeFileSync(name + ".html", page);
