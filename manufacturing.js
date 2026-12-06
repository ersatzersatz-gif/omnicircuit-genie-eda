/* ==========================================================================
   OmniCircuit Genie — BOM, Human Soldering Guide & Automated System Exporters
   (SMT Pick-and-Place CPL, Robotic Reflow/AOI JSON, Desktop CNC G-Code, SPICE)
   Co-Created by Nathanial Andrew Pierson & Gemini
   ========================================================================== */

(function (global) {
  "use strict";

  function generateBOMCSV(circuit, pkgStyle) {
    const header = "RefDes,Component_Type,Value_Rating,Package,Polarized,Est_USD,Functional_Role,OffGrid_Salvage_Equivalent";
    const rows = circuit.parts.map((p) => {
      const pkg = pkgStyle === "SMD" ? p.pkgSMD : p.pkgTH;
      const clean = (s) => `"${String(s || "").replace(/"/g, '""')}"`;
      return [
        p.ref,
        clean(p.name),
        clean(p.value),
        clean(pkg),
        p.polarized ? "YES" : "NO",
        p.estCost.toFixed(2),
        clean(p.role),
        clean(p.salvage)
      ].join(",");
    });
    return [header].concat(rows).join("\n");
  }

  function generateHumanAssemblySteps(circuit, pkgStyle) {
    const sorted = circuit.parts.slice().sort((a, b) => a.profileRank - b.profileRank);
    const steps = [];

    steps.push({
      title: "Step 0 — Workspace Prep, ESD & Zero-Cost Salvage Option",
      body: `Mode: ${pkgStyle === "SMD" ? "Surface-Mount (Tweezers + Flux + Fine Tip / Hot Plate)" : "Through-Hole / Breadboard / Stripboard (Beginner & Off-Grid Repair Friendly)"}. Set iron to 320°C (leaded Sn63Pb37) or 360°C (lead-free SAC305). Clean tip with brass wool.`
    });

    // Group by height rank so board sits flat when flipped!
    const tiers = [
      { maxRank: 2, label: "Stage 1 — Lowest-Profile Passives & Diodes (Board Lies Flat When Flipped)" },
      { maxRank: 4, label: "Stage 2 — IC Sockets / Semiconductors, Crystals & Sensors" },
      { maxRank: 6, label: "Stage 3 — Medium-Height LEDs, Inductors & Bulk Electrolytic Capacitors" },
      { maxRank: 9, label: "Stage 4 — Tall Power MOSFETs, Connectors, Relays & Antennas" }
    ];

    let cursor = 0;
    tiers.forEach((t) => {
      const group = [];
      while (cursor < sorted.length && sorted[cursor].profileRank <= t.maxRank) {
        group.push(sorted[cursor]);
        cursor++;
      }
      if (!group.length) return;
      const lines = group.map((p) => {
        const pkg = pkgStyle === "SMD" ? p.pkgSMD : p.pkgTH;
        const polWarn = p.polarized
          ? " ⚠ POLARITY CHECK: Align cathode band / Pin-1 dot / (−) stripe with silkscreen dot BEFORE soldering!"
          : " (Non-polarized — either orientation works)";
        return `• ${p.ref} [${p.value}, ${pkg}] at (${p.pxMm}mm, ${p.pyMm}mm) — ${p.role}.${polWarn}`;
      });
      steps.push({ title: t.label, body: lines.join("\n") });
    });

    // Point-to-Point / Breadboard Netlist for Zero-PCB Off-Grid Builders
    const netLines = circuit.nets.map((n) => `• Net [${n.name}]: Connect ${n.nodes.join("  ↔  ")}`);
    steps.push({
      title: "Point-to-Point Breadboard / Perfboard Wiring Map (No Custom PCB Required)",
      body: netLines.join("\n")
    });

    steps.push({
      title: "Final Step — 4-Point Multimeter Smoke-Test & Safe Bring-Up",
      body: [
        `1. POWER OFF CONTINUITY CHECK: Measure resistance between ${circuit.vRail} and GND. Must read > 500 Ω (rising as bulk caps charge). If 0 Ω, inspect solder bridges before applying power!`,
        `2. POLARITY VISUAL AUDIT: Re-verify every diode band, electrolytic (−) stripe, and IC Pin-1 notch.`,
        `3. FIRST POWER-ON: Connect power source; verify clean ${circuit.vNominal.toFixed(1)}V DC between ${circuit.vRail} and GND within ±5%.`,
        `4. FUNCTIONAL VERIFICATION: Confirm status heartbeat LED illuminates and sensor/control stage responds without any component exceeding 55°C.`
      ].join("\n")
    });

    return steps;
  }

  function generatePickAndPlaceCSV(circuit) {
    const hdr = [
      "# OmniCircuit Genie — Automated SMT Pick-and-Place Centroid & AOI File",
      `# Board Size: ${circuit.boardWidthMm}mm x ${circuit.boardHeightMm}mm | Origin: Lower-Left (0,0)`,
      "Designator,Value,Footprint,Mid_X_mm,Mid_Y_mm,Rotation_deg,Layer,Nozzle_Class,AOI_Polarity_Verify"
    ];
    const rows = circuit.parts.map((p) => {
      const nozzle = p.heightMm > 10 ? "CN400_Heavy" : p.pins.length > 6 ? "CN220_IC" : "CN065_Chip";
      return `${p.ref},"${p.value}","${p.pkgSMD}",${p.pxMm.toFixed(2)},${p.pyMm.toFixed(2)},${p.rotDeg},Top,${nozzle},${p.polarized ? "REQUIRED" : "NONE"}`;
    });
    const reflow = [
      "",
      "# === AUTOMATED REFLOW OVEN & DISPENSING PROFILE (IPC/JEDEC J-STD-020) ===",
      "# Solder Paste : SAC305 No-Clean Type-4 (Stencil 0.12mm)",
      "# Zone 1 Preheat : 25°C -> 150°C @ 1.8°C/sec",
      "# Zone 2 Soak    : 150°C -> 185°C for 75 sec (flux activation)",
      "# Zone 3 Reflow  : Peak 242°C (Time Above Liquidus 217°C: 55 sec)",
      "# Zone 4 Cool    : -2.5°C/sec controlled ramp; run fiducial + polarity AOI scan."
    ];
    return hdr.concat(rows, reflow).join("\n");
  }

  function generateCNCGCode(circuit) {
    const lines = [
      "( OmniCircuit Genie — Off-Grid Desktop CNC PCB Isolation Milling G-Code )",
      `( Purpose: ${circuit.title.replace(/[()]/g, "")} )`,
      `( Stock: ${circuit.boardWidthMm}mm x ${circuit.boardHeightMm}mm Single-Sided FR-4 Copper Clad )`,
      "( Tool: 0.2mm 30-deg V-Bit Engraving Cutter | Z0 = Copper Top Surface )",
      "G21 (Metric mm)",
      "G90 (Absolute Positioning)",
      "G0 Z3.000",
      "M3 S12000 (Spindle ON 12,000 RPM)"
    ];

    const partMap = {};
    circuit.parts.forEach((p) => { partMap[p.ref] = p; });

    // Isolation Pad Outlines
    circuit.parts.forEach((p) => {
      const x0 = (p.pxMm - 2.5).toFixed(3);
      const y0 = (p.pyMm - 1.8).toFixed(3);
      const x1 = (p.pxMm + 2.5).toFixed(3);
      const y1 = (p.pyMm + 1.8).toFixed(3);
      lines.push(`( Isolate footprint ${p.ref} )`);
      lines.push(`G0 X${x0} Y${y0}`);
      lines.push("G1 Z-0.080 F120");
      lines.push(`G1 X${x1} Y${y0} F260`);
      lines.push(`G1 X${x1} Y${y1}`);
      lines.push(`G1 X${x0} Y${y1}`);
      lines.push(`G1 X${x0} Y${y0}`);
      lines.push("G0 Z1.500");
    });

    // Trace Isolation Channels
    circuit.nets.forEach((net) => {
      const pts = net.nodes.map((ep) => partMap[ep.split(".")[0]]).filter(Boolean);
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        lines.push(`( Isolate Net ${net.name} )`);
        lines.push(`G0 X${a.pxMm.toFixed(3)} Y${(a.pyMm + 0.45).toFixed(3)}`);
        lines.push("G1 Z-0.080 F120");
        lines.push(`G1 X${b.pxMm.toFixed(3)} Y${(b.pyMm + 0.45).toFixed(3)} F280`);
        lines.push("G0 Z1.500");
      }
    });

    lines.push("G0 Z8.000", "M5 (Spindle OFF)", "G0 X0.000 Y0.000", "M30 (Program End)");
    return lines.join("\n");
  }

  function generateSPICENetlist(circuit) {
    const lines = [
      `* OmniCircuit Genie — Standard SPICE Netlist (${circuit.title})`,
      `* Co-Created by Nathanial Andrew Pierson & Gemini`,
      `V_SUPPLY ${circuit.vRail} 0 DC ${circuit.vNominal.toFixed(2)}`
    ];

    const pinNetLookup = {};
    circuit.nets.forEach((n) => {
      const spiceNet = n.name === "GND" ? "0" : n.name;
      n.nodes.forEach((ep) => { pinNetLookup[ep] = spiceNet; });
    });

    circuit.parts.forEach((p, idx) => {
      const pNodes = p.pins.map((pin, pi) => pinNetLookup[`${p.ref}.${pin}`] || `NC_${idx}_${pi}`);
      if (p.prefix === "R" || p.prefix === "F") {
        lines.push(`${p.ref} ${pNodes[0]} ${pNodes[1]} 1k ; ${p.value}`);
      } else if (p.prefix === "C") {
        lines.push(`${p.ref} ${pNodes[0]} ${pNodes[1]} 100n ; ${p.value}`);
      } else if (p.prefix === "D" || p.prefix === "ZD") {
        lines.push(`${p.ref} ${pNodes[0]} ${pNodes[1]} D_GENERIC ; ${p.value}`);
      } else if (p.prefix === "Q") {
        lines.push(`M_${p.ref} ${pNodes[1] || "0"} ${pNodes[0] || "0"} ${pNodes[2] || "0"} 0 NMOS_LOGIC ; ${p.value}`);
      } else {
        lines.push(`X_${p.ref} ${pNodes.join(" ")} SUBCKT_${p.compId.toUpperCase()} ; ${p.value}`);
      }
    });

    lines.push(
      ".model D_GENERIC D(Is=1e-14 Rs=0.05)",
      ".model NMOS_LOGIC NMOS(Vto=1.8 Kp=12)",
      ".tran 10u 20m",
      ".end"
    );
    return lines.join("\n");
  }

  global.OmniManufacturing = {
    generateBOMCSV,
    generateHumanAssemblySteps,
    generatePickAndPlaceCSV,
    generateCNCGCode,
    generateSPICENetlist
  };
})(window);
