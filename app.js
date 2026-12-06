/* ==========================================================================
   OmniCircuit Genie — Core Orchestrator, Interactive Atlas & Export Controls
   Co-Created by Nathanial Andrew Pierson & Gemini
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "omnicircuit_genie_v1";

  const state = {
    theme: "dark",
    pkgStyle: "TH",
    selectedFamily: "All Families",
    searchQuery: "",
    wish: OmniGenie.PRESET_WISHES[0],
    circuit: null
  };

  let eda = null;
  let activeAutoFormat = "pnp"; // pnp | gcode | spice

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }

  /* -------------------- Component Atlas Sidebar -------------------- */
  function renderComponentAtlas() {
    const list = document.getElementById("atlas-list");
    list.innerHTML = "";

    const q = state.searchQuery.toLowerCase().trim();
    const filtered = OmniComponents.ATLAS.filter((c) => {
      const famOk = state.selectedFamily === "All Families" || c.family === state.selectedFamily;
      const qOk = !q ||
        c.name.toLowerCase().includes(q) ||
        c.defaultVal.toLowerCase().includes(q) ||
        c.family.toLowerCase().includes(q) ||
        c.salvage.toLowerCase().includes(q);
      return famOk && qOk;
    });

    document.getElementById("atlas-count").textContent =
      `Showing ${filtered.length} of ${OmniComponents.ATLAS.length} Component Classes (Click any to drop into circuit)`;

    filtered.forEach((comp) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "comp-card";

      const thumb = document.createElement("canvas");
      thumb.width = 44;
      thumb.height = 34;
      thumb.className = "sym-thumb";
      const tctx = thumb.getContext("2d");
      OmniEDARenderer.drawSchematicSymbol(tctx, comp.sym, 22, 17, 0.72, "#22d3ee");

      const info = document.createElement("div");
      info.innerHTML =
        `<div style="font-weight:700;font-size:0.8rem;">${esc(comp.name)}</div>` +
        `<div style="font-size:0.71rem;color:var(--muted);">${esc(comp.defaultVal)} • ${esc(comp.pkgTH)}</div>`;

      card.appendChild(thumb);
      card.appendChild(info);

      card.addEventListener("click", () => addComponentFromAtlas(comp));
      list.appendChild(card);
    });
  }

  function addComponentFromAtlas(meta) {
    if (!state.circuit) return;
    const idx = state.circuit.parts.length + 1;
    const ref = meta.prefix + idx;
    const added = {
      ref,
      compId: meta.id,
      name: meta.name,
      sym: meta.sym,
      value: meta.defaultVal,
      role: "User-added custom expansion component",
      pkgTH: meta.pkgTH,
      pkgSMD: meta.pkgSMD,
      pins: meta.pins.slice(),
      heightMm: meta.heightMm,
      profileRank: meta.profileRank,
      polarized: meta.polarized,
      estCost: meta.estCost,
      salvage: meta.salvage,
      sx: 120 + ((idx * 85) % 620),
      sy: 110 + ((idx * 65) % 260),
      pxMm: Number((15 + ((idx * 14) % 75)).toFixed(2)),
      pyMm: Number((15 + ((idx * 11) % 45)).toFixed(2)),
      rotDeg: 0
    };
    state.circuit.parts.push(added);
    // Tie Ground pin automatically if present
    const gndPin = added.pins.find((p) => p === "GND" || p === "-" || p === "K" || p === "2");
    if (gndPin) {
      const gndNet = state.circuit.nets.find((n) => n.name === "GND");
      if (gndNet) gndNet.nodes.push(`${added.ref}.${gndPin}`);
    }
    eda.selectedPart = added;
    refreshAllOutputs();
    showInspector(added);
  }

  function showInspector(part) {
    if (!part) return;
    document.getElementById("part-inspector").textContent =
      `${part.ref} (${part.name} — ${part.value}): ${part.role} | Salvage Tip: ${part.salvage}`;
  }

  /* -------------------- Refresh BOM & Human/Robotic Assembly -------------------- */
  function refreshAllOutputs() {
    const c = state.circuit;
    if (!c) return;

    document.getElementById("circuit-summary-banner").textContent =
      `Synthesized "${c.title}" — ${c.parts.length} components, ${c.nets.length} nets, ${c.vNominal.toFixed(1)}V (${c.vRail}) rail.`;

    // Design Notes
    document.getElementById("genie-notes").innerHTML = c.notes
      .map((n) => `<div class="step-card">${esc(n)}</div>`)
      .join("");

    // BOM Table
    const tbody = document.getElementById("bom-tbody");
    tbody.innerHTML = "";
    let totalCost = 0;
    c.parts.forEach((p) => {
      totalCost += p.estCost;
      const pkg = state.pkgStyle === "SMD" ? p.pkgSMD : p.pkgTH;
      const tr = document.createElement("tr");
      tr.innerHTML =
        `<td><strong>${esc(p.ref)}</strong></td>` +
        `<td>${esc(p.name)}</td>` +
        `<td><code>${esc(p.value)}</code></td>` +
        `<td>${esc(pkg)}</td>` +
        `<td>${esc(p.role)}</td>` +
        `<td style="color:var(--muted);">${esc(p.salvage)}</td>` +
        `<td>$${p.estCost.toFixed(2)}</td>`;
      tbody.appendChild(tr);
    });
    document.getElementById("bom-total").textContent =
      `Total Parts: ${c.parts.length} | Est. New Retail Cost: $${totalCost.toFixed(2)} ($0.00 via Off-Grid Scrap Salvage!)`;

    // Human Assembly Steps
    const humanSteps = OmniManufacturing.generateHumanAssemblySteps(c, state.pkgStyle);
    document.getElementById("human-steps").innerHTML = humanSteps
      .map(
        (s) =>
          `<div class="step-card">` +
          `<div style="font-weight:800;color:var(--primary);margin-bottom:0.25rem;">${esc(s.title)}</div>` +
          `<div style="white-space:pre-wrap;">${esc(s.body)}</div>` +
          `</div>`
      )
      .join("");

    // Automated Manufacturing Preview
    renderAutoOutput();
  }

  function renderAutoOutput() {
    if (!state.circuit) return;
    const out = document.getElementById("auto-code-box");
    if (activeAutoFormat === "pnp") {
      out.textContent = OmniManufacturing.generatePickAndPlaceCSV(state.circuit);
    } else if (activeAutoFormat === "gcode") {
      out.textContent = OmniManufacturing.generateCNCGCode(state.circuit);
    } else {
      out.textContent = OmniManufacturing.generateSPICENetlist(state.circuit);
    }
  }

  function invokeGenie(wishStr) {
    state.wish = (wishStr || document.getElementById("wish-input").value || OmniGenie.PRESET_WISHES[0]).trim();
    document.getElementById("wish-input").value = state.wish;
    state.circuit = OmniGenie.synthesizeCircuitFromWish(state.wish);
    if (eda) {
      eda.pkgStyle = state.pkgStyle;
      eda.setCircuit(state.circuit);
      if (state.circuit.parts[0]) showInspector(state.circuit.parts[0]);
    }
    refreshAllOutputs();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: state.theme, pkgStyle: state.pkgStyle, wish: state.wish }));
    } catch (_) {}
  }

  function switchMainTab(tabKey) {
    ["canvas", "bom", "human", "automated"].forEach((k) => {
      document.getElementById("tab-" + k).setAttribute("aria-selected", k === tabKey ? "true" : "false");
      document.getElementById("pane-" + k).classList.toggle("active", k === tabKey);
    });
    if (tabKey === "canvas" && eda) setTimeout(() => eda.resize(), 30);
  }

  /* -------------------- Boot -------------------- */
  window.addEventListener("DOMContentLoaded", () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved) {
        if (saved.theme) state.theme = saved.theme;
        if (saved.pkgStyle) state.pkgStyle = saved.pkgStyle;
        if (saved.wish) state.wish = saved.wish;
      }
    } catch (_) {}

    eda = new OmniEDARenderer.EDACanvasEngine(
      document.getElementById("eda-canvas"),
      document.getElementById("scope-canvas"),
      showInspector
    );

    // Preset Wish Chips
    const chipBar = document.getElementById("preset-wishes");
    OmniGenie.PRESET_WISHES.forEach((pw) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = pw.length > 48 ? pw.slice(0, 46) + "…" : pw;
      b.title = pw;
      b.addEventListener("click", () => invokeGenie(pw));
      chipBar.appendChild(b);
    });

    // Family Filter & Search
    const famSel = document.getElementById("family-filter");
    OmniComponents.FAMILIES.forEach((f) => {
      const o = document.createElement("option");
      o.value = f;
      o.textContent = f;
      famSel.appendChild(o);
    });
    famSel.addEventListener("change", () => {
      state.selectedFamily = famSel.value;
      renderComponentAtlas();
    });

    document.getElementById("atlas-search").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderComponentAtlas();
    });

    // Genie Button & Voice Wish
    document.getElementById("btn-grant-wish").addEventListener("click", () => {
      invokeGenie(document.getElementById("wish-input").value);
    });
    document.getElementById("wish-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") invokeGenie(document.getElementById("wish-input").value);
    });

    document.getElementById("btn-voice-wish").addEventListener("click", () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return;
      const rec = new SR();
      rec.onresult = (e) => {
        const spoken = e.results[0][0].transcript;
        invokeGenie(spoken);
      };
      rec.start();
    });

    document.getElementById("btn-speak-guide").addEventListener("click", () => {
      if (!("speechSynthesis" in window) || !state.circuit) return;
      window.speechSynthesis.cancel();
      const msg = `Circuit synthesized for ${state.circuit.title}. Uses ${state.circuit.parts.length} components on a ${state.circuit.vNominal} volt rail. ${state.circuit.notes[0] || ""}`;
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(msg));
    });

    // Main Tabs
    ["canvas", "bom", "human", "automated"].forEach((k) => {
      document.getElementById("tab-" + k).addEventListener("click", () => switchMainTab(k));
    });

    // EDA Canvas Mode Buttons
    document.getElementById("mode-sch").addEventListener("click", () => { eda.mode = "schematic"; eda.resetCamera(); });
    document.getElementById("mode-pcb2d").addEventListener("click", () => { eda.mode = "pcb2d"; eda.resetCamera(); });
    document.getElementById("mode-pcb3d").addEventListener("click", () => { eda.mode = "pcb3d"; eda.resetCamera(); });
    document.getElementById("btn-toggle-sim").addEventListener("click", () => { eda.simRunning = !eda.simRunning; });
    document.getElementById("btn-zoom-in").addEventListener("click", () => { eda.zoom = Math.min(2.5, eda.zoom * 1.18); });
    document.getElementById("btn-zoom-out").addEventListener("click", () => { eda.zoom = Math.max(0.45, eda.zoom * 0.84); });

    // Package Style Selector (TH vs SMD)
    const pkgSel = document.getElementById("pkg-select");
    pkgSel.value = state.pkgStyle;
    pkgSel.addEventListener("change", () => {
      state.pkgStyle = pkgSel.value;
      eda.pkgStyle = state.pkgStyle;
      refreshAllOutputs();
    });

    // Theme Selector
    const themeSel = document.getElementById("theme-select");
    themeSel.value = state.theme;
    document.documentElement.setAttribute("data-theme", state.theme === "dark" ? "" : state.theme);
    themeSel.addEventListener("change", () => {
      state.theme = themeSel.value;
      document.documentElement.setAttribute("data-theme", state.theme === "dark" ? "" : state.theme);
    });

    // Exports
    document.getElementById("btn-dl-bom").addEventListener("click", () => {
      if (!state.circuit) return;
      downloadFile("omnicircuit-bom.csv", OmniManufacturing.generateBOMCSV(state.circuit, state.pkgStyle), "text/csv");
    });

    document.getElementById("btn-print-human").addEventListener("click", () => window.print());

    document.getElementById("fmt-pnp").addEventListener("click", () => { activeAutoFormat = "pnp"; renderAutoOutput(); });
    document.getElementById("fmt-gcode").addEventListener("click", () => { activeAutoFormat = "gcode"; renderAutoOutput(); });
    document.getElementById("fmt-spice").addEventListener("click", () => { activeAutoFormat = "spice"; renderAutoOutput(); });

    document.getElementById("btn-dl-auto").addEventListener("click", () => {
      if (!state.circuit) return;
      const ext = activeAutoFormat === "pnp" ? "pos.csv" : activeAutoFormat === "gcode" ? "isolation.nc" : "circuit.cir";
      downloadFile(`omnicircuit-${ext}`, document.getElementById("auto-code-box").textContent, "text/plain");
    });

    // Network Status & Offline Service Worker
    function syncNet() {
      const on = navigator.onLine;
      document.getElementById("net-dot").classList.toggle("offgrid", !on);
      document.getElementById("net-txt").textContent = on ? "Online + Off-Grid Autonomous" : "100% Off-Grid Mode";
    }
    syncNet();
    window.addEventListener("online", syncNet);
    window.addEventListener("offline", syncNet);

    if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }

    renderComponentAtlas();
    invokeGenie(state.wish);
  });
})();
