const Bridge = (() => {
  const lessons = [
    [
      "L",
      "Luruskan telunjuk ke atas dan rentangkan ibu jari ke samping.",
      "Lipat tiga jari lainnya. Periksa sudut siku-siku di antara ibu jari dan telunjuk.",
      "11000",
    ],
    [
      "I",
      "Angkat kelingking dengan empat jari lainnya terlipat.",
      "Jaga kelingking tetap tegak. Letakkan ibu jari di depan jari yang terlipat.",
      "00001",
    ],
    [
      "V",
      "Rentangkan telunjuk dan jari tengah hingga membentuk huruf V.",
      "Lipat kedua jari lainnya dan tahan dengan ibu jari. Periksa jarak kedua ujung jari.",
      "01100",
    ],
    [
      "H",
      "Tegakkan telunjuk dan jari tengah membentuk V.",
      "Letakkan telunjuk tangan lain melintang di tengah kedua jari.",
      "01100",
      "01000",
    ],
    [
      "A",
      "Buka ibu jari dan telunjuk kedua tangan.",
      "Pertemukan kedua ujung telunjuk di atas dan kedua ujung ibu jari di bawah membentuk segitiga.",
      "11000",
      "11000",
    ],
    [
      "W",
      "Bentuk huruf L dengan kedua tangan secara berhadapan.",
      "Temukan kedua ujung ibu jari di tengah sambil menjaga kedua telunjuk tegak.",
      "11000",
      "11000",
    ],
    [
      "1",
      "Angkat telunjuk dari kepalan tangan.",
      "Lipat ibu jari di depan tiga jari lainnya.",
      "01000",
    ],
    [
      "2",
      "Buka telunjuk dan jari tengah.",
      "Rentangkan keduanya seperti huruf V. Konteks angka membedakannya dari huruf V.",
      "01100",
    ],
    [
      "3",
      "Angkat telunjuk, jari tengah, dan jari manis.",
      "Lipat kelingking dan tahan dengan ibu jari.",
      "01110",
    ],
    [
      "4",
      "Rentangkan semua jari kecuali ibu jari.",
      "Lipat ibu jari di depan telapak tangan.",
      "01111",
    ],
    [
      "5",
      "Buka telapak tangan dan rentangkan kelima jari.",
      "Jaga jarak antarjari agar semuanya terlihat jelas.",
      "11111",
    ],
    [
      "6",
      "Buka lima jari pada satu tangan.",
      "Di sebelahnya, kepalkan tangan lain dan buka hanya ibu jari.",
      "11111",
      "10000",
    ],
    [
      "7",
      "Tampilkan telapak terbuka dengan lima jari.",
      "Pada tangan lain, angkat telunjuk dan jari tengah membentuk V.",
      "11111",
      "01100",
    ],
    [
      "8",
      "Tampilkan telapak terbuka dengan lima jari.",
      "Pada tangan lain, rentangkan ibu jari, telunjuk, dan jari tengah.",
      "11111",
      "11100",
    ],
    [
      "9",
      "Buka kelima jari di satu tangan.",
      "Angkat empat jari di tangan lain dan lipat ibu jarinya.",
      "11111",
      "01111",
    ],
    [
      "10",
      "Buka telapak kedua tangan.",
      "Rentangkan sepuluh jari dan dekatkan kedua ibu jari.",
      "11111",
      "11111",
    ],
  ].map(([id, one, two, ...masks]) => ({
    id,
    one,
    two,
    masks,
    group: /\d/.test(id) ? "Angka" : "Huruf",
  }));
  const label = [
    "ibu jari",
    "telunjuk",
    "jari tengah",
    "jari manis",
    "kelingking",
  ];
  const dist = (a, b) =>
    Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
  function readHand(p) {
    if (
      !Array.isArray(p) ||
      p.length !== 21 ||
      p.some(
        (q) =>
          !q ||
          !Number.isFinite(q.x) ||
          !Number.isFinite(q.y) ||
          !Number.isFinite(q.z ?? 0),
      )
    )
      return null;
    const width = dist(p[5], p[17]);
    if (width < 0.025) return null;
    let bits =
      dist(p[4], p[5]) > 0.83 * width && dist(p[4], p[17]) > 1.25 * width
        ? "1"
        : "0";
    for (const base of [5, 9, 13, 17]) {
      const tip = p[base + 3],
        mid = p[base + 1];
      const extended =
        dist(tip, p[0]) > 1.12 * dist(mid, p[0]) &&
        dist(tip, p[base]) > 1.38 * dist(mid, p[base]);
      bits += extended ? "1" : "0";
    }
    return { bits };
  }
  function checkPose(id, hands) {
    const target = lessons.find((l) => l.id === id);
    if (
      !target ||
      !Array.isArray(hands) ||
      hands.length !== target.masks.length
    )
      return {
        match: false,
        hint:
          "Tampilkan " + (target?.masks.length || 1) + " tangan secara utuh.",
      };
    const reads = hands.map(readHand);
    if (reads.some((r) => !r))
      return { match: false, hint: "Dekatkan tangan dan periksa pencahayaan." };
    const compare = (masks) =>
      masks.flatMap((m, j) =>
        label
          .map((name, i) =>
            reads[j].bits[i] === m[i]
              ? null
              : (m[i] === "1" ? "Buka " : "Lipat ") +
                name +
                (masks.length === 2 ? " pada tangan " + (j + 1) : "") +
                ".",
          )
          .filter(Boolean),
      );
    let misses = compare(target.masks),
      flipped = compare(target.masks.slice().reverse());
    if (flipped.length < misses.length) misses = flipped;
    return {
      match: misses.length === 0,
      hint: misses[0] || "Pola jari sesuai. Cek arah dan jarak dengan contoh.",
    };
  }
  function hold(prev, match, now) {
    const start =
      match && prev?.match && now - prev.last < 450 ? prev.start : now;
    const fraction = match ? Math.min(1, (now - start) / 1200) : 0;
    return { start, last: now, match, fraction, done: fraction === 1 };
  }
  function shuffle(items) {
    let a = items.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function deck() {
    return shuffle(lessons).map((l) => ({
      id: l.id,
      options: shuffle([
        l.id,
        ...shuffle(lessons.filter((x) => x.group === l.group && x !== l))
          .slice(0, 3)
          .map((x) => x.id),
      ]),
    }));
  }
  function stats(progress) {
    const list = lessons.map((x) => progress[x.id] || {});
    return {
      self: list.filter((x) => x.self).length,
      camera: list.filter((x) => x.camera).length,
      seen: list.filter((x) => x.self || x.camera).length,
    };
  }
  return { lessons, readHand, checkPose, hold, deck, stats };
})();
if (typeof module !== "undefined") module.exports = Bridge;
