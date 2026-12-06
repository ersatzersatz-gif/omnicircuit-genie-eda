/* ==========================================================================
   OmniCircuit Genie — Multi-Mode Visual EDA & 3D Board Rendering Engine
     • IEEE/IEC Vector Schematic Symbols (for Atlas Thumbnails & Schematic)
     • Mode 1: Interactive Schematic Capture + Live Current Flow
     • Mode 2: 2D Auto-Placed Multi-Layer PCB + Copper Trace Router
     • Mode 3: Rotating & Zoomable 3D Assembled Circuit Board
     • Live 3-Channel Virtual Oscilloscope
   Co-Created by Nathanial Andrew Pierson & Gemini
   ========================================================================== */

(function (global) {
  "use strict";

  /* ------------ Crisp Vector IEEE/IEC Schematic Symbol Drawer ------------ */
  function drawSchematicSymbol(ctx, sym, cx, cy, scale, strokeCol) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = strokeCol || "#22d3ee";
    ctx.fillStyle = strokeCol || "#22d3ee";
    ctx.lineWidth = 2.0;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    if (sym === "resistor" || sym === "thermistor" || sym === "ldr") {
      ctx.moveTo(-24, 0);
      ctx.lineTo(-15, 0);
      const pts = [-12, -7, -6, 7, 0, -7, 6, 7, 12, -7, 15, 0];
      for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.lineTo(24, 0);
      if (sym === "thermistor") {
        ctx.moveTo(-10, 11); ctx.lineTo(8, -11); ctx.lineTo(13, -11);
      } else if (sym === "ldr") {
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
      }
      ctx.stroke();
    } else if (sym === "pot") {
      ctx.moveTo(-24, 0); ctx.lineTo(-14, 0);
      ctx.rect(-14, -6, 28, 12);
      ctx.moveTo(14, 0); ctx.lineTo(24, 0);
      ctx.moveTo(0, -16); ctx.lineTo(0, -7);
      ctx.moveTo(-4, -10); ctx.lineTo(0, -6); ctx.lineTo(4, -10);
      ctx.stroke();
    } else if (sym === "cap" || sym === "cap_pol") {
      ctx.moveTo(-22, 0); ctx.lineTo(-4, 0);
      ctx.moveTo(-4, -12); ctx.lineTo(-4, 12);
      if (sym === "cap_pol") {
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(7, 0, 12, Math.PI * 0.68, Math.PI * 1.32);
        ctx.moveTo(3, 0); ctx.lineTo(22, 0);
        ctx.stroke();
        ctx.font = "700 10px sans-serif";
        ctx.fillText("+", -14, -7);
      } else {
        ctx.moveTo(4, -12); ctx.lineTo(4, 12);
        ctx.moveTo(4, 0); ctx.lineTo(22, 0);
        ctx.stroke();
      }
    } else if (sym === "inductor") {
      ctx.moveTo(-24, 0); ctx.lineTo(-16, 0);
      for (let k = 0; k < 4; k++) {
        ctx.arc(-12 + k * 8, 0, 4, Math.PI, 0, false);
      }
      ctx.lineTo(24, 0);
      ctx.stroke();
    } else if (sym === "diode" || sym === "zener" || sym === "led") {
      ctx.moveTo(-22, 0); ctx.lineTo(-7, 0);
      ctx.moveTo(-7, -10); ctx.lineTo(-7, 10); ctx.lineTo(8, 0); ctx.closePath();
      ctx.moveTo(8, -10); ctx.lineTo(8, 10);
      if (sym === "zener") {
        ctx.moveTo(8, -10); ctx.lineTo(13, -13);
        ctx.moveTo(8, 10); ctx.lineTo(3, 13);
      }
      ctx.moveTo(8, 0); ctx.lineTo(22, 0);
      ctx.stroke();
      if (sym === "led") {
        ctx.beginPath();
        ctx.moveTo(2, -12); ctx.lineTo(10, -20);
        ctx.moveTo(8, -10); ctx.lineTo(16, -18);
        ctx.stroke();
      }
    } else if (sym === "npn" || sym === "pnp" || sym === "nmos" || sym === "pmos") {
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.moveTo(-22, 0); ctx.lineTo(-5, 0);
      ctx.moveTo(-5, -9); ctx.lineTo(-5, 9);
      ctx.moveTo(-5, -5); ctx.lineTo(9, -13);
      ctx.moveTo(-5, 5); ctx.lineTo(9, 13);
      ctx.stroke();
    } else if (sym === "tube") {
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.moveTo(-9, -7); ctx.lineTo(9, -7);
      ctx.moveTo(-8, 0); ctx.lineTo(-3, 0); ctx.moveTo(3, 0); ctx.lineTo(8, 0);
      ctx.moveTo(-8, 7); ctx.arc(0, 9, 8, Math.PI, 0);
      ctx.stroke();
    } else if (sym === "antenna") {
      ctx.moveTo(0, 16); ctx.lineTo(0, -6);
      ctx.moveTo(-11, -14); ctx.lineTo(0, -4); ctx.lineTo(11, -14);
      ctx.stroke();
    } else if (sym === "source") {
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "800 11px sans-serif";
      ctx.fillText("±", -4, 4);
    } else if (sym === "motor") {
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "800 11px sans-serif";
      ctx.fillText("M", -5, 4);
    } else {
      // IC / MCU / Sensor / Regulator block with dual-side pins & Pin-1 notch
      ctx.rect(-15, -13, 30, 26);
      ctx.arc(0, -13, 4, 0, Math.PI);
      for (let y = -8; y <= 8; y += 8) {
        ctx.moveTo(-22, y); ctx.lineTo(-15, y);
        ctx.moveTo(15, y); ctx.lineTo(22, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ------------ Multi-Mode Interactive EDA Stage ------------ */
  class EDACanvasEngine {
    constructor(canvas, scopeCanvas, onSelectPart) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.scopeCanvas = scopeCanvas;
      this.scopeCtx = scopeCanvas ? scopeCanvas.getContext("2d") : null;
      this.onSelectPart = onSelectPart || function () {};

      this.mode = "schematic"; // schematic | pcb2d | pcb3d
      this.pkgStyle = "TH"; // TH | SMD
      this.simRunning = true;
      this.circuit = null;
      this.selectedPart = null;

      // View state
      this.zoom = 0.92;
      this.panX = 10;
      this.panY = 10;
      this.yaw3D = 0.62;
      this.pitch3D = 0.52;
      this.time = 0;

      this.dragPart = null;
      this.draggingView = false;
      this.lastX = 0;
      this.lastY = 0;

      this.bindEvents();
      this.resize();
      window.addEventListener("resize", () => this.resize());
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    resize() {
      if (!this.canvas) return;
      const r = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, r.width || 720);
      const h = Math.max(280, r.height || 430);
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = w;
      this.height = h;

      if (this.scopeCanvas && this.scopeCtx) {
        const sr = this.scopeCanvas.getBoundingClientRect();
        const sw = Math.max(260, sr.width || 600);
        const sh = Math.max(95, sr.height || 125);
        this.scopeCanvas.width = sw * dpr;
        this.scopeCanvas.height = sh * dpr;
        this.scopeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        this.scopeW = sw;
        this.scopeH = sh;
      }
    }

    setCircuit(circuit) {
      this.circuit = circuit;
      this.selectedPart = circuit && circuit.parts[0] ? circuit.parts[0] : null;
      this.resetCamera();
    }

    resetCamera() {
      this.zoom = 0.92;
      this.panX = 15;
      this.panY = 12;
      this.yaw3D = 0.62;
      this.pitch3D = 0.52;
    }

    bindEvents() {
      const c = this.canvas;
      c.addEventListener("mousedown", (e) => {
        const r = c.getBoundingClientRect();
        const mx = e.clientX - r.left;
        const my = e.clientY - r.top;

        if (this.mode === "schematic" && this.circuit) {
          const wx = (mx - this.panX) / this.zoom;
          const wy = (my - this.panY) / this.zoom;
          const hit = this.circuit.parts.find((p) => Math.hypot(p.sx - wx, p.sy - wy) < 34);
          if (hit) {
            this.dragPart = hit;
            this.selectedPart = hit;
            this.onSelectPart(hit);
            return;
          }
        } else if (this.mode === "pcb2d" && this.circuit) {
          const scaleMm = 6.2 * this.zoom;
          const ox = this.width * 0.5 - (this.circuit.boardWidthMm * scaleMm) * 0.5 + this.panX;
          const oy = this.height * 0.5 - (this.circuit.boardHeightMm * scaleMm) * 0.5 + this.panY;
          const hit = this.circuit.parts.find((p) =>
            Math.hypot(ox + p.pxMm * scaleMm - mx, oy + p.pyMm * scaleMm - my) < 24
          );
          if (hit) {
            this.dragPart = hit;
            this.selectedPart = hit;
            this.onSelectPart(hit);
            return;
          }
        }

        this.draggingView = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      });

      window.addEventListener("mousemove", (e) => {
        if (this.dragPart) {
          const r = c.getBoundingClientRect();
          const mx = e.clientX - r.left;
          const my = e.clientY - r.top;
          if (this.mode === "schematic") {
            this.dragPart.sx = Math.round(((mx - this.panX) / this.zoom) / 10) * 10;
            this.dragPart.sy = Math.round(((my - this.panY) / this.zoom) / 10) * 10;
          } else if (this.mode === "pcb2d") {
            const scaleMm = 6.2 * this.zoom;
            const ox = this.width * 0.5 - (this.circuit.boardWidthMm * scaleMm) * 0.5 + this.panX;
            const oy = this.height * 0.5 - (this.circuit.boardHeightMm * scaleMm) * 0.5 + this.panY;
            this.dragPart.pxMm = Number(Math.max(8, Math.min(this.circuit.boardWidthMm - 8, (mx - ox) / scaleMm)).toFixed(2));
            this.dragPart.pyMm = Number(Math.max(8, Math.min(this.circuit.boardHeightMm - 8, (my - oy) / scaleMm)).toFixed(2));
          }
        } else if (this.draggingView) {
          const dx = e.clientX - this.lastX;
          const dy = e.clientY - this.lastY;
          if (this.mode === "pcb3d") {
            this.yaw3D += dx * 0.009;
            this.pitch3D = Math.max(0.15, Math.min(1.38, this.pitch3D + dy * 0.009));
          } else {
            this.panX += dx;
            this.panY += dy;
          }
          this.lastX = e.clientX;
          this.lastY = e.clientY;
        }
      });

      window.addEventListener("mouseup", () => {
        this.dragPart = null;
        this.draggingView = false;
      });

      c.addEventListener("wheel", (e) => {
        e.preventDefault();
        this.zoom = Math.max(0.45, Math.min(2.5, this.zoom * (e.deltaY > 0 ? 0.91 : 1.1)));
      }, { passive: false });
    }

    /* ------------ Render Mode 1: Schematic Capture ------------ */
    renderSchematic(ctx) {
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      ctx.save();
      ctx.translate(this.panX, this.panY);
      ctx.scale(this.zoom, this.zoom);

      // Engineering Grid
      ctx.strokeStyle = isLight ? "rgba(15,23,42,0.06)" : "rgba(148,172,207,0.07)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < 1100; gx += 25) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 600); ctx.stroke();
      }
      for (let gy = 0; gy < 600; gy += 25) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(1100, gy); ctx.stroke();
      }

      const partMap = {};
      this.circuit.parts.forEach((p) => { partMap[p.ref] = p; });

      // Orthogonal Net Routing + Live Electron Flow
      this.circuit.nets.forEach((net) => {
        const coords = net.nodes.map((ep) => {
          const [ref, pinName] = ep.split(".");
          const p = partMap[ref];
          if (!p) return null;
          const pIdx = Math.max(0, p.pins.indexOf(pinName));
          const side = pIdx % 2 === 0 ? -24 : 24;
          const yOff = Math.floor(pIdx / 2) * 6 - 4;
          return { x: p.sx + side, y: p.sy + yOff, ref };
        }).filter(Boolean);

        const col = net.name === "GND"
          ? "#34d399"
          : net.name.startsWith("VCC") || net.name.includes("BAT") || net.name.includes("SOLAR")
          ? "#fb7185"
          : net.name.includes("CTRL") || net.name.includes("PWM")
          ? "#22d3ee"
          : "#fbbf24";

        for (let i = 1; i < coords.length; i++) {
          const a = coords[i - 1], b = coords[i];
          const midX = (a.x + b.x) * 0.5;
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(midX, a.y);
          ctx.lineTo(midX, b.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          // Solder junction dot
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(a.x, a.y, 2.8, 0, Math.PI * 2);
          ctx.arc(b.x, b.y, 2.8, 0, Math.PI * 2);
          ctx.fill();

          // Animated current flow pulse
          if (this.simRunning) {
            const u = (this.time * 0.65 + i * 0.23) % 1;
            const px = u < 0.5 ? a.x + (midX - a.x) * (u * 2) : midX + (b.x - midX) * ((u - 0.5) * 2);
            const py = u < 0.5 ? a.y : a.y + (b.y - a.y) * Math.min(1, (u - 0.35) * 4);
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(px, py, 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (coords[0]) {
          ctx.font = "700 9px ui-monospace, monospace";
          ctx.fillStyle = col;
          ctx.fillText(net.name, coords[0].x - 10, coords[0].y - 8);
        }
      });

      // Draw Schematic Components
      this.circuit.parts.forEach((p) => {
        const isSel = this.selectedPart && this.selectedPart.ref === p.ref;
        if (isSel) {
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 2;
          ctx.strokeRect(p.sx - 34, p.sy - 28, 68, 56);
        }
        drawSchematicSymbol(ctx, p.sym, p.sx, p.sy, 1.05, isLight ? "#0284c7" : "#22d3ee");

        ctx.font = "800 11px system-ui, sans-serif";
        ctx.fillStyle = isLight ? "#0f172a" : "#eef5ff";
        ctx.fillText(p.ref, p.sx - 12, p.sy - 20);

        ctx.font = "600 9.5px system-ui, sans-serif";
        ctx.fillStyle = isLight ? "#475569" : "#94accf";
        ctx.fillText(p.value.slice(0, 18), p.sx - 28, p.sy + 28);
      });

      ctx.restore();
    }

    /* ------------ Render Mode 2: 2D Copper PCB Layout ------------ */
    renderPCB2D(ctx) {
      const scaleMm = 5.6 * this.zoom;
      const bw = this.circuit.boardWidthMm * scaleMm;
      const bh = this.circuit.boardHeightMm * scaleMm;
      const ox = this.width * 0.5 - bw * 0.5 + this.panX;
      const oy = this.height * 0.5 - bh * 0.5 + this.panY;

      // FR-4 Solder Mask Substrate
      ctx.fillStyle = "#0b3b24";
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(ox, oy, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      // 4 Corner M3 Mounting Holes
      const inset = 4.5 * scaleMm;
      [[ox + inset, oy + inset], [ox + bw - inset, oy + inset], [ox + inset, oy + bh - inset], [ox + bw - inset, oy + bh - inset]].forEach(([hx, hy]) => {
        ctx.fillStyle = "#d4af37";
        ctx.beginPath(); ctx.arc(hx, hy, 3.0 * scaleMm * 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#07101d";
        ctx.beginPath(); ctx.arc(hx, hy, 1.6 * scaleMm * 0.45, 0, Math.PI * 2); ctx.fill();
      });

      const partMap = {};
      this.circuit.parts.forEach((p) => { partMap[p.ref] = p; });

      // Top (Red) & Bottom (Blue) Auto-Routed Copper Traces
      this.circuit.nets.forEach((net, nIdx) => {
        const pts = net.nodes.map((ep) => {
          const [ref] = ep.split(".");
          return partMap[ref];
        }).filter(Boolean);

        const isPower = net.name === "GND" || net.name.startsWith("VCC") || net.name.includes("BAT");
        ctx.strokeStyle = nIdx % 2 === 0 ? "rgba(239, 68, 68, 0.88)" : "rgba(59, 130, 246, 0.88)";
        ctx.lineWidth = isPower ? 3.4 : 1.9;

        for (let i = 1; i < pts.length; i++) {
          const x1 = ox + pts[i - 1].pxMm * scaleMm;
          const y1 = oy + pts[i - 1].pyMm * scaleMm;
          const x2 = ox + pts[i].pxMm * scaleMm;
          const y2 = oy + pts[i].pyMm * scaleMm;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo((x1 + x2) * 0.5, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      });

      // Footprints, Gold Pads & Silkscreen
      this.circuit.parts.forEach((p) => {
        const px = ox + p.pxMm * scaleMm;
        const py = oy + p.pyMm * scaleMm;
        const isSel = this.selectedPart && this.selectedPart.ref === p.ref;

        ctx.strokeStyle = isSel ? "#fde047" : "#f8fafc";
        ctx.lineWidth = isSel ? 2.2 : 1.2;
        ctx.strokeRect(px - 16, py - 11, 32, 22);

        // Pads (Gold ENIG)
        const padCount = Math.min(6, Math.max(2, p.pins.length));
        ctx.fillStyle = "#facc15";
        for (let k = 0; k < padCount; k++) {
          const padX = px - 12 + (k % 3) * 12;
          const padY = py + (k < 3 ? -11 : 11);
          if (this.pkgStyle === "SMD") {
            ctx.fillRect(padX - 3, padY - 2.5, 6, 5);
          } else {
            ctx.beginPath(); ctx.arc(padX, padY, 3.3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#07101d";
            ctx.beginPath(); ctx.arc(padX, padY, 1.3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#facc15";
          }
        }

        // Polarity / Pin-1 Silkscreen Dot
        if (p.polarized) {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(px - 19, py - 9, 2.2, 0, Math.PI * 2); ctx.fill();
        }

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 10px ui-monospace, monospace";
        ctx.fillText(p.ref, px - 9, py + 3);
      });

      // Board Dimension Callout
      ctx.fillStyle = "#94accf";
      ctx.font = "600 11px ui-monospace, monospace";
      ctx.fillText(`${this.circuit.boardWidthMm} mm × ${this.circuit.boardHeightMm} mm (2-Layer FR-4 • ${this.pkgStyle})`, ox, oy - 8);
    }

    /* ------------ Render Mode 3: Rotating 3D Assembled Board ------------ */
    project3D(x, y, z) {
      const cy = Math.cos(this.yaw3D), sy = Math.sin(this.yaw3D);
      const cp = Math.cos(this.pitch3D), sp = Math.sin(this.pitch3D);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      const sc = (480 * this.zoom) / Math.max(90, 420 + z2);
      return {
        sx: this.width * 0.5 + x1 * sc,
        sy: this.height * 0.55 + y2 * sc,
        sc,
        z2
      };
    }

    renderPCB3D(ctx) {
      const scale3 = 2.65;
      const hw = (this.circuit.boardWidthMm * scale3) * 0.5;
      const hd = (this.circuit.boardHeightMm * scale3) * 0.5;

      // 3D FR-4 Board Slab
      const cornersTop = [
        this.project3D(-hw, 0, -hd),
        this.project3D(hw, 0, -hd),
        this.project3D(hw, 0, hd),
        this.project3D(-hw, 0, hd)
      ];
      const cornersBot = [
        this.project3D(-hw, 7, -hd),
        this.project3D(hw, 7, -hd),
        this.project3D(hw, 7, hd),
        this.project3D(-hw, 7, hd)
      ];

      // Board edge thickness
      ctx.fillStyle = "#854d0e";
      ctx.beginPath();
      ctx.moveTo(cornersTop[3].sx, cornersTop[3].sy);
      ctx.lineTo(cornersTop[2].sx, cornersTop[2].sy);
      ctx.lineTo(cornersBot[2].sx, cornersBot[2].sy);
      ctx.lineTo(cornersBot[3].sx, cornersBot[3].sy);
      ctx.closePath();
      ctx.fill();

      // Top Solder Mask Surface
      ctx.fillStyle = "#0d4a2d";
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2;
      ctx.beginPath();
      cornersTop.forEach((c, i) => { if (i === 0) ctx.moveTo(c.sx, c.sy); else ctx.lineTo(c.sx, c.sy); });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 3D Surface Copper Traces
      const partMap = {};
      this.circuit.parts.forEach((p) => { partMap[p.ref] = p; });
      ctx.strokeStyle = "rgba(52, 211, 153, 0.55)";
      ctx.lineWidth = 2;
      this.circuit.nets.forEach((net) => {
        const pts = net.nodes.map((ep) => partMap[ep.split(".")[0]]).filter(Boolean);
        for (let i = 1; i < pts.length; i++) {
          const p1 = this.project3D(pts[i - 1].pxMm * scale3 - hw, -0.5, pts[i - 1].pyMm * scale3 - hd);
          const p2 = this.project3D(pts[i].pxMm * scale3 - hw, -0.5, pts[i].pyMm * scale3 - hd);
          ctx.beginPath(); ctx.moveTo(p1.sx, p1.sy); ctx.lineTo(p2.sx, p2.sy); ctx.stroke();
        }
      });

      // Depth-sort 3D Components back-to-front
      const sortedParts = this.circuit.parts.map((p) => {
        const wx = p.pxMm * scale3 - hw;
        const wz = p.pyMm * scale3 - hd;
        const base = this.project3D(wx, 0, wz);
        return { p, wx, wz, z2: base.z2 };
      }).sort((a, b) => b.z2 - a.z2);

      sortedParts.forEach(({ p, wx, wz }) => {
        const h3 = Math.max(8, p.heightMm * 2.4);
        const bw3 = 13, bd3 = 9;
        const b0 = this.project3D(wx - bw3, 0, wz - bd3);
        const b1 = this.project3D(wx + bw3, 0, wz - bd3);
        const b2 = this.project3D(wx + bw3, 0, wz + bd3);
        const b3 = this.project3D(wx - bw3, 0, wz + bd3);

        const t0 = this.project3D(wx - bw3, -h3, wz - bd3);
        const t1 = this.project3D(wx + bw3, -h3, wz - bd3);
        const t2 = this.project3D(wx + bw3, -h3, wz + bd3);
        const t3 = this.project3D(wx - bw3, -h3, wz + bd3);

        const isLED = p.sym === "led";
        const isCap = p.sym === "cap_pol";
        const topColor = isLED
          ? (this.simRunning && Math.sin(this.time * 5) > 0 ? "#4ade80" : "#166534")
          : isCap
          ? "#cbd5e1"
          : p.prefix === "J" || p.prefix === "PV"
          ? "#2563eb"
          : p.prefix === "R"
          ? "#d97706"
          : "#1e293b";
        const sideColor = isLED ? "#15803d" : isCap ? "#334155" : "#0f172a";

        // Front/Side extruded walls
        ctx.fillStyle = sideColor;
        ctx.beginPath();
        ctx.moveTo(b3.sx, b3.sy); ctx.lineTo(b2.sx, b2.sy); ctx.lineTo(t2.sx, t2.sy); ctx.lineTo(t3.sx, t3.sy);
        ctx.closePath(); ctx.fill();

        ctx.beginPath();
        ctx.moveTo(b1.sx, b1.sy); ctx.lineTo(b2.sx, b2.sy); ctx.lineTo(t2.sx, t2.sy); ctx.lineTo(t1.sx, t1.sy);
        ctx.closePath(); ctx.fill();

        // Top face
        ctx.fillStyle = topColor;
        ctx.strokeStyle = "rgba(255,255,255,0.3)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(t0.sx, t0.sy); ctx.lineTo(t1.sx, t1.sy); ctx.lineTo(t2.sx, t2.sy); ctx.lineTo(t3.sx, t3.sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 9.5px ui-monospace, monospace";
        ctx.fillText(p.ref, t0.sx + 2, t0.sy - 3);
      });
    }

    /* ------------ Live 3-Channel Virtual Oscilloscope ------------ */
    renderScope() {
      if (!this.scopeCtx || !this.circuit) return;
      const ctx = this.scopeCtx;
      const w = this.scopeW, h = this.scopeH;
      ctx.clearRect(0, 0, w, h);

      // Graticule
      ctx.strokeStyle = "rgba(34, 211, 238, 0.13)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 25) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      // CH1: Regulated VCC Rail (steady clean line)
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 22); ctx.lineTo(w, 22);
      ctx.stroke();

      // CH2: Synthesized Signal / PWM / Sensor / Audio Waveform
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const wave = this.circuit.signalWave;
      const phase = this.simRunning ? this.time * 3.5 : 0;
      for (let x = 0; x < w; x++) {
        const u = x / 55 + phase;
        let val = 0;
        if (wave === "pwm") {
          val = (u % 1) < 0.62 ? 1 : -1;
        } else if (wave === "sine_clip") {
          val = Math.max(-0.72, Math.min(0.72, Math.sin(u * 2.2) * 1.15));
        } else if (wave === "step") {
          val = Math.sin(u * 0.6) > -0.2 ? 0.9 : -0.9;
        } else {
          val = Math.sin(u * 1.4) * 0.55 + Math.cos(u * 3.1) * 0.25;
        }
        const y = h * 0.62 - val * 30;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.font = "700 10px ui-monospace, monospace";
      ctx.fillStyle = "#fb7185";
      ctx.fillText(`CH1 ${this.circuit.vRail}: ${this.circuit.vNominal.toFixed(1)}V DC (Clean)`, 10, 15);
      ctx.fillStyle = "#22d3ee";
      ctx.fillText(`CH2 CTRL/SIGNAL (${this.circuit.freqHz} Hz ${wave.toUpperCase()})`, 245, 15);
    }

    loop() {
      if (this.simRunning) this.time += 0.025;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      if (this.circuit) {
        if (this.mode === "schematic") this.renderSchematic(ctx);
        else if (this.mode === "pcb2d") this.renderPCB2D(ctx);
        else this.renderPCB3D(ctx);
        this.renderScope();
      }
      requestAnimationFrame(this.loop);
    }
  }

  global.OmniEDARenderer = {
    drawSchematicSymbol,
    EDACanvasEngine
  };
})(window);
