const $ = (id) => document.getElementById(id),
  all = (s) => Array.from(document.querySelectorAll(s));
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let delay;
function toast(msg) {
  $("toast").textContent = msg;
  $("toast").hidden = false;
  clearTimeout(delay);
  delay = setTimeout(() => ($("toast").hidden = true), 3600);
}
function icon(name, size = 18) {
  const paths = {
    plus: "M12 4v16M4 12h16",
    close: "M5 5l14 14M5 19 19 5",
    download: "M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5",
    book: "M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14",
    spark: "M9 4q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9M18 2v7m-3.5-3.5h7",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
    edit: "M14 5l5 5M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1z",
    list: "M8 6h13M8 12h13M8 18h13M3 6h.2M3 12h.2M3 18h.2",
    cards: "M3 6h16v13H3zM7 3h15v12",
    quiz: "M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7",
    chat: "M4 3h16q2 0 2 2v11q0 2-2 2H9l-6 4V5q0-2 1-2Z",
    play: "M6 4l13 8-13 8Z",
    pause: "M7 4h3v16H7zM15 4h3v16h-3z",
    next: "M5 12h14m-6-6 6 6-6 6",
    back: "M19 12H5m6-6-6 6 6 6",
    check: "M4 12l5 5L20 6",
    lock: "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3",
    photo: "M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M16 8h.1",
    camera: "M2 6h13v12H2zM15 10l7-4v12l-7-4",
    help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17h.1",
    chart: "M4 20V10M11 20V4M18 20V8",
    clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 3",
    wave: "M3 10v4M8 5v14M13 2v20M18 8v8M22 10v4",
  };
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="' +
    (["play", "pause"].includes(name) ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
all("[data-icon]").forEach((b) =>
  b.insertAdjacentHTML("afterbegin", icon(b.dataset.icon)),
);
all("[data-close]").forEach(
  (b) => (b.onclick = () => b.closest("dialog").close()),
);
const { lessons, checkPose, hold, deck, stats } = Bridge;
const key = "signbridge-v1",
  page = $("page");
let record = { progress: {}, best: 0 },
  local = true;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (
    saved &&
    saved.progress &&
    typeof saved.progress === "object" &&
    Number.isInteger(saved.best)
  )
    record = saved;
} catch {
  local = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(record));
  } catch {
    local = false;
    toast("Progres hanya tersimpan selama sesi ini.");
  }
}
let idx = 0,
  filter = "Semua",
  mode = "study",
  questions = [],
  q = 0,
  score = 0,
  answered = false;
let camera = null,
  detector = null,
  job = 0,
  frame = 0,
  state = null;
