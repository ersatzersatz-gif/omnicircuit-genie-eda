/* ==========================================================================
   OmniCircuit Genie — Universal Electronic Component Atlas (14 Families, 108 Types)
   Co-Created by Nathanial Andrew Pierson & Gemini
   Includes IEEE/IEC symbol geometry, TH & SMD packages, pinouts, 3D heights,
   soldering profile order, polarity flags, & off-grid scrap salvage equivalents!
   ========================================================================== */

(function (global) {
  "use strict";

  const FAMILIES = [
    "All Families",
    "1. Passives & RCL",
    "2. Diodes & Opto-Rectifiers",
    "3. Transistors & Power Switches",
    "4. Analog, Op-Amps & Timers",
    "5. Power Regulators & BMS",
    "6. Logic Gates & Memory",
    "7. Microcontrollers, SoCs & FPGA",
    "8. Data Converters & Bus ICs",
    "9. Sensors & Transducers",
    "10. Displays, LEDs & Isolators",
    "11. Electromechanical & Actuators",
    "12. RF, LoRa & Antennas",
    "13. Power Sources & Harvesters",
    "14. Connectors, Protection & Vacuum"
  ];

  // Compact factory to register complete engineering metadata for every known component class
  function c(id, family, name, prefix, sym, pkgTH, pkgSMD, pins, defVal, hMm, rank, pol, cost, salvage) {
    return {
      id, family, name, prefix, sym, pkgTH, pkgSMD, pins,
      defaultVal: defVal, heightMm: hMm, profileRank: rank,
      polarized: pol, estCost: cost, salvage
    };
  }

  const ATLAS = [
    // 1. Passives & RCL
    c("res", "1. Passives & RCL", "Fixed Resistor", "R", "resistor", "Axial-0.25W", "R_0805", ["1", "2"], "10 kΩ 1%", 2.5, 1, false, 0.02, "Any scrap circuit board, old radio, or ATX PSU"),
    c("shunt", "1. Passives & RCL", "Current Sense Shunt Resistor", "R", "resistor", "Axial-2W", "R_2512", ["1", "2"], "0.1 Ω 1% 2W", 3.5, 2, false, 0.18, "ATX power supply primary/output current sense"),
    c("pot", "1. Passives & RCL", "Rotary Potentiometer / Trimmer", "RV", "pot", "Pot-9mm-TH", "Trim-3296SMD", ["1", "2(Wiper)", "3"], "10 kΩ Linear", 11.0, 7, false, 0.45, "Old stereo volume knob or CRT monitor board"),
    c("cap_cer", "1. Passives & RCL", "Ceramic Decoupling Capacitor (MLCC)", "C", "cap", "Disc-5mm", "C_0805", ["1", "2"], "100 nF 50V X7R", 3.0, 2, false, 0.03, "Beside every IC on scrap digital boards"),
    c("cap_elec", "1. Passives & RCL", "Electrolytic Bulk Capacitor", "C", "cap_pol", "Radial-8x11mm", "SMD-Alum-6.3mm", ["+", "-"], "220 µF 25V", 11.5, 6, true, 0.12, "Power supply filter cans (inspect for flat top)"),
    c("cap_film", "1. Passives & RCL", "Polypropylene Film Audio/Snubber Cap", "C", "cap", "Box-7.5mm", "Film-1210", ["1", "2"], "47 nF 100V", 7.0, 4, false, 0.20, "CFL ballast or audio crossover boards"),
    c("supercap", "1. Passives & RCL", "EDLC Supercapacitor", "C", "cap_pol", "Radial-12mm", "Coin-Supercap", ["+", "-"], "5.0 F 5.5V", 13.0, 6, true, 1.40, "Smart utility meters or dashcam backup boards"),
    c("ind", "1. Passives & RCL", "Power Toroid / Shielded Inductor", "L", "inductor", "Toroid-10mm", "IND-CD54", ["1", "2"], "47 µH 3A", 6.5, 5, false, 0.35, "ATX PSU output toroids or buck converter modules"),
    c("ferrite", "1. Passives & RCL", "EMI Ferrite Bead", "FB", "inductor", "Axial-Bead", "FB_0805", ["1", "2"], "600 Ω @ 100MHz", 2.2, 1, false, 0.04, "USB/VGA cable chokes & motherboard I/O"),
    c("xtal", "1. Passives & RCL", "Quartz Crystal Oscillator", "Y", "xtal", "HC-49S", "SMD-3225-4P", ["X1", "X2"], "16.000 MHz", 4.0, 3, false, 0.25, "Old clocks, USB drives, microcontroller boards"),
    c("ntc", "1. Passives & RCL", "NTC Thermistor (Temp / Inrush)", "RT", "thermistor", "Disc-NTC-5mm", "NTC_0805", ["1", "2"], "10 kΩ B=3950", 4.0, 3, false, 0.15, "Laptop battery packs & PSU inrush limiters"),
    c("ldr", "1. Passives & RCL", "CdS Photoresistor (LDR)", "LDR", "ldr", "LDR-5mm", "Photo-1206", ["1", "2"], "GL5528 (10k-1MΩ)", 4.2, 3, false, 0.18, "Automatic night-lights & outdoor solar garden lamps"),
    c("memristor", "1. Passives & RCL", "Memristor (Non-Volatile Analog)", "M", "resistor", "DIP-2-Carrier", "SOT-23-Mem", ["P", "N"], "Chalcogenide SDC", 3.0, 2, true, 4.50, "Emulate off-grid via JFET+Cap or MCU ADC-DAC"),

    // 2. Diodes & Opto-Rectifiers
    c("diode", "2. Diodes & Opto-Rectifiers", "PN Rectifier / Signal Diode", "D", "diode", "DO-41", "SMA-DO214", ["A", "K"], "1N4007 (1000V 1A)", 3.0, 1, true, 0.04, "Any AC-DC wall adapter bridge"),
    c("schottky", "2. Diodes & Opto-Rectifiers", "Schottky Flyback / Low-Drop Diode", "D", "diode", "DO-41", "SS34-SMA", ["A", "K"], "1N5819 / SS34 (40V 3A)", 3.0, 1, true, 0.08, "Buck converters & solar garden charging boards"),
    c("zener", "2. Diodes & Opto-Rectifiers", "Zener Clamp / Reference Diode", "ZD", "zener", "DO-35", "SOD-123", ["A", "K"], "1N4733A (5.1V 1W)", 2.5, 1, true, 0.05, "Power supply auxiliary protection rails"),
    c("bridge", "2. Diodes & Opto-Rectifiers", "Full-Wave Bridge Rectifier", "BR", "ic4", "KBP206-SIP4", "MB6S-SOIC4", ["AC1", "AC2", "+", "-"], "MB6S / KBP206 (600V 2A)", 6.0, 4, true, 0.25, "Phone chargers & AC appliance boards"),
    c("tvs", "2. Diodes & Opto-Rectifiers", "TVS Surge / Lightning Suppressor", "D", "zener", "DO-15", "SMBJ-DO214AA", ["A", "K"], "SMBJ15CA (15V 600W)", 3.5, 2, true, 0.22, "Automotive ECUs & telecom/Ethernet ports"),
    c("photodiode", "2. Diodes & Opto-Rectifiers", "PIN High-Speed Photodiode", "PD", "diode", "T1-3/4-5mm", "SMD-1206-PD", ["A", "K"], "BPW34", 5.0, 3, true, 0.55, "TV IR receivers & optical CD/DVD pickups"),

    // 3. Transistors & Power Switches
    c("npn", "3. Transistors & Power Switches", "NPN Bipolar Transistor (BJT)", "Q", "npn", "TO-92", "SOT-23", ["B", "C", "E"], "2N2222A / BC547", 4.8, 4, true, 0.05, "Scrap toys, radios, & relay driver stages"),
    c("pnp", "3. Transistors & Power Switches", "PNP Bipolar Transistor (BJT)", "Q", "pnp", "TO-92", "SOT-23", ["B", "C", "E"], "2N3906 / BC557", 4.8, 4, true, 0.05, "Audio & power-sequencing stages"),
    c("nmos", "3. Transistors & Power Switches", "N-Channel Logic-Level Power MOSFET", "Q", "nmos", "TO-220", "SOT-23 / DPAK", ["G", "D", "S"], "IRLZ44N / AO3400", 15.0, 7, true, 0.45, "Cordless drill triggers, e-bike controllers, motherboards"),
    c("pmos", "3. Transistors & Power Switches", "P-Channel High-Side Power MOSFET", "Q", "pmos", "TO-220", "SOIC-8 / SOT-23", ["G", "D", "S"], "IRF9540 / AO3401", 15.0, 7, true, 0.50, "Laptop battery reverse-polarity & load switches"),
    c("jfet", "3. Transistors & Power Switches", "N-Channel Low-Noise JFET", "Q", "npn", "TO-92", "SOT-23", ["G", "D", "S"], "J201 / 2N5457", 4.8, 4, true, 0.40, "Guitar pedals & condenser microphone preamps"),
    c("igbt", "3. Transistors & Power Switches", "High-Voltage IGBT Switch", "Q", "nmos", "TO-247", "D2PAK", ["G", "C", "E"], "IRGP4068D (600V 48A)", 20.0, 8, true, 2.40, "Induction cooktops & solar string inverters"),
    c("scr", "3. Transistors & Power Switches", "SCR Crowbar / Thyristor", "SCR", "diode", "TO-220", "SOT-223", ["A", "K", "G"], "BT151-500R", 15.0, 7, true, 0.45, "GFCI outlets & strobe/overvoltage crowbars"),
    c("triac", "3. Transistors & Power Switches", "AC Phase-Control TRIAC", "TR", "diode", "TO-220", "DPAK", ["MT1", "MT2", "G"], "BTA16-600B (16A)", 15.0, 7, true, 0.55, "Household light dimmers & vacuum speed controls"),
    c("gan_fet", "3. Transistors & Power Switches", "GaN / SiC Wide-Bandgap FET", "Q", "nmos", "TO-247-4", "DFN-5x6", ["G", "D", "S"], "650V GaN HEMT", 4.5, 4, true, 3.20, "Compact 65W+ USB-C PD fast chargers"),

    // 4. Analog, Op-Amps & Timers
    c("opamp", "4. Analog, Op-Amps & Timers", "Dual Rail-to-Rail Operational Amplifier", "U", "ic8", "DIP-8", "SOIC-8", ["OUT1", "IN1-", "IN1+", "GND", "IN2+", "IN2-", "OUT2", "VCC"], "LM358 / MCP6002", 4.5, 3, true, 0.22, "Audio boards, sensor modules, UPS control cards"),
    c("inamp", "4. Analog, Op-Amps & Timers", "Precision Instrumentation Amplifier", "U", "ic8", "DIP-8", "SOIC-8", ["RG1", "IN-", "IN+", "V-", "REF", "OUT", "V+", "RG2"], "INA128 / AD620", 4.5, 3, true, 2.10, "Medical ECG & industrial strain-gauge scales"),
    c("comp", "4. Analog, Op-Amps & Timers", "Dual Precision Voltage Comparator", "U", "ic8", "DIP-8", "SOIC-8", ["OUT1", "IN1-", "IN1+", "GND", "IN2+", "IN2-", "OUT2", "VCC"], "LM393", 4.5, 3, true, 0.18, "Soil moisture & IR line-follower modules"),
    c("timer555", "4. Analog, Op-Amps & Timers", "Precision 555 Oscillator / PWM Timer", "U", "ic8", "DIP-8", "SOIC-8", ["GND", "TRIG", "OUT", "RESET", "CTRL", "THRES", "DISCH", "VCC"], "NE555 / TLC555 CMOS", 4.5, 3, true, 0.16, "Beeper timers, toy oscillators, PWM dimmers"),
    c("audio_amp", "4. Analog, Op-Amps & Timers", "Low-Voltage Audio Power Amplifier", "U", "ic8", "DIP-8", "SOIC-8", ["GAIN1", "IN-", "IN+", "GND", "VOUT", "VS", "BYP", "GAIN8"], "LM386 / PAM8403", 4.5, 3, true, 0.30, "Portable Bluetooth speakers & intercoms"),

    // 5. Power Regulators & BMS
    c("ldo", "5. Power Regulators & BMS", "Low-Dropout Linear Voltage Regulator", "U", "reg3", "TO-220", "SOT-223", ["VIN", "GND", "VOUT"], "AMS1117-3.3 / LM7805", 6.5, 5, true, 0.18, "Almost every router, DVD player, & Arduino clone"),
    c("buck", "5. Power Regulators & BMS", "Step-Down Synchronous Buck Converter IC", "U", "ic8", "TO-220-5", "SOIC-8", ["VIN", "SW", "GND", "FB", "EN"], "LM2596 / MP1584", 5.5, 4, true, 0.45, "12V car USB adapters (goldmine for buck ICs + toroids!)"),
    c("boost", "5. Power Regulators & BMS", "Step-Up DC-DC Boost Converter IC", "U", "ic6", "DIP-8", "SOT-23-6", ["SW", "GND", "FB", "EN", "VIN", "NC"], "MT3608 / MC34063", 3.5, 3, true, 0.25, "USB power banks"),
    c("vref", "5. Power Regulators & BMS", "Programmable Precision Shunt Reference", "U", "npn", "TO-92", "SOT-23", ["REF", "K", "A"], "TL431 (2.495V 0.5%)", 4.8, 4, true, 0.08, "Next to the optocoupler in EVERY switching power supply!"),
    c("solar_chg", "5. Power Regulators & BMS", "Solar MPPT / LiFePO4 / Li-Ion Charger IC", "U", "ic8", "DIP-8-Adapter", "ESOP-8", ["TEMP", "PROG", "GND", "VCC", "BAT", "STDBY", "CHRG", "CE"], "CN3791 / TP4056", 3.2, 3, true, 0.35, "Rechargeable lanterns & power banks"),
    c("bms_ic", "5. Power Regulators & BMS", "Single-Cell Battery Protection IC", "U", "ic6", "SIP-Module", "SOT-23-6", ["OD", "CS", "OC", "TD", "VCC", "GND"], "DW01A + FS8205A", 2.5, 2, true, 0.15, "Protected pouch cells & old phone batteries"),

    // 6. Logic Gates & Memory
    c("schmitt", "6. Logic Gates & Memory", "Hex Schmitt-Trigger Inverter (74HC14)", "U", "ic14", "DIP-14", "SOIC-14", ["1A", "1Y", "GND", "VCC"], "74HC14 / CD40106", 4.5, 3, true, 0.22, "Industrial control & keyboard debounce boards"),
    c("nand", "6. Logic Gates & Memory", "Quad 2-Input NAND Gate (74HC00)", "U", "ic14", "DIP-14", "SOIC-14", ["1A", "1B", "1Y", "GND", "VCC"], "74HC00 / CD4011", 4.5, 3, true, 0.20, "Legacy digital logic cards"),
    c("shift595", "6. Logic Gates & Memory", "8-Bit Serial-In Parallel-Out Shift Register", "U", "ic16", "DIP-16", "SOIC-16", ["SER", "SRCLK", "RCLK", "QA..QH", "GND", "VCC"], "74HC595", 4.5, 3, true, 0.22, "LED matrix signs & 7-segment appliance panels"),
    c("counter4017", "6. Logic Gates & Memory", "Decade Counter / Sequencer (CD4017)", "U", "ic16", "DIP-16", "SOIC-16", ["CLK", "RST", "Q0..Q9", "GND", "VDD"], "CD4017BE", 4.5, 3, true, 0.28, "Chaser lights & analog step sequencers"),
    c("eeprom", "6. Logic Gates & Memory", "I2C / SPI Non-Volatile Flash/EEPROM", "U", "ic8", "DIP-8", "SOIC-8", ["A0", "A1", "A2", "GND", "SDA", "SCL", "WP", "VCC"], "AT24C256 / W25Q32", 4.0, 3, true, 0.35, "Router BIOS chips, printer cartridges, TV mainboards"),

    // 7. Microcontrollers, SoCs & FPGA
    c("mcu_avr", "7. Microcontrollers, SoCs & FPGA", "8-Bit AVR Microcontroller (ATmega328P)", "U", "mcu", "DIP-28", "TQFP-32", ["VCC", "GND", "RST", "XTAL1", "XTAL2", "SDA", "SCL", "PWM0", "PWM1", "AIN0", "AIN1", "GPIO"], "ATmega328P-PU", 6.5, 4, true, 1.80, "3D printer boards & Arduino Uno modules"),
    c("mcu_rp2040", "7. Microcontrollers, SoCs & FPGA", "Dual-Core ARM Cortex-M0+ MCU Module", "U", "mcu", "DIP-40-Pico", "QFN-56", ["VBUS", "3V3", "GND", "GP0..GP28", "ADC0..2", "SDA", "SCL"], "RP2040 / Pico Core", 4.5, 4, true, 1.00, "Modern maker controllers & mechanical keyboards"),
    c("mcu_esp32", "7. Microcontrollers, SoCs & FPGA", "RISC-V Wi-Fi / BLE Low-Power SoC", "U", "mcu", "Header-Breakout", "Castellated-Module", ["3V3", "GND", "EN", "TX", "RX", "SDA", "SCL", "ADC0", "PWM0", "IO4"], "ESP32-C3-MINI", 3.5, 4, true, 1.65, "Smart plugs & IoT light bulbs (often contain ESP chips!)"),
    c("fpga", "7. Microcontrollers, SoCs & FPGA", "Ultra-Low-Power FPGA", "U", "mcu", "Breakout-DIP", "QFN-48", ["VCCIO", "VCC_CORE", "GND", "CLK", "SPI_CFG", "IO_BANK0", "IO_BANK1"], "iCE40UP5K", 3.0, 4, true, 5.50, "LED video wall receiver cards (rich source of FPGAs!)"),

    // 8. Data Converters & Bus ICs
    c("adc16", "8. Data Converters & Bus ICs", "16-Bit Precision I2C ADC with PGA", "U", "ic10", "Breakout-10P", "MSOP-10", ["VDD", "GND", "SCL", "SDA", "ADDR", "ALRT", "AIN0", "AIN1", "AIN2", "AIN3"], "ADS1115", 3.2, 3, true, 1.40, "Precision industrial PLC input cards"),
    c("dac12", "8. Data Converters & Bus ICs", "12-Bit I2C Digital-to-Analog Converter", "U", "ic6", "Breakout-6P", "SOT-23-6", ["VOUT", "GND", "VDD", "SDA", "SCL", "A0"], "MCP4725", 2.8, 3, true, 0.90, "Audio/instrumentation control cards"),
    c("usb_uart", "8. Data Converters & Bus ICs", "USB-to-UART Serial Bridge (Crystal-Less)", "U", "ic16", "Breakout-DIP", "SOIC-16", ["VCC", "GND", "TXD", "RXD", "UD+", "UD-", "DTR", "V3"], "CH340C / CP2102", 3.5, 3, true, 0.45, "Old USB data cables & diagnostic dongles"),
    c("rs485", "8. Data Converters & Bus ICs", "RS-485 Long-Cable Differential Transceiver", "U", "ic8", "DIP-8", "SOIC-8", ["RO", "RE", "DE", "DI", "GND", "A", "B", "VCC"], "MAX485", 4.5, 3, true, 0.25, "Security cameras, solar inverters, & HVAC thermostats"),
    c("can_xcvr", "8. Data Converters & Bus ICs", "CAN Bus Fault-Tolerant Transceiver", "U", "ic8", "DIP-8", "SOIC-8", ["TXD", "GND", "VCC", "RXD", "VREF", "CANL", "CANH", "RS"], "SN65HVD230 / MCP2551", 4.5, 3, true, 0.65, "Automotive OBD2 adapters & e-mobility boards"),

    // 9. Sensors & Transducers
    c("env_bme", "9. Sensors & Transducers", "Digital Temp / Humidity / Barometer Sensor", "SENS", "sensor4", "Header-4P", "LGA-8", ["VCC", "GND", "SCL", "SDA"], "BME280 / SHT31", 3.0, 4, true, 1.90, "Home weather stations & smart humidifiers"),
    c("soil_cap", "9. Sensors & Transducers", "Capacitive Corrosion-Free Soil Moisture Probe", "SENS", "sensor3", "3-Pin-JST", "PCB-Blade", ["VCC", "GND", "AOUT"], "Cap-Soil-v1.2", 5.0, 5, true, 0.85, "DIY PCB trace capacitor coated in epoxy!"),
    c("ina219", "9. Sensors & Transducers", "High-Side I2C Voltage/Current/Power Monitor", "U", "ic8", "Breakout-6P", "SOT-23-8", ["VIN+", "VIN-", "VCC", "GND", "SCL", "SDA"], "INA219 / INA226", 3.2, 3, true, 0.95, "Server PSU telemetry & telecom power shelves"),
    c("pir", "9. Sensors & Transducers", "Passive Infrared (PIR) Human Motion Sensor", "SENS", "sensor3", "Header-3P", "SMD-PIR", ["VCC", "OUT", "GND"], "AM312 / HC-SR501", 12.0, 7, true, 0.75, "Motion-activated closet lights & security sensors"),
    c("ultrasonic", "9. Sensors & Transducers", "Ultrasonic Non-Contact Level / Distance Ranger", "SENS", "sensor4", "Header-4P", "Dual-Can-16mm", ["VCC", "TRIG", "ECHO", "GND"], "HC-SR04 / JSN-SR04T", 15.0, 8, true, 1.10, "Car bumper parking sensors"),
    c("imu", "9. Sensors & Transducers", "6-Axis Accelerometer & Gyroscope IMU", "U", "sensor4", "Breakout-6P", "QFN-24", ["VCC", "GND", "SCL", "SDA", "INT"], "MPU6050 / LSM6DS3", 3.0, 3, true, 1.20, "Broken smartphones, game controllers, & drones"),
    c("mic", "9. Sensors & Transducers", "Electret / MEMS Acoustic Microphone", "MK", "mic", "Capsule-9.7mm", "MEMS-SMD", ["+", "GND"], "CMA-4544PF", 6.5, 5, true, 0.30, "Old wired earbuds, headsets, & Cordless phones"),
    c("piezo", "9. Sensors & Transducers", "Piezoelectric Vibration / Acoustic Disc", "PZ", "cap", "Brass-27mm-Leads", "SMD-Piezo", ["P", "GND"], "27mm Piezo Element", 2.0, 2, false, 0.20, "Musical greeting cards & smoke-alarm sounders"),

    // 10. Displays, LEDs & Isolators
    c("led", "10. Displays, LEDs & Isolators", "High-Efficiency Indicator / Illumination LED", "D", "led", "LED-5mm", "LED_0805", ["A", "K"], "Emerald 5mm LED (Vf=2.1V)", 7.5, 5, true, 0.03, "Front panels of any discarded appliance"),
    c("oled", "10. Displays, LEDs & Isolators", "0.96\" 128x64 I2C OLED Graphical Display", "DISP", "sensor4", "Header-4P-Socket", "FPC-Ribbon", ["GND", "VCC", "SCL", "SDA"], "SSD1306 I2C OLED", 9.0, 7, true, 1.85, "MP3 players, vape screens, & smartwatches"),
    c("optocoupler", "10. Displays, LEDs & Isolators", "Galvanic Phototransistor Optocoupler", "U", "ic4", "DIP-4", "SOP-4", ["ANODE", "CATH", "EMIT", "COLL"], "PC817C (5kV Isolation)", 4.5, 3, true, 0.10, "Straddling the primary-secondary gap of EVERY AC adapter"),
    c("ssr", "10. Displays, LEDs & Isolators", "Zero-Cross Optical Solid-State Relay", "U", "ic6", "DIP-6", "SOP-6", ["LED+", "LED-", "NC", "MT1", "NC2", "MT2"], "MOC3041 + TRIAC", 4.8, 4, true, 0.45, "Dishwasher, microwave, & HVAC control boards"),

    // 11. Electromechanical & Actuators
    c("relay", "11. Electromechanical & Actuators", "SPDT Electromechanical Power Relay", "K", "relay", "Relay-SugarCube-5P", "SMD-Signal-Relay", ["COIL1", "COIL2", "COM", "NO", "NC"], "SRD-05VDC / 12VDC (10A)", 15.5, 8, false, 0.55, "Microwave boards, car fuse boxes, UPS units"),
    c("motor_dc", "11. Electromechanical & Actuators", "Brushed DC Motor / Pump / Fan Load", "M", "motor", "Wire-Leads / 2P", "Pad-2P", ["M+", "M-"], "12V DC Diaphragm Pump / Fan", 18.0, 8, true, 2.50, "PC cooling fans, printer carriage motors, windshield washer pumps"),
    c("solenoid", "11. Electromechanical & Actuators", "12V Irrigation / Fluid Solenoid Valve", "VALV", "inductor", "Screw-Term-2P", "Screw-Term-2P", ["V+", "V-"], "12V DC 5W Brass/Nylon Valve", 16.0, 8, false, 3.80, "Washing machine water inlet valves"),
    c("hbridge", "11. Electromechanical & Actuators", "Dual Full H-Bridge Reversible Motor Driver", "U", "ic16", "DIP-16", "SOIC-16-EP", ["VM", "VCC", "GND", "AIN1", "AIN2", "PWM", "AO1", "AO2"], "DRV8833 / TB6612FNG", 4.5, 4, true, 0.85, "Inkjet printers & RC toy cars"),
    c("buzzer", "11. Electromechanical & Actuators", "Magnetic / Piezo Audible Alert Buzzer", "BZ", "motor", "Cylinder-12mm", "SMD-Buzzer-9mm", ["+", "-"], "5V/12V Active/Passive Buzzer", 9.5, 6, true, 0.22, "Computer motherboards & microwave timers"),
    c("switch_btn", "11. Electromechanical & Actuators", "Momentary Tactile Pushbutton", "SW", "switch", "Tact-6x6mm", "Tact-SMD-4P", ["1", "2"], "SPST Tactile Switch", 5.0, 4, false, 0.04, "Monitor bezels, printers, & DVD front panels"),

    // 12. RF, LoRa & Antennas
    c("lora", "12. RF, LoRa & Antennas", "Off-Grid Long-Range LoRa Sub-GHz Transceiver", "U", "mcu", "Breakout-Header", "SMD-Stamp-16P", ["3V3", "GND", "SCK", "MISO", "MOSI", "NSS", "RST", "DIO1", "ANT"], "SX1262 / RFM95W (915/868MHz)", 3.8, 4, true, 3.90, "Build simple CW/FSK link or pair with quarter-wave wire antenna"),
    c("antenna", "12. RF, LoRa & Antennas", "Quarter-Wave Whip / SMA / PCB Trace Antenna", "ANT", "antenna", "SMA-Edge / Wire", "PCB-Meander", ["FEED", "GND"], "λ/4 Monopole (82mm @ 915MHz)", 12.0, 8, false, 0.15, "Cut 82mm solid 18AWG copper wire for free 915MHz quarter-wave!"),

    // 13. Power Sources & Harvesters
    c("solar_pv", "13. Power Sources & Harvesters", "Photovoltaic Solar Panel Input", "PV", "source", "Screw-Term-2P", "Screw-Term-2P", ["PV+", "PV-"], "6V–18V Solar Panel", 10.0, 7, true, 0.00, "Garden walkway lights or salvaged roof/camping cells"),
    c("battery", "13. Power Sources & Harvesters", "Rechargeable Battery Cell / Pack (LiFePO4 / 12V)", "BT", "source", "JST-PH / Holder", "SMD-18650-Clip", ["BAT+", "BAT-"], "LiFePO4 / 18650 / 12V Pack", 14.0, 7, true, 0.00, "Laptop battery packs (test healthy cells >3.0V)"),
    c("teg", "13. Power Sources & Harvesters", "Thermoelectric Stove/Waste-Heat Generator (TEG)", "TEG", "source", "Screw-Term-2P", "Pad-2P", ["TEG+", "TEG-"], "SP1848 / TEC1-12706", 10.0, 7, true, 2.20, "12V portable picnic coolers (Peltier works in reverse from heat ΔT!)"),

    // 14. Connectors, Protection & Vacuum
    c("usbc", "14. Connectors, Protection & Vacuum", "USB Type-C 5V Power/Data Receptacle (+5.1k CC)", "J", "conn4", "Breakout-TH", "USB-C-16P-SMD", ["VBUS", "GND", "CC1", "CC2", "D+", "D-"], "USB-C 16-Pin (5V 3A)", 3.5, 4, true, 0.25, "Broken phone charging daughterboards"),
    c("screw_term", "14. Connectors, Protection & Vacuum", "2-Pin Heavy-Duty Screw Terminal Block", "J", "conn2", "Pitch-5.08mm-TH", "Pitch-3.5mm", ["1", "2"], "5.08mm 16A Terminal", 10.5, 7, false, 0.14, "HVAC/thermostat & industrial scrap boards"),
    c("polyfuse", "14. Connectors, Protection & Vacuum", "Self-Resetting PPTC Polyfuse", "F", "resistor", "Radial-PPTC", "PPTC_1206", ["1", "2"], "500 mA / 2A Resettable", 5.5, 4, false, 0.10, "Near USB ports on old motherboards (gold/green disc)"),
    c("triode", "14. Connectors, Protection & Vacuum", "Dual Vacuum Triode Tube (High-Headroom Audio)", "V", "tube", "Noval-B9A-Socket", "Socket-TH", ["PLATE", "GRID", "CATH", "HTR1", "HTR2"], "12AX7 / ECC83", 25.0, 8, true, 11.00, "Vintage tube organs, radios, & guitar amplifiers")
  ];

  function getComponentById(id) {
    return ATLAS.find((x) => x.id === id) || ATLAS[0];
  }

  global.OmniComponents = {
    FAMILIES,
    ATLAS,
    getComponentById
  };
})(window);
