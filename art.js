// Original schematic illustrations. The shapes explain extended digits,
// without reproducing photographs from the teaching reference.
function art(item, quiz = false) {
  const line = "#633d31",
    tan = "#ffc58d",
    light = "#ffdaa9",
    shadow = "#ef9d68";
  const path = (d, fill = tan, w = 3.5) =>
    '<path d="' +
    d +
    '" fill="' +
    fill +
    '" stroke="' +
    line +
    '" stroke-width="' +
    w +
    '"/>';
  function hand(mask, slope = 0) {
    const fingers = [
      [83, 112, 80 + slope, 35],
      [107, 108, 111, 22],
      [131, 112, 143, 39],
      [154, 120, 178, 68],
    ];
    if (mask === "01100") {
      fingers[0][2] = 60;
      fingers[1][2] = 133;
    }
    if (mask === "00001") fingers[3][2] = 163;
    const stroke = (p, color, w) =>
      '<path d="' +
      p +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="' +
      w +
      '"/>';
    const extended = fingers
      .map(([x, y, xx, yy], i) =>
        mask[i + 1] === "1"
          ? "M" + x + " " + (y + 12) + " L" + xx + " " + yy
          : "",
      )
      .filter(Boolean);
    const body =
      "M69 119Q69 105 86 105L144 106Q166 106 165 127L161 159Q159 179 145 192L146 222H77L78 195Q56 179 57 151Z";
    let svg =
      path(body) +
      extended.map((d) => stroke(d, line, 26)).join("") +
      extended.map((d) => stroke(d, tan, 19.5)).join("") +
      path("M72 117Q100 108 158 123L153 146L70 147Z", tan, 0);
    svg += path(
      "M160 137Q158 182 136 188V217H81V202Q84 196 99 194Q142 191 160 137Z",
      shadow,
      0,
    );
    if (mask[0] === "1") {
      const up = mask === "10000" || mask === "11111" || mask === "11100";
      const d =
        mask === "10000"
          ? "M69 161Q40 146 49 111L66 67Q72 42 85 54Q93 60 87 82L83 128"
          : up
            ? "M76 181Q61 171 48 145L19 108Q13 94 25 92Q38 90 51 104L84 136"
            : "M76 188Q59 177 48 159Q42 151 17 148Q2 145 7 134Q13 123 31 124L75 129";
      svg += path(d);
      svg += path("M75 140q19 7 22 28", "none", 2.6);
    }
    fingers.forEach(([x, y], i) => {
      if (mask[i + 1] === "1") return;
      svg +=
        '<g transform="translate(' +
        x +
        " " +
        (y - 7) +
        ") rotate(" +
        (i * 5 - 5) +
        ')">' +
        path("M-12 9Q-13 -4 0 -5Q13 -5 12 9L11 31Q9 44 -2 43Q-12 41 -12 30Z") +
        path("M-7 28Q-6 22 5 24L6 31Q4 37 -6 34Z", light, 1.6) +
        "</g>";
    });
    if (mask[0] === "0")
      svg +=
        path(
          "M76 184C54 171 49 145 65 136L104 118Q121 111 126 123Q130 134 116 141L88 155Q100 160 100 172",
        ) + path("M102 122q7 1 9 12l9-5q3-13-8-12Z", light, 1.8);
    svg +=
      path("M76 203Q112 211 147 203L150 228H73Z", "#276859") +
      stroke("M86 211v13M95 212v13M104 213v12", "#559583", 3);
    return svg;
  }
  let pose = "";
  if (item.masks.length === 1)
    pose = '<g transform="translate(100 16)">' + hand(item.masks[0]) + "</g>";
  else if (item.id === "H")
    pose =
      '<g transform="translate(58 32) scale(.86)">' +
      hand("01100") +
      '</g><g transform="translate(119 190) rotate(-90) scale(.86)">' +
      hand("01000") +
      "</g>";
  else {
    const gap = item.id === "A" || item.id === "W" ? -4 : 21;
    const incline = item.id === "A" ? -67 : 0;
    pose =
      '<g transform="translate(' +
      (200 - gap) +
      ' 34) scale(-.9 .9)">' +
      hand(item.masks[0], incline) +
      '</g><g transform="translate(' +
      (200 + gap) +
      ' 34) scale(.9)">' +
      hand(item.masks[1], incline) +
      "</g>";
  }
  return (
    '<svg viewBox="0 0 400 260" class="hand" role="img" aria-label="' +
    (quiz ? "Tebak pola jari" : item.group + " " + item.id) +
    '" stroke-linejoin="round" stroke-linecap="round">' +
    pose +
    "</svg>"
  );
}