const lesson = () => lessons[idx];
function stop() {
  job++;
  clearTimeout(frame);
  state = null;
  camera?.getTracks().forEach((track) => track.stop());
  camera = null;
  detector?.close();
  detector = null;
}
function mark(type) {
  const id = lesson().id;
  record.progress[id] = { ...record.progress[id], [type]: true };
  save();
}
function heading(title, sub, meter = false) {
  const done = stats(record.progress).seen;
  return (
    '<div class="heading row"><div><div class="eyebrow">BISINDO &nbsp; / &nbsp; TINGKAT DASAR</div><h1>' +
    title +
    "</h1><p>" +
    sub +
    "</p></div>" +
    (meter
      ? '<div class="meter"><div class="row"><small>Progres belajar</small><small>' +
        done +
        ' / 16</small></div><progress value="' +
        done +
        '" max="16" aria-label="Progres belajar"></progress></div>'
      : "") +
    "</div>"
  );
}
function grid() {
  return (
    '<div class="tiles">' +
    lessons
      .map(
        (l, i) =>
          '<button data-id="' +
          l.id +
          '" class="' +
          (mode === "study" && idx === i ? "active " : "") +
          (record.progress[l.id] ? "done" : "") +
          '" aria-label="' +
          l.group +
          " " +
          l.id +
          '">' +
          l.id +
          "</button>",
      )
      .join("") +
    "</div>"
  );
}
function go(next) {
  stop();
  mode = next;
  all("nav button").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.tab === mode),
  );
  if (mode === "study") study();
  else if (mode === "library") library();
  else if (mode === "quiz") quizPage();
  else progressPage();
}
function study() {
  const l = lesson(),
    done = record.progress[l.id]?.self;
  page.innerHTML =
    heading(
      "Latihan bentuk tangan",
      "Pilih isyarat, amati posisi jari, lalu coba sendiri.",
      true,
    ) +
    '<article class="split" id="lesson"><div class="visual"><span class="big">' +
    l.id +
    '</span><span class="pill">' +
    l.masks.length +
    " tangan</span>" +
    art(l) +
    '<small>Skema jari</small></div><div class="steps"><div class="row"><h2>' +
    l.group +
    " " +
    l.id +
    '</h2><span class="pill">Materi ' +
    (idx + 1) +
    ' / 16</span></div><div class="flex"><b>1</b><p>' +
    l.one +
    '</p></div><div class="flex"><b>2</b><p>' +
    l.two +
    '</p></div><div class="actions"><button id="practiceBtn" class="primary">' +
    icon("camera") +
    'Coba kamera</button><button id="self">' +
    icon("check") +
    (done ? "Sudah dicoba" : "Tandai dicoba") +
    '</button></div><small>Skema menunjukkan jari yang dibuka. <a href="https://plb.ulm.ac.id/id/wp-content/uploads/2022/10/3.-SIBI-DAN-BISINDO-KEPADA-MASYARAKAT-DENGAR.pdf#page=' +
    (l.group === "Huruf" ? 16 : 17) +
    '" target="_blank" rel="noopener noreferrer">Cek foto rujukan ↗</a></small></div></article>' +
    '<article class="board"><div class="row"><h2>Pilih isyarat</h2><div class="actions"><button id="prev" aria-label="Sebelumnya">' +
    icon("back") +
    '</button><button id="next" aria-label="Berikutnya">' +
    icon("next") +
    "</button></div></div>" +
    grid() +
    "</article>";
  $("prev").onclick = () => choose(idx - 1);
  $("next").onclick = () => choose(idx + 1);
  $("self").disabled = !!done;
  $("self").onclick = () => {
    mark("self");
    study();
    toast("Latihan mandiri tercatat.");
  };
  $("practiceBtn").onclick = practice;
}
function choose(i) {
  idx = (i + lessons.length) % lessons.length;
  go("study");
  window.scrollTo(0, 0);
}
function library() {
  page.innerHTML =
    heading(
      "Kamus visual",
      "Pilih salah satu skema untuk membuka petunjuk langkah demi langkah.",
    ) +
    '<div class="filters">' +
    ["Semua", "Huruf", "Angka"]
      .map(
        (t) =>
          '<button data-filter="' +
          t +
          '" aria-pressed="' +
          (t === filter) +
          '">' +
          t +
          "</button>",
      )
      .join("") +
    '</div><div class="library">' +
    lessons
      .filter((l) => filter === "Semua" || l.group === filter)
      .map(
        (l) =>
          '<button data-id="' +
          l.id +
          '">' +
          art(l) +
          '<span class="row">' +
          l.group +
          " " +
          l.id +
          icon(record.progress[l.id] ? "check" : "next") +
          "</span></button>",
      )
      .join("") +
    "</div>";
}
function progressPage() {
  const s = stats(record.progress);
  page.innerHTML =
    heading(
      "Progres saya",
      local
        ? "Catatan disimpan di browser pada perangkat ini."
        : "Penyimpanan tidak tersedia. Progres hanya berlaku pada sesi ini.",
      true,
    ) +
    '<div class="stats">' +
    [
      ["Latihan mandiri", s.self],
      ["Pola cocok di kamera", s.camera],
      ["Skor kuis terbaik", record.best],
    ]
      .map(
        ([title, value]) =>
          "<article><p>" +
          title +
          "</p><strong>" +
          value +
          " / 16</strong></article>",
      )
      .join("") +
    '</div><article class="board"><h2>Riwayat latihan</h2><p>Titik hijau menandai materi yang pernah dicoba. Satu materi dapat masuk kedua kategori.</p>' +
    grid() +
    '</article><br><button id="reset">Hapus progres</button>';
  $("reset").onclick = () => $("confirm").showModal();
}
$("clear").onclick = () => {
  record = { progress: {}, best: 0 };
  save();
  questions = [];
  q = score = 0;
  $("confirm").close();
  go("progress");
};
function quizPage() {
  if (!questions.length) {
    questions = deck();
    q = score = 0;
  }
  answered = false;
  if (q === questions.length) {
    record.best = Math.max(record.best, score);
    save();
    page.innerHTML =
      heading("Kuis selesai", "Skor akhir kamu " + score + " dari " + q + ".") +
      '<button class="primary" id="again">Coba lagi</button>';
    $("again").onclick = () => {
      questions = [];
      quizPage();
    };
    return;
  }
  const item = questions[q],
    target = lessons.find((l) => l.id === item.id);
  page.innerHTML =
    '<article id="quiz"><div class="row"><span class="pill">Soal ' +
    (q + 1) +
    " / 16</span><b>Benar " +
    score +
    "</b></div><br><h2>" +
    target.group +
    ' apa yang ditunjukkan?</h2><div class="visual">' +
    art(target, true) +
    '</div><div class="choices">' +
    item.options.map((x) => "<button>" + x + "</button>").join("") +
    '</div><p id="feedback" role="status"></p><button id="advance" class="primary" hidden>Lanjut ' +
    icon("next") +
    "</button></article>";
  all(".choices button").forEach(
    (b) =>
      (b.onclick = () => {
        if (answered) return;
        answered = true;
        const ok = b.textContent === item.id;
        if (ok) score++;
        else b.classList.add("wrong");
        all(".choices button").forEach((x) => {
          x.disabled = true;
          if (x.textContent === item.id) x.classList.add("correct");
        });
        $("feedback").textContent =
          (ok ? "Benar! " : "Jawaban yang sesuai adalah " + item.id + ". ") +
          target.one +
          " " +
          target.two;
        $("advance").hidden = false;
        q++;
        if (q === questions.length) {
          record.best = Math.max(record.best, score);
          save();
        }
      }),
  );
  $("advance").onclick = quizPage;
}
function practice() {
  stop();
  const l = lesson();
  $("lesson").innerHTML =
    '<div id="practice"><video playsinline muted></video><canvas hidden></canvas><div id="preview">Pratinjau kamera atau foto</div>' +
    art(l) +
    '</div><div class="steps"><div class="row"><h2>' +
    l.group +
    " " +
    l.id +
    '</h2><button id="return" class="bare" aria-label="Kembali">' +
    icon("close") +
    "</button></div><p>" +
    l.one +
    " " +
    l.two +
    '</p><div><div role="status" id="hint">Aktifkan kamera dan tahan pola jari selama 1,2 detik. Kamu juga bisa memeriksa foto.</div><progress max="1" value="0" id="held" aria-label="Durasi stabil"></progress></div><div class="actions"><button class="primary" id="start">' +
    icon("camera") +
    'Aktifkan kamera</button><button id="upload">' +
    icon("photo") +
    'Pilih foto</button><input id="photo" type="file" accept="image/jpeg,image/png,image/webp" hidden></div><small>Perlu internet untuk memuat MediaPipe. Foto dan video diproses di browser. Hanya pola jari yang diperiksa.</small></div>';
  $("return").onclick = () => go("study");
  $("start").onclick = () => {
    if (camera || $("start").dataset.loading) {
      practice();
      return;
    }
    run();
  };
  $("upload").onclick = () => $("photo").click();
  $("photo").onchange = () => {
    const file = $("photo").files[0];
    if (file) run(file);
  };
}
function tell(msg, bad = false) {
  $("hint").textContent = msg;
  $("hint").className = bad ? "error" : "";
}
async function run(file) {
  stop();
  const token = job,
    start = $("start"),
    source = document.querySelector("#practice video"),
    canvas = document.querySelector("#practice canvas"),
    ctx = canvas.getContext("2d");
  start.dataset.loading = "true";
  start.textContent = "Batalkan";
  $("held").value = 0;
  canvas.hidden = true;
  $("preview").hidden = false;
  let image;
  try {
    if (file) {
      if (file.size > 10 * 1024 * 1024)
        throw Error("Gunakan foto di bawah 10 MB.");
      image = await createImageBitmap(file);
      if (token !== job) {
        image.close();
        return;
      }
    } else {
      tell("Menunggu izin kamera…");
      if (!navigator.mediaDevices?.getUserMedia)
        throw Error(
          "Kamera tidak tersedia. Gunakan HTTPS atau localhost, atau periksa foto.",
        );
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      });
      if (token !== job) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      camera = stream;
      source.srcObject = stream;
      await source.play();
      if (token !== job) return;
    }
    tell("Memuat model pengenal tangan…");
    const root = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
    const { FilesetResolver, HandLandmarker } = await import(
      root + "/vision_bundle.mjs"
    );
    if (token !== job) return;
    const wasm = await FilesetResolver.forVisionTasks(root + "/wasm");
    if (token !== job) return;
    const model = await HandLandmarker.createFromOptions(wasm, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        delegate: "CPU",
      },
      runningMode: file ? "IMAGE" : "VIDEO",
      numHands: 2,
    });
    if (token !== job) {
      model.close();
      return;
    }
    detector = model;
    const input = image || source;
    const width = file ? image.width : source.videoWidth,
      height = file ? image.height : source.videoHeight;
    const scale = Math.min(1, 800 / Math.max(width, height));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const w = canvas.width,
      h = canvas.height;
    canvas.hidden = false;
    $("preview").hidden = true;
    const inspect = () => {
      if (token !== job) return;
      try {
        ctx.drawImage(input, 0, 0, w, h);
        const time = performance.now();
        const result = file
          ? model.detect(canvas)
          : model.detectForVideo(canvas, time);
        for (const hand of result.landmarks) {
          for (const p of hand) {
            ctx.fillStyle = "#ffde77";
            ctx.beginPath();
            ctx.arc(p.x * w, p.y * h, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#193d31";
            ctx.stroke();
          }
        }
        const hands = result.landmarks.map((hand) =>
          hand.map((p) => ({ ...p, y: (p.y * h) / w })),
        );
        const r = checkPose(lesson().id, hands);
        if (file) {
          tell(
            (hands.length ? "Terdeteksi " + hands.length + " tangan. " : "") +
              r.hint +
              " Foto tidak menambah progres kamera.",
          );
          image.close();
          stop();
          start.textContent = "Aktifkan kamera";
          delete start.dataset.loading;
          return;
        }
        state = hold(state, r.match, time);
        $("held").value = state.fraction;
        if (state.done) {
          mark("camera");
          tell(
            "Pola jari sesuai dan tercatat. Periksa arah serta posisi dengan foto rujukan.",
          );
          stop();
          start.textContent = "Coba lagi";
          delete start.dataset.loading;
          document.querySelector(".tiles .active")?.classList.add("done");
          let s = stats(record.progress);
          document.querySelector(".meter progress").value = s.seen;
          document.querySelector(".meter small:last-child").textContent =
            s.seen + " / 16";
          return;
        }
        tell(r.match ? "Pertahankan pola jari…" : r.hint);
        start.textContent = "Matikan kamera";
        frame = setTimeout(inspect, 110);
      } catch {
        fail(
          "Gambar gagal dianalisis. Coba foto lain atau periksa dukungan WebGL.",
        );
      }
    };
    inspect();
  } catch (e) {
    if (token !== job) {
      image?.close();
      return;
    }
    fail(
      [
        "NotAllowedError",
        "NotFoundError",
        "NotReadableError",
        "SecurityError",
      ].includes(e.name)
        ? "Kamera tidak tersedia atau izin ditolak. Pilih foto atau kembali ke latihan mandiri."
        : e.message.startsWith("Gunakan foto")
          ? e.message
          : "Tidak bisa membaca gambar atau memuat model. Periksa internet, dukungan WebGL, dan format foto.",
    );
  }
  function fail(message) {
    if (token !== job) return;
    image?.close();
    stop();
    start.textContent = "Aktifkan kamera";
    delete start.dataset.loading;
    tell(message, true);
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && $("practice")) practice();
});
window.addEventListener("pagehide", stop);
$("info").onclick = $("ref").onclick = () => {
  if ($("practice")) practice();
  $("guide").showModal();
};
all("nav button").forEach((b) => (b.onclick = () => go(b.dataset.tab)));
page.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.id) choose(lessons.findIndex((l) => l.id === b.dataset.id));
  if (b.dataset.filter) {
    filter = b.dataset.filter;
    library();
  }
});
go("study");
