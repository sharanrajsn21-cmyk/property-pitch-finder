const MAX_BUDGET = 500;
const MAX_COMPARE = 3;
const $ = id => document.getElementById(id);
const state = { compare: new Set(), openId: null };

// ---------- helpers ----------
const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const price = l => l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${l} L`;
const possessionLabel = p => p === "ready" ? "Ready now"
  : new Date(p + "-01T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "numeric" });
const possessionYear = p => p === "ready" ? 0 : +p.slice(0, 4);

function filters() {
  return { zone: $("zone").value, bhk: $("bhk").value, type: $("type").value, year: +$("year").value,
           budget: +$("budget").value, buyer: $("buyer").value.trim() };
}

// A project matches only if one single unit fits BOTH the BHK and the budget.
function matchingUnits(project, f) {
  return project.units.filter(([bhk, , min]) => (!f.bhk || bhk === f.bhk) && min <= f.budget);
}

function search(f) {
  return PROJECTS
    .filter(p => (!f.zone || p.zone === f.zone) && (!f.type || p.type === f.type) && possessionYear(p.possession) <= f.year)
    .map(p => ({ project: p, units: matchingUnits(p, f) }))
    .filter(r => r.units.length)
    .sort((a, b) => possessionYear(a.project.possession) - possessionYear(b.project.possession)
      || a.units[0][2] - b.units[0][2]);
}

function buildPitch(project, units, buyer) {
  const lines = [
    `Hi ${buyer || "there"},`, "",
    `Based on what you're looking for, ${project.name} could be a good fit.`, "",
    `Location: ${project.area}, ${project.zone} zone`,
    ...units.map(([bhk, size, min, max]) => `${bhk}: about ${size} sq ft, ${price(min)} to ${price(max)}`),
    `Possession: ${possessionLabel(project.possession)}`, "",
    "Why it may suit you:", ...project.highlights.map(h => `- ${h}`), "",
    `One thing to know: ${project.watchouts[0].toLowerCase()}.`, "",
    "Would you like to visit this weekend?"
  ];
  return lines.join("\n");
}

// ---------- rendering ----------
function render() {
  const f = filters();
  $("budget-out").textContent = f.budget >= MAX_BUDGET ? "Any" : `Up to ${price(f.budget)}`;
  if (f.budget >= MAX_BUDGET) f.budget = Infinity;
  const results = search(f);
  $("count").textContent = `${results.length} ${results.length === 1 ? "project fits" : "projects fit"}`;
  $("results").innerHTML = results.length ? results.map(({ project: p, units }) => `
    <article class="card">
      <div class="card-top"><span class="status">${esc(p.status)}</span><span>${esc(possessionLabel(p.possession))}</span></div>
      <h3>${esc(p.name)}</h3>
      <p class="muted">${esc(p.area)}, ${esc(p.zone)} zone</p>
      <ul class="units">${units.map(([b, s, min, max]) => `<li><span>${esc(b)}</span><strong>${price(min)} to ${price(max)}</strong></li>`).join("")}</ul>
      <div class="actions">
        <button class="primary" data-pitch="${p.id}">Get pitch</button>
        <label class="check"><input type="checkbox" data-compare="${p.id}" ${state.compare.has(p.id) ? "checked" : ""}> Compare</label>
      </div>
    </article>`).join("")
    : `<p class="empty">Nothing fits all of these filters. Try a higher budget or a later possession year.</p>`;
  renderCompare();
}

function renderCompare() {
  const picked = PROJECTS.filter(p => state.compare.has(p.id));
  $("compare").hidden = picked.length < 2;
  if (picked.length < 2) return;
  const rows = [
    ["Location", p => `${p.area}, ${p.zone}`], ["Type", p => p.type],
    ["Price range", p => `${price(Math.min(...p.units.map(u => u[2])))} to ${price(Math.max(...p.units.map(u => u[3])))}`],
    ["Homes", p => p.units.map(u => u[0]).join(", ")], ["Possession", p => possessionLabel(p.possession)],
    ["Strengths", p => p.highlights.join("; ")], ["Watch out for", p => p.watchouts.join("; ")]
  ];
  $("compare-table").innerHTML = `<thead><tr><th></th>${picked.map(p => `<th scope="col">${esc(p.name)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([label, get]) => `<tr><th scope="row">${label}</th>${picked.map(p => `<td>${esc(get(p))}</td>`).join("")}</tr>`).join("")}</tbody>`;
}

function openPitch(id) {
  const f = filters();
  if (f.budget >= MAX_BUDGET) f.budget = Infinity;
  const project = PROJECTS.find(p => p.id === id);
  $("pitch-title").textContent = project.name;
  $("pitch-text").value = buildPitch(project, matchingUnits(project, f), f.buyer);
  $("copy").textContent = "Copy message";
  $("pitch").showModal();
}

// ---------- events ----------
function fill(id, values, all) {
  $(id).innerHTML = `<option value="">${all}</option>` + values.map(v => `<option>${esc(v)}</option>`).join("");
}
const unique = list => [...new Set(list)].sort();
fill("zone", unique(PROJECTS.map(p => p.zone)), "Any zone");
fill("bhk", unique(PROJECTS.flatMap(p => p.units.map(u => u[0]))), "Any size");
fill("type", unique(PROJECTS.map(p => p.type)), "Any type");

$("filters").addEventListener("input", render);
$("filters").addEventListener("submit", e => e.preventDefault());
$("filters").addEventListener("reset", () => setTimeout(render));
$("results").addEventListener("click", e => { const b = e.target.closest("[data-pitch]"); if (b) openPitch(+b.dataset.pitch); });
$("results").addEventListener("change", e => {
  const id = +e.target.dataset.compare;
  if (!id) return;
  if (!e.target.checked) state.compare.delete(id);
  else if (state.compare.size >= MAX_COMPARE) { e.target.checked = false; $("compare-note").textContent = `You can compare up to ${MAX_COMPARE} projects.`; return; }
  else state.compare.add(id);
  $("compare-note").textContent = "";
  renderCompare();
});
$("clear-compare").addEventListener("click", () => { state.compare.clear(); $("compare-note").textContent = ""; render(); });
$("close").addEventListener("click", () => $("pitch").close());
$("copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("pitch-text").value); $("copy").textContent = "Copied"; }
  catch { $("pitch-text").select(); $("copy").textContent = "Press Ctrl+C to copy"; }
});
$("whatsapp").addEventListener("click", () =>
  window.open("https://wa.me/?text=" + encodeURIComponent($("pitch-text").value), "_blank", "noopener"));
render();
