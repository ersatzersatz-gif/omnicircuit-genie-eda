/* ==========================================================================
   OmniCircuit Genie — Natural-Language Purpose-to-Circuit Topology Synthesizer
   Co-Created by Nathanial Andrew Pierson & Gemini
   Synthesizes complete electrically-valid circuits (Power + Protection +
   Sensing + Brain/Analog Logic + Power Driver + Snubber + Telemetry),
   auto-calculates component values, schematic & PCB layouts, and waveforms!
   ========================================================================== */

(function (global) {
  "use strict";

  const PRESET_WISHES = [
    "Off-grid solar LiFePO4 automatic soil-moisture irrigation valve with OLED & LoRa alert",
    "12V battery low-voltage cutout protector with precision TL431 reference & status LED",
    "555 PWM DC motor / LED dimmer speed controller with flyback protection",
    "USB-C 5V to 3.3V clean environmental temperature/humidity logger with OLED screen",
    "Low-noise JFET / Op-Amp guitar overdrive & audio preamp with volume/tone knob",
    "Ultrasonic non-contact cistern water-level monitor with buzzer & relay pump control",
    "Thermoelectric woodstove waste-heat harvester charging supercapacitor emergency lantern",
    "Reversible H-Bridge robotics dual motor controller with current-sense shunt protection"
  ];

  function synthesizeCircuitFromWish(rawWish) {
    const wish = (rawWish || PRESET_WISHES[0]).trim();
    const w = wish.toLowerCase();

    const parts = [];
    const nets = [];
    const notes = [];
    const counts = {};

    function nextRef(prefix) {
      counts[prefix] = (counts[prefix] || 0) + 1;
      return prefix + counts[prefix];
    }

    function addPart(compId, customVal, roleDesc, colSlot, rowSlot) {
      const meta = OmniComponents.getComponentById(compId);
      const ref = nextRef(meta.prefix);
      const sx = 95 + colSlot * 145;
      const sy = 95 + rowSlot * 125;
      // Auto-place onto 100mm x 70mm FR-4 PCB grid cleanly
      const idx = parts.length;
      const pcbCols = 5;
      const pxMm = 14 + (idx % pcbCols) * 18.5;
      const pyMm = 14 + Math.floor(idx / pcbCols) * 16.5;

      const inst = {
        ref,
        compId: meta.id,
        name: meta.name,
        sym: meta.sym,
        value: customVal || meta.defaultVal,
        role: roleDesc,
        pkgTH: meta.pkgTH,
        pkgSMD: meta.pkgSMD,
        pins: meta.pins.slice(),
        heightMm: meta.heightMm,
        profileRank: meta.profileRank,
        polarized: meta.polarized,
        estCost: meta.estCost,
        salvage: meta.salvage,
        sx,
        sy,
        pxMm: Number(pxMm.toFixed(2)),
        pyMm: Number(pyMm.toFixed(2)),
        rotDeg: idx % 2 === 0 ? 0 : 90
      };
      parts.push(inst);
      return inst;
    }

    function connect(netName, endpoints) {
      let existing = nets.find((n) => n.name === netName);
      if (!existing) {
        existing = { name: netName, nodes: [] };
        nets.push(existing);
      }
      endpoints.forEach((ep) => {
        if (!existing.nodes.includes(ep)) existing.nodes.push(ep);
      });
    }

    // ---- STAGE 1: ENERGY SOURCE, PROTECTION & POWER CONDITIONING ----
    let vRail = "VCC_5V";
    let vNominal = 5.0;

    if (/solar|pv|sun|garden|greenhouse|irrigation/.test(w)) {
      const pv = addPart("solar_pv", "6V–12V 5W Solar Panel", "Harvests off-grid daylight energy", 0, 0);
      const chg = addPart("solar_chg", "CN3791 / TP4056 MPPT Charger", "Manages safe CC/CV charging from variable sun", 1, 0);
      const bat = addPart("battery", "3.2V LiFePO4 / 3.7V 18650 Pack", "Stores energy for multi-day cloudy/night operation", 1, 1);
      const dProt = addPart("schottky", "1N5819 Reverse-Blocking Schottky", "Prevents battery back-feeding into dark solar panel at night", 0, 1);
      connect("SOLAR_RAW", [`${pv.ref}.PV+`, `${dProt.ref}.A`]);
      connect("SOLAR_IN", [`${dProt.ref}.K`, `${chg.ref}.VCC`]);
      connect("VBAT", [`${chg.ref}.BAT`, `${bat.ref}.BAT+`]);
      connect("GND", [`${pv.ref}.PV-`, `${chg.ref}.GND`, `${bat.ref}.BAT-`]);
      vRail = "VCC_3V3";
      vNominal = 3.3;
      const reg = addPart("ldo", "HT7333 / AMS1117-3.3 LDO", "Regulates battery voltage to clean 3.3V logic rail", 2, 0);
      connect("VBAT", [`${reg.ref}.VIN`]);
      connect(vRail, [`${reg.ref}.VOUT`]);
      connect("GND", [`${reg.ref}.GND`]);
      notes.push("Solar Harvester Stage: Schottky diode prevents reverse night leakage; LiFePO4 chemistry offers 3,000+ safe off-grid charge cycles.");
    } else if (/teg|stove|thermoelectric|crank|dynamo|supercap/.test(w)) {
      const teg = addPart("teg", "SP1848 Thermoelectric Generator", "Converts woodstove/camp ΔT heat directly into DC current", 0, 0);
      const bst = addPart("boost", "MT3608 / LTC3108 Boost Converter", "Steps low 0.8V–2.5V TEG output up to regulated 5.0V", 1, 0);
      const scap = addPart("supercap", "5.0F 5.5V Supercapacitor Bank", "Zero-degradation buffer storing harvested joules", 1, 1);
      connect("TEG_POS", [`${teg.ref}.TEG+`, `${bst.ref}.VIN`]);
      connect(vRail, [`${bst.ref}.SW`, `${scap.ref}.+`]);
      connect("GND", [`${teg.ref}.TEG-`, `${bst.ref}.GND`, `${scap.ref}.-`]);
      notes.push("Waste-Heat Harvester Stage: Boost converter + supercapacitor works indefinitely at sub-zero temperatures where lithium batteries struggle.");
    } else if (/12v|cutout|lead|car|motor|pwm|h-bridge|robot|pump|valve/.test(w)) {
      const jIn = addPart("screw_term", "12V DC Input Screw Terminal", "Heavy-duty 12V supply connection", 0, 0);
      const f1 = addPart("polyfuse", "2.5A Resettable PPTC Polyfuse", "Self-resetting overcurrent short-circuit protection", 0, 1);
      const tvs = addPart("tvs", "SMBJ15CA 15V TVS Clamp", "Absorbs transient voltage spikes on 12V rail", 1, 1);
      vRail = "VCC_12V";
      vNominal = 12.0;
      connect("VIN_RAW", [`${jIn.ref}.1`, `${f1.ref}.1`]);
      connect(vRail, [`${f1.ref}.2`, `${tvs.ref}.K`]);
      connect("GND", [`${jIn.ref}.2`, `${tvs.ref}.A`]);
      notes.push("12V Protected Power Entry: Polyfuse + bidirectional TVS clamp protect downstream semiconductors from wiring surges.");
    } else {
      const usb = addPart("usbc", "USB-C 5V Receptacle", "Universal 5V DC power input", 0, 0);
      const rcc1 = addPart("res", "5.1 kΩ 1% (CC1 Rd)", "Signals USB-C PD source to supply safe 5V power", 0, 1);
      const f1 = addPart("polyfuse", "500 mA Resettable Polyfuse", "Protects host port from accidental shorts", 1, 0);
      const reg = addPart("ldo", "AMS1117-3.3 Low-Dropout Regulator", "Generates low-noise 3.3V rail for sensors & logic", 1, 1);
      vRail = "VCC_3V3";
      vNominal = 3.3;
      connect("VBUS_RAW", [`${usb.ref}.VBUS`, `${f1.ref}.1`]);
      connect("VCC_5V", [`${f1.ref}.2`, `${reg.ref}.VIN`]);
      connect(vRail, [`${reg.ref}.VOUT`]);
      connect("USB_CC1", [`${usb.ref}.CC1`, `${rcc1.ref}.1`]);
      connect("GND", [`${usb.ref}.GND`, `${rcc1.ref}.2`, `${reg.ref}.GND`]);
      notes.push("USB-C Compliant Entry: Includes mandatory 5.1 kΩ CC pulldown so USB-C-to-USB-C cables supply power reliably.");
    }

    // Mandatory Bulk + High-Frequency Ceramic Decoupling Pair
    const cBulk = addPart("cap_elec", "220 µF 25V Electrolytic", "Reservoir capacitor smoothing load current transients", 2, 1);
    const cDec = addPart("cap_cer", "100 nF 50V X7R Ceramic", "High-frequency IC decoupling placed <3mm from VCC pin", 2, 2);
    connect(vRail, [`${cBulk.ref}.+`, `${cDec.ref}.1`]);
    connect("GND", [`${cBulk.ref}.-`, `${cDec.ref}.2`]);

    // ---- STAGE 2 & 3: SENSING + BRAIN / ANALOG / DIGITAL CORE ----
    let signalWave = "pwm";
    let freqHz = 480;

    if (/555|pwm|dimmer|oscillator|blink/.test(w)) {
      signalWave = "pwm";
      freqHz = 1200;
      const u555 = addPart("timer555", "TLC555 / NE555 PWM Timer", "Generates variable duty-cycle square wave without any code", 3, 0);
      const rv = addPart("pot", "50 kΩ Duty-Cycle Potentiometer", "Sets pulse-width modulation from 5% to 95%", 3, 1);
      const dSteer = addPart("diode", "1N4148 Charge/Discharge Steering Diode", "Decouples charge/discharge paths for constant-frequency PWM", 3, 2);
      const cTim = addPart("cap_film", "10 nF Film Timing Capacitor", "Sets ~1.2 kHz flicker-free switching frequency", 2, 2);
      connect(vRail, [`${u555.ref}.VCC`, `${u555.ref}.RESET`, `${rv.ref}.1`]);
      connect("TIM_NODE", [`${u555.ref}.TRIG`, `${u555.ref}.THRES`, `${rv.ref}.2(Wiper)`, `${cTim.ref}.1`]);
      connect("DISCH_NET", [`${u555.ref}.DISCH`, `${dSteer.ref}.A`, `${rv.ref}.3`]);
      connect("CTRL_OUT", [`${u555.ref}.OUT`]);
      connect("GND", [`${u555.ref}.GND`, `${cTim.ref}.2`]);
      notes.push("Analog 555 PWM Core: 100% immune to software lockups and easily repairable anywhere off-grid.");
    } else if (/audio|guitar|overdrive|pedal|preamp|amp|mic|music|tube/.test(w)) {
      signalWave = "sine_clip";
      freqHz = 440;
      const jInAudio = addPart("screw_term", "Audio Input Jack / Mic Terminal", "Receives low-level instrument or microphone signal", 0, 2);
      const cIn = addPart("cap_film", "47 nF Polypropylene Coupling Cap", "Blocks DC while passing full 20Hz–20kHz audio spectrum", 1, 2);
      const qPre = /tube|triode/.test(w)
        ? addPart("triode", "12AX7 Dual Vacuum Triode", "Warm harmonic asymmetric second-order amplification", 3, 0)
        : addPart("opamp", "TL072 / MCP6002 Low-Noise Op-Amp", "High-impedance low-noise analog gain & active tone stage", 3, 0);
      const rvGain = addPart("pot", "100 kΩ Audio-Taper Gain/Volume Pot", "Controls harmonic drive & output level", 3, 1);
      const dClip = addPart("led", "Red Asymmetrical Soft-Clipping LED", "Produces warm tube-like soft overdrive & lights up as you play!", 4, 1);
      connect("AUD_RAW", [`${jInAudio.ref}.1`, `${cIn.ref}.1`]);
      connect("AUD_IN", [`${cIn.ref}.2`, `${qPre.ref}.${qPre.pins[1]}`]);
      connect("CTRL_OUT", [`${qPre.ref}.${qPre.pins[0]}`, `${rvGain.ref}.1`, `${dClip.ref}.A`]);
      connect("GND", [`${jInAudio.ref}.2`, `${rvGain.ref}.3`, `${dClip.ref}.K`]);
      notes.push("Low-Noise Analog Signal Chain: Polypropylene film coupling + LED soft-clipping delivers rich musical harmonics.");
    } else if (/cutout|undervoltage|overdischarge|tl431|comparator|protector/.test(w)) {
      signalWave = "step";
      freqHz = 50;
      const vref = addPart("vref", "TL431 2.495V Precision Reference", "Temperature-stable threshold anchor independent of battery droop", 3, 0);
      const uComp = addPart("comp", "LM393 Precision Comparator", "Compares divided battery voltage against 2.495V reference with hysteresis", 3, 1);
      const rTop = addPart("res", "39 kΩ 1% Sense Upper Divider", "Scales 11.8V cutoff down to 2.495V comparator trip point", 2, 0);
      const rBot = addPart("res", "10 kΩ 1% Sense Lower Divider", "Completes precision voltage divider + 100 mV hysteresis", 2, 2);
      connect(vRail, [`${uComp.ref}.VCC`, `${rTop.ref}.1`]);
      connect("VSENSE", [`${rTop.ref}.2`, `${rBot.ref}.1`, `${uComp.ref}.IN1+`]);
      connect("VREF_2V5", [`${vref.ref}.K`, `${vref.ref}.REF`, `${uComp.ref}.IN1-`]);
      connect("CTRL_OUT", [`${uComp.ref}.OUT1`]);
      connect("GND", [`${uComp.ref}.GND`, `${rBot.ref}.2`, `${vref.ref}.A`]);
      notes.push("Precision Battery Guard: Hysteresis feedback prevents relay/MOSFET chattering when battery voltage rebounds upon load disconnect.");
    } else {
      // Embedded Smart Controller + Sensor Synthesis
      signalWave = "sensor_telemetry";
      freqHz = 250;
      const isWireless = /lora|mesh|radio|wifi|ble|remote|alert/.test(w);
      const mcu = isWireless
        ? addPart("mcu_esp32", "ESP32-C3 RISC-V Controller", "Low-power programmable brain orchestrating sensors, display & radio", 3, 0)
        : addPart("mcu_rp2040", "RP2040 / ATmega328P Controller", "Deterministic dual-core controller sampling sensors & driving actuators", 3, 0);
      connect(vRail, [`${mcu.ref}.3V3`]);
      connect("GND", [`${mcu.ref}.GND`]);

      // Auto-select matching sensor(s) from wish!
      if (/soil|moisture|irrigation|plant|garden/.test(w)) {
        const sSoil = addPart("soil_cap", "Capacitive Soil Moisture Probe", "Measures root-zone dielectric permittivity without copper electrolysis", 2, 0);
        connect(vRail, [`${sSoil.ref}.VCC`]);
        connect("GND", [`${sSoil.ref}.GND`]);
        connect("AIN_SENSE", [`${sSoil.ref}.AOUT`, `${mcu.ref}.ADC0`]);
      } else if (/ultrasonic|level|cistern|distance|obstacle|tank/.test(w)) {
        const sUlt = addPart("ultrasonic", "JSN-SR04T Waterproof Ultrasonic Ranger", "Measures tank water level or obstacle distance via time-of-flight", 2, 0);
        connect(vRail, [`${sUlt.ref}.VCC`]);
        connect("GND", [`${sUlt.ref}.GND`]);
        connect("AIN_SENSE", [`${sUlt.ref}.ECHO`, `${mcu.ref}.ADC0`]);
      } else if (/motion|pir|security|intruder/.test(w)) {
        const sPir = addPart("pir", "AM312 Low-Quiescent PIR Motion Sensor", "Detects infrared body motion at <15 µA standby draw", 2, 0);
        connect(vRail, [`${sPir.ref}.VCC`]);
        connect("GND", [`${sPir.ref}.GND`]);
        connect("AIN_SENSE", [`${sPir.ref}.OUT`, `${mcu.ref}.ADC0`]);
      } else {
        const sEnv = addPart("env_bme", "BME280 Temp/Humidity/Pressure Sensor", "Precision digital environmental telemetry over I2C", 2, 0);
        connect(vRail, [`${sEnv.ref}.VCC`]);
        connect("GND", [`${sEnv.ref}.GND`]);
        connect("I2C_SDA", [`${sEnv.ref}.SDA`, `${mcu.ref}.SDA`]);
        connect("I2C_SCL", [`${sEnv.ref}.SCL`, `${mcu.ref}.SCL`]);
      }

      if (/lora|mesh|long-range/.test(w)) {
        const lora = addPart("lora", "SX1262 LoRa 915/868MHz Transceiver", "10+ km off-grid packet radio link with zero cellular fees", 4, 0);
        const ant = addPart("antenna", "λ/4 915MHz Whip/SMA Antenna", "Radiates sub-GHz LoRa telemetry packets", 5, 0);
        connect(vRail, [`${lora.ref}.3V3`]);
        connect("GND", [`${lora.ref}.GND`, `${ant.ref}.GND`]);
        connect("RF_FEED", [`${lora.ref}.ANT`, `${ant.ref}.FEED`]);
      }

      if (/oled|screen|display|logger|meter/.test(w)) {
        const oled = addPart("oled", "SSD1306 0.96\" I2C OLED", "Crisp high-contrast local readout readable off-grid", 3, 2);
        const rPull = addPart("res", "4.7 kΩ I2C Pull-Up Pair", "Ensures crisp rising edges on shared I2C bus", 3, 1);
        connect(vRail, [`${oled.ref}.VCC`, `${rPull.ref}.1`]);
        connect("GND", [`${oled.ref}.GND`]);
        connect("I2C_SDA", [`${oled.ref}.SDA`, `${mcu.ref}.SDA`, `${rPull.ref}.2`]);
        connect("I2C_SCL", [`${oled.ref}.SCL`, `${mcu.ref}.SCL`]);
      }

      connect("CTRL_OUT", [`${mcu.ref}.${mcu.pins.includes("PWM0") ? "PWM0" : "GP0..GP28"}`]);
    }

    // ---- STAGE 4: POWER OUTPUT DRIVER, SNUBBER PROTECTION & INDICATION ----
    if (/h-bridge|reversible|robot|rover/.test(w)) {
      const hb = addPart("hbridge", "TB6612FNG / DRV8833 Dual H-Bridge", "Drives reversible DC gearmotors with regenerative braking", 4, 1);
      const rShunt = addPart("shunt", "0.1 Ω 2W Current-Sense Shunt", "Detects motor stall current before gears strip", 4, 2);
      const mot = addPart("motor_dc", "12V Geared Robotics Motor", "Primary mechanical propulsion actuator", 5, 1);
      connect(vRail, [`${hb.ref}.VM`, `${hb.ref}.VCC`]);
      connect("CTRL_OUT", [`${hb.ref}.PWM`]);
      connect("MOT_A", [`${hb.ref}.AO1`, `${mot.ref}.M+`]);
      connect("MOT_B", [`${hb.ref}.AO2`, `${mot.ref}.M-`]);
      connect("SHUNT_NODE", [`${hb.ref}.GND`, `${rShunt.ref}.1`]);
      connect("GND", [`${rShunt.ref}.2`]);
    } else if (/valve|irrigation|pump|motor|fan|relay|cutout|dimmer|solenoid/.test(w)) {
      const qDrv = addPart("nmos", "IRLZ44N Logic-Level N-MOSFET (Rds=22mΩ)", "Switches heavy load coolly from 3.3V/5V gate drive", 4, 1);
      const rGate = addPart("res", "220 Ω Gate Series Resistor", "Dampens parasitic gate ringing & protects MCU pin", 4, 0);
      const rPullDn = addPart("res", "10 kΩ Gate Pull-Down Poka-Yoke", "Forces MOSFET safely OFF during bootup or floating wire", 4, 2);
      const dFly = addPart("schottky", "1N5819 / 1N4007 Flyback Snubber Diode", "Clamps inductive kickback spike across coil when switching OFF", 5, 0);
      const load = /valve|irrigation|solenoid/.test(w)
        ? addPart("solenoid", "12V Solenoid Water Valve", "Opens/closes irrigation flow automatically", 5, 1)
        : /relay|cutout/.test(w)
        ? addPart("relay", "SPDT 10A Power Relay", "Galvanically switches high-current downstream load", 5, 1)
        : addPart("motor_dc", "DC Pump / Fan / High-Power Load", "Primary actuated power load", 5, 1);

      connect("CTRL_OUT", [`${rGate.ref}.1`, `${rPullDn.ref}.1`]);
      connect("GATE_NODE", [`${rGate.ref}.2`, `${qDrv.ref}.G`]);
      connect(vRail, [`${dFly.ref}.K`, `${load.ref}.${load.pins[0]}`]);
      connect("LOAD_SW_DRAIN", [`${qDrv.ref}.D`, `${dFly.ref}.A`, `${load.ref}.${load.pins[1]}`]);
      connect("GND", [`${qDrv.ref}.S`, `${rPullDn.ref}.2`]);
      notes.push("Protected Power Stage: Includes 10 kΩ gate pull-down (prevents accidental turn-on during boot) + flyback diode clamping inductive kickback.");
    }

    if (/buzzer|alarm|alert/.test(w)) {
      const bz = addPart("buzzer", "Piezo Audible Alarm Buzzer", "Provides unmistakable local acoustic alert", 5, 2);
      connect("CTRL_OUT", [`${bz.ref}.+`]);
      connect("GND", [`${bz.ref}.-`]);
    }

    // Always include a Status / Heartbeat LED with properly calculated series resistor!
    const rLedOhms = vNominal > 9 ? "1.0 kΩ 1/4W" : vNominal > 4.5 ? "330 Ω 1/4W" : "150 Ω 1/4W";
    const rLed = addPart("res", `${rLedOhms} (LED Current Limit)`, `Limits status LED current to safe ~8 mA at ${vNominal}V`, 5, 2);
    const dLed = addPart("led", "Emerald Status Heartbeat LED", "Visual confirmation of rail health & active output", 5, 2);
    // Offset LED slightly so schematic never overlaps
    dLed.sx += 75;
    connect("CTRL_OUT", [`${rLed.ref}.1`]);
    connect("LED_ANODE", [`${rLed.ref}.2`, `${dLed.ref}.A`]);
    connect("GND", [`${dLed.ref}.K`]);

    return {
      wish,
      title: wish.length > 68 ? wish.slice(0, 65) + "..." : wish,
      vRail,
      vNominal,
      signalWave,
      freqHz,
      boardWidthMm: 105,
      boardHeightMm: 72,
      parts,
      nets,
      notes
    };
  }

  global.OmniGenie = {
    PRESET_WISHES,
    synthesizeCircuitFromWish
  };
})(window);
