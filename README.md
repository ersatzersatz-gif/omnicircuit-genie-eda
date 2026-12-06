# OmniCircuit Genie: Universal Purpose-to-Hardware EDA & Assembly Suite

**Co-Created by Nathanial Andrew Pierson & Gemini**  
*100% Free Forever (\$0 Cost) • Windows, macOS, Linux, ChromeOS, iOS, & Android • Off-Grid & Online • MIT Open Hardware/Software Commons*

---

## Overview

**OmniCircuit Genie** turns any natural-language electronic purpose (*"Solar LiFePO4 automatic soil-moisture irrigation valve with LoRa alert"*, *"12V low-voltage battery protector"*, *"555 PWM motor speed controller"*, *"Vacuum triode / Op-Amp guitar overdrive"*, etc.) into a complete, electrically protected hardware design—with **14 visual component families**, **Schematic + 2D PCB + 3D Assembled Board views**, a **Parts List (BOM) with off-grid scrap salvage equivalents**, **Human Soldering & Breadboard Instructions**, and **Automated Pick-and-Place / CNC G-Code / SPICE files**.

---

## Key Capabilities

1. **Universal 14-Family Electronic Component Atlas**: Visual IEEE/IEC schematic symbols, pinouts, 3D dimensions, Through-Hole & SMD footprints, and scrap salvage guides across Passives, Diodes, Transistors/MOSFETs/IGBTs/GaN, Op-Amps/Timers, Regulators/MPPT/BMS, Logic/Memory, MCUs/SoCs/FPGAs, Data Converters, Sensors, Displays/Optocouplers, Relays/Motors/Valves, RF/LoRa/Antennas, Solar/Battery/TEG Harvesters, and Connectors/Protection/Vacuum Tubes.
2. **Purpose-to-Circuit Genie**: Automatically composes `[Power Source + Polyfuse/TVS Protection + Decoupling] → [Sensor Conditioning] → [Analog/MCU Brain] → [MOSFET/H-Bridge Power Stage + Gate Pull-Down + Flyback Diode] → [Load & Heartbeat LED]`.
3. **Interactive Visual Multi-Stage Canvas**:
   - **Schematic Capture** with orthogonal Manhattan nets & animated current flow
   - **2D Copper PCB** (`105 mm × 72 mm` 2-layer FR-4 with M3 mounting holes & gold pads)
   - **3D Rotating & Zoomable Assembled Board**
   - **Live Virtual Oscilloscope**
4. **Dual Human & Automated Manufacturing Outputs**:
   - **Human Guide**: Lowest-to-tallest profile soldering sequence, polarity Poka-Yoke warnings, zero-PCB point-to-point breadboard/perfboard wiring netlist, and 4-step multimeter smoke-test bring-up.
   - **Automated Systems**: SMT Pick-and-Place Centroid CSV (`.pos`) + IPC/JEDEC J-STD-020 reflow & AOI spec, Desktop CNC PCB Isolation Milling G-Code (`.nc`), and Standard SPICE Netlist (`.cir`).

---

## Run Anywhere (\$0 Forever)

- **Single-File USB / SD-Card Portable Edition**: Open [`omnicircuit-portable.html`](./omnicircuit-portable.html) in any browser—zero installation or internet needed.
- **Windows**: Double-click `launch-windows.bat` (or open `index.html`).
- **macOS / Linux**: Run `bash launch-mac-linux.sh` (or open `index.html`).

---

## Attribution & License

- **Co-Creators**: **Nathanial Andrew Pierson & Gemini**
- **License**: [MIT License](./LICENSE)
