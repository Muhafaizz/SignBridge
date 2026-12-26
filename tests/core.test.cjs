const test = require("node:test"),
  assert = require("node:assert/strict");
const {
  lessons,
  readHand,
  checkPose,
  hold,
  deck,
  stats,
} = require("../core.js");
function hand(mask, mirror = 1) {
  const pts = [{ x: 0, y: 1, z: 0 }];
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * 0.23;
    for (let k = 0; k < 4; k++) {
      if (j === 0)
        pts.push({
          x: mirror * (mask[j] == "1" ? -0.18 - 0.21 * k : -0.13 + 0.06 * k),
          y: 0.82 - 0.09 * k,
          z: 0,
        });
      else
        pts.push({
          x: mirror * x,
          y: mask[j] == "1" ? 0.46 - k * 0.23 : [0.46, 0.26, 0.37, 0.57][k],
          z: 0,
        });
    }
  }
  return pts;
}
test("single-hand masks mirrored and upright", () => {
  for (const mask of [
    "01000",
    "01100",
    "01110",
    "01111",
    "11111",
    "11000",
    "00001",
    "11001",
    "10000",
  ])
    for (const dir of [1, -1])
      assert.equal(readHand(hand(mask, dir)).bits, mask);
});
test("no credit for absent, invalid or additional hands", () => {
  for (const h of [[], [[]], [hand("11111"), hand("11111")]])
    assert.equal(checkPose("5", h).match, false);
  assert.equal(readHand(Array(21).fill({ x: 0, y: 0 })), null);
});
test("two-hand order independent", () => {
  for (const h of [
    [hand("11111"), hand("10000")],
    [hand("10000"), hand("11111")],
  ])
    assert.ok(checkPose("6", h).match);
});
test("numbers and letters use one consistent pattern per target", () => {
  for (const lesson of lessons.filter((l) => l.masks)) {
    const hands = lesson.masks.map((m) => hand(m));
    assert.ok(checkPose(lesson.id, hands).match, lesson.id);
  }
});
test("specific feedback and no score for incorrect hand", () => {
  const r = checkPose("1", [hand("01100")]);
  assert.equal(r.match, false);
  assert.match(r.hint, /tengah/i);
});
test("hold resets on gaps and mismatches", () => {
  let state = hold(null, true, 0);
  assert.ok(!state.done);
  state = hold(state, true, 1300);
  assert.ok(!state.done);
  for (let i = 1; i <= 13; i++) state = hold(state, true, 1300 + 100 * i);
  assert.ok(state.done);
  assert.equal(hold(state, false, 2800).fraction, 0);
});
test("full quiz has unique options and includes each key", () => {
  const list = deck();
  assert.equal(list.length, lessons.length);
  for (const q of list) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.id));
  }
});
test("progress separates self review and camera practice", () => {
  assert.deepEqual(
    stats({
      5: { self: true, camera: true },
      L: { self: true },
      bad: { camera: true },
    }),
    { self: 2, camera: 1, seen: 2 },
  );
});
