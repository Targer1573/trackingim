// Warna tiap status
const WARNA = {
  "Proses Review OAD": "#e0a028",
  "Proses Review Department terkait": "#2f78b5",
  "Progress Approval": "#7a5aa6",
  "Done": "#2e8f5a"
};
const STATUS = Object.keys(WARNA);
const filter = { cari: "", status: "", pengirim: "" };   // filter yang aktif

const $ = id => document.getElementById(id);
const hitung = (arr, k) => arr.reduce((h, x) => (h[x[k]] = (h[x[k]] || 0) + 1, h), {});
const umur = t => Math.max(0, Math.floor((Date.now() - new Date(t)) / 864e5));
const tgl = t => new Date(t).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });

function setFilter(kunci, nilai) {
  filter[kunci] = filter[kunci] === nilai ? "" : nilai;   // klik lagi = batal
  render();
}
$("cari").oninput = e => { filter.cari = e.target.value; render(); };
$("reset").onclick = () => { Object.assign(filter, { cari: "", status: "", pengirim: "" }); $("cari").value = ""; render(); };

// Data yang lolos filter
function terfilter(abaikan) {
  const q = filter.cari.toLowerCase();
  return DATA_IM.filter(d =>
    (abaikan === "status" || !filter.status || d.status === filter.status) &&
    (abaikan === "pengirim" || !filter.pengirim || d.pengirim === filter.pengirim) &&
    (!q || (d.perihal + " " + d.pengirim).toLowerCase().includes(q)));
}

function renderKpi(data) {
  const h = hitung(data, "status");
  const kartu = [["Total IM", data.length, "#14403a", ""]].concat(STATUS.map(s => [s, h[s] || 0, WARNA[s], s]));
  $("kpis").innerHTML = kartu.map(([n, v, c, s]) =>
    `<button class="kpi ${s && filter.status === s ? "on" : ""}" style="--c:${c}" data-s="${s}"><b>${v}</b><span>${n}</span></button>`).join("");
  document.querySelectorAll(".kpi").forEach(b => b.onclick = () => b.dataset.s ? setFilter("status", b.dataset.s) : $("reset").click());
}

// Grafik dibuat sekali, setelah itu hanya diperbarui datanya
const grafik = {};
function gambar(id, config) {
  if (grafik[id]) { grafik[id].data = config.data; grafik[id].update(); return; }
  grafik[id] = new Chart($(id), config);
}
function renderGrafik() {
  const h = hitung(terfilter("status"), "status");
  gambar("cStatus", {
    type: "doughnut",
    data: { labels: STATUS, datasets: [{ data: STATUS.map(s => h[s] || 0), backgroundColor: STATUS.map(s => WARNA[s]), borderWidth: 3 }] },
    options: { maintainAspectRatio: false, cutout: "62%", plugins: { legend: { position: "right", labels: { boxWidth: 12 } } },
      onClick: (e, el) => el.length && setFilter("status", STATUS[el[0].index]) }
  });
  const p = hitung(terfilter("pengirim"), "pengirim"), nama = Object.keys(p);
  gambar("cPengirim", {
    type: "bar",
    data: { labels: nama, datasets: [{ data: nama.map(n => p[n]), borderRadius: 8,
      backgroundColor: nama.map(n => !filter.pengirim || filter.pengirim === n ? "#14403a" : "#b9c8c3") }] },
    options: { maintainAspectRatio: false, indexAxis: "y", plugins: { legend: { display: false } }, scales: { x: { ticks: { precision: 0 } } },
      onClick: (e, el) => el.length && setFilter("pengirim", nama[el[0].index]) }
  });
}

function renderTabel(data) {
  $("jumlah").textContent = `${data.length} dari ${DATA_IM.length}`;
  $("tbody").innerHTML = data.length ? data.map(d => `<tr>
    <td>${tgl(d.tanggal)}</td><td>${umur(d.tanggal)} hari</td><td>${d.pengirim}</td><td>${d.perihal}</td>
    <td><span class="tag" style="background:${WARNA[d.status] || "#888"}">${d.status}</span></td></tr>`).join("")
    : `<tr><td colspan="5">Tidak ada IM yang cocok. Hapus filter untuk melihat semua.</td></tr>`;
  const aktif = [filter.status, filter.pengirim, filter.cari && `"${filter.cari}"`].filter(Boolean);
  $("aktif").textContent = aktif.length ? "Filter aktif: " + aktif.join(" + ") : "";
  $("reset").hidden = !aktif.length;
}

// Lingkaran progres LPJ-PDO
function renderPdo() {
  const done = DATA_PDO.filter(k => k.status === "Done").length, pct = Math.round(done / DATA_PDO.length * 100);
  $("pdoRing").style.background = `conic-gradient(#2e8f5a ${pct}%, #e3ebe7 0)`;
  $("pdoRing").innerHTML = `<span>${pct}%</span>`;
  $("pdoText").textContent = `${done} dari ${DATA_PDO.length} kebun sudah Done`;
}

function render() {
  const data = terfilter();
  renderKpi(data); renderGrafik(); renderTabel(data);
}
$("subtitle").textContent = "Data per " + new Date().toLocaleDateString("id-ID", { dateStyle: "full" });
renderPdo();
render();
