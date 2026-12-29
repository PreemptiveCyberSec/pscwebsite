/* HELIOS v1.1 framework data. Generated from the PCS Space Data Centre threat model; edit with care. */
window.HELIOS_DATA = {
 "name": "HELIOS",
 "expansion": "High-orbit, Extraterrestrial & Lunar Infrastructure Offensive Security matrix",
 "version": "1.1",
 "published": "2026-12-07",
 "modified": "2026-12-28",
 "crosswalkVersions": {
  "attack": "MITRE ATT&CK Enterprise v20.2",
  "sparta": "Aerospace SPARTA v4.0.1"
 },
 "publisher": "Preemptive Cyber Security (PCS)",
 "author": "Viral Maniar",
 "environments": [
  {
   "id": "LEO",
   "name": "LEO Orbital"
  },
  {
   "id": "GEO",
   "name": "GEO / Cislunar"
  },
  {
   "id": "Lunar",
   "name": "Lunar Surface"
  },
  {
   "id": "Mars",
   "name": "Martian Surface"
  },
  {
   "id": "Deep",
   "name": "Deep Space / Lagrange"
  }
 ],
 "phases": [
  {
   "id": "L1",
   "name": "Design & Supply Chain",
   "desc": "Parts, firmware, software and models are designed, built and bought — years before launch."
  },
  {
   "id": "L2",
   "name": "Integration & Test",
   "desc": "Flatsats, hardware-in-the-loop, environmental test. Systems are exposed and credentials are loose."
  },
  {
   "id": "L3",
   "name": "Launch & Transit",
   "desc": "Launch, separation, cruise. Minimal contact, no physical access, configuration still settling."
  },
  {
   "id": "L4",
   "name": "Deployment & Commissioning",
   "desc": "Unfolding, build-out, first power-on on orbit or on the surface. Trust is bootstrapped here."
  },
  {
   "id": "L5",
   "name": "Operations",
   "desc": "Steady state: serving workloads, commanding, downlinking. The longest and most-targeted phase."
  },
  {
   "id": "L6",
   "name": "Maintenance & Servicing",
   "desc": "Software updates, robotic or crew servicing, spares swap, refuelling and repair visits."
  },
  {
   "id": "L7",
   "name": "Decommissioning",
   "desc": "Passivation, graveyard orbit, surface abandonment. Keys and data outlive the mission if you let them."
  }
 ],
 "components": [
  {
   "id": "PWR",
   "name": "Power",
   "desc": "Solar arrays, RTGs, batteries, distribution, eclipse cycling."
  },
  {
   "id": "THM",
   "name": "Thermal",
   "desc": "Radiators, coolant loops, heat pipes, heaters, insulation."
  },
  {
   "id": "CMP",
   "name": "Compute & Storage",
   "desc": "Servers, hypervisors, containers, storage, BMCs, accelerators."
  },
  {
   "id": "NET",
   "name": "Comms & Networking",
   "desc": "Laser & RF links, DTN, onboard networks, mesh relays."
  },
  {
   "id": "TTC",
   "name": "TT&C & Flight Software",
   "desc": "Commanding, telemetry, ADCS, propulsion control, flight software."
  },
  {
   "id": "GND",
   "name": "Ground Segment",
   "desc": "Ground stations, mission ops, cloud control plane, operator tooling."
  },
  {
   "id": "ROB",
   "name": "Robotics & Autonomy",
   "desc": "Rovers, manipulators, drones, construction & servicing robots, autonomy stack."
  },
  {
   "id": "HAB",
   "name": "Habitat & Life Support",
   "desc": "ECLSS, airlocks, crew networks and systems co-located with the facility."
  },
  {
   "id": "PHY",
   "name": "Structure & Shielding",
   "desc": "Pressure shell, radiation & micrometeoroid shielding, regolith cover, pointing structure."
  },
  {
   "id": "TIME",
   "name": "Time & Navigation",
   "desc": "Clocks, PNT, ephemeris, ranging — everything schedules off these."
  }
 ],
 "tactics": [
  {
   "id": "HEL-TA01",
   "name": "Reconnaissance",
   "purpose": "Learn the target: passes, frequencies, suppliers, signatures.",
   "attack": {
    "id": "TA0043",
    "name": "Reconnaissance"
   },
   "sparta": "Reconnaissance"
  },
  {
   "id": "HEL-TA02",
   "name": "Supply Chain & Development",
   "purpose": "Compromise it before it exists: parts, code, images, models.",
   "attack": {
    "id": "TA0042",
    "name": "Resource Development"
   },
   "sparta": "Resource Development"
  },
  {
   "id": "HEL-TA03",
   "name": "Initial Access",
   "purpose": "Get the first foothold — over the link, via the ground, or in person/robot.",
   "attack": {
    "id": "TA0001",
    "name": "Initial Access"
   },
   "sparta": "Initial Access"
  },
  {
   "id": "HEL-TA04",
   "name": "Execution",
   "purpose": "Run attacker code or commands on the facility.",
   "attack": {
    "id": "TA0002",
    "name": "Execution"
   },
   "sparta": "Execution"
  },
  {
   "id": "HEL-TA05",
   "name": "Persistence",
   "purpose": "Survive reboots, eclipses, updates and safe-modes.",
   "attack": {
    "id": "TA0003",
    "name": "Persistence"
   },
   "sparta": "Persistence"
  },
  {
   "id": "HEL-TA06",
   "name": "Privilege Escalation",
   "purpose": "Move from payload access to bus, facility or mission control.",
   "attack": {
    "id": "TA0004",
    "name": "Privilege Escalation"
   },
   "sparta": null
  },
  {
   "id": "HEL-TA07",
   "name": "Defense Evasion",
   "purpose": "Hide in pass windows, radiation events and store-and-forward gaps.",
   "attack": {
    "id": "TA0005",
    "name": "Stealth"
   },
   "attackAlso": [
    {
     "id": "TA0112",
     "name": "Defense Impairment"
    }
   ],
   "sparta": "Defense Evasion"
  },
  {
   "id": "HEL-TA08",
   "name": "Credential Access",
   "purpose": "Steal the keys and identities that command the facility.",
   "attack": {
    "id": "TA0006",
    "name": "Credential Access"
   },
   "sparta": null
  },
  {
   "id": "HEL-TA09",
   "name": "Discovery",
   "purpose": "Map the bus, the workloads, the power budget and the safety systems.",
   "attack": {
    "id": "TA0007",
    "name": "Discovery"
   },
   "sparta": null
  },
  {
   "id": "HEL-TA10",
   "name": "Lateral Movement",
   "purpose": "Spread: ground→space, node→node, habitat→data centre.",
   "attack": {
    "id": "TA0008",
    "name": "Lateral Movement"
   },
   "sparta": "Lateral Movement"
  },
  {
   "id": "HEL-TA11",
   "name": "Collection",
   "purpose": "Gather workloads, telemetry, keys-in-use and side-channel data.",
   "attack": {
    "id": "TA0009",
    "name": "Collection"
   },
   "sparta": null
  },
  {
   "id": "HEL-TA12",
   "name": "Command & Control",
   "purpose": "Stay in contact across passes, delays and blackouts.",
   "attack": {
    "id": "TA0011",
    "name": "Command and Control"
   },
   "sparta": null
  },
  {
   "id": "HEL-TA13",
   "name": "Exfiltration",
   "purpose": "Get data out — by downlink, by bundle, or by returning hardware.",
   "attack": {
    "id": "TA0010",
    "name": "Exfiltration"
   },
   "sparta": "Exfiltration"
  },
  {
   "id": "HEL-TA14",
   "name": "Impact",
   "purpose": "Cook it, starve it, wipe it, move it — or hold it to ransom.",
   "attack": {
    "id": "TA0040",
    "name": "Impact"
   },
   "sparta": "Impact"
  }
 ],
 "countermeasures": [
  {
   "id": "HEL-M01",
   "name": "Authenticated Command & Link Integrity",
   "description": "Cryptographic authentication and anti-replay on every telecommand, session and bundle (CCSDS SDLS, BPsec), with counters that survive handovers and reboots."
  },
  {
   "id": "HEL-M02",
   "name": "Bus/Payload Segmentation & Hardware Gateways",
   "description": "Hardware-enforced, allow-listed boundaries between payload, bus, habitat, robots and tenants; nodes and robots are endpoints, never bridges."
  },
  {
   "id": "HEL-M03",
   "name": "Independent Physical Safety Interlocks",
   "description": "Non-networked limits for power, thermal, attitude, propulsion and crew safety that no software compromise can inhibit or redefine."
  },
  {
   "id": "HEL-M04",
   "name": "Signed & Attested Code, Firmware, Images and Models",
   "description": "Verified and measured boot, signed golden images, signed models and datasets, and reflash-from-gold recovery checked on the spacecraft."
  },
  {
   "id": "HEL-M05",
   "name": "Supply-Chain & Parts Assurance",
   "description": "Authorised sourcing, lot sampling, chain-of-custody, hosted-payload verification and independent site-survey validation."
  },
  {
   "id": "HEL-M06",
   "name": "Ground-Segment Hardening & Identity",
   "description": "Segmented mission ops, phishing-resistant MFA without exemptions, individual short-lived credentials, jump hosts and egress allow-listing."
  },
  {
   "id": "HEL-M07",
   "name": "Disconnected-Ops Detection & Tamper-Evident Logging",
   "description": "On-board detection and autonomous safe-mode that work without contact, plus append-only, hash-chained logs prioritised for downlink."
  },
  {
   "id": "HEL-M08",
   "name": "Independent Sensing & Physics Plausibility",
   "description": "Diverse sensors and energy/heat/attitude reconciliation that expose spoofed telemetry and slow-drift sabotage."
  },
  {
   "id": "HEL-M09",
   "name": "Hardware Key Custody & Per-Node Keys",
   "description": "Non-exportable keys in secure elements, no fleet-wide masters, tenant-held keys and verified key destruction."
  },
  {
   "id": "HEL-M10",
   "name": "Emissions, Egress & Downlink Discipline",
   "description": "Authorised transmission plans covering RF, optical and thermal emissions; downlink manifests, bundle accounting and DLP for space links."
  },
  {
   "id": "HEL-M11",
   "name": "Tenant Isolation & Confidential Compute",
   "description": "Separate nodes or microVMs for untrusted tenants, no management reachability from hosts, side-channel-aware co-residency."
  },
  {
   "id": "HEL-M12",
   "name": "Operational Exposure Minimisation",
   "description": "Need-to-know schedules, encrypted telemetry, classified topology and load-margin data, and reduced precision in public products."
  },
  {
   "id": "HEL-M13",
   "name": "Robotics & Autonomy Governance",
   "description": "Signed robot tasking, enforced geofences and keep-out zones, attestation at docking, and models that advise while interlocks decide."
  },
  {
   "id": "HEL-M14",
   "name": "Resilient Recovery & Lifeboat Commanding",
   "description": "Immutable off-node backups, tested restores, an independent emergency command path, and decommissioning that destroys keys and data."
  },
  {
   "id": "HEL-M15",
   "name": "Crew & Operator Verification Culture",
   "description": "Delay-tolerant verification codes, never-do-by-message lists, social-engineering drills, and clear crew data-handling rules."
  }
 ],
 "techniques": [
  {
   "id": "HEL-T001",
   "legacyId": "SDC-001",
   "tactic": "HEL-TA01",
   "name": "Orbital, Pass & Spectrum Reconnaissance",
   "severity": "Medium",
   "components": [
    "NET",
    "TTC",
    "GND"
   ],
   "phases": [
    "L1",
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Attacker maps contact windows, frequencies, laser terminal schedules and ground-station geometry from public ephemeris, filings and observation — the timetable every later attack is planned around.",
   "example": "Two-line elements and ITU filings give pass times to the minute; an SDR near a ground station confirms which passes actually carry traffic.",
   "detection": "Correlate public tracking with your real contact plan; treat unexpected RF observation reports and filing-data scraping as early warning.",
   "mitigation": "Keep operational schedules need-to-know, vary non-essential contact patterns, and assume orbit and spectrum are public — defend the link, not the timetable.",
   "countermeasures": [
    "HEL-M12"
   ]
  },
  {
   "id": "HEL-T002",
   "legacyId": "SDC-002",
   "tactic": "HEL-TA01",
   "name": "Ground Station & Supplier OSINT",
   "severity": "High",
   "components": [
    "GND"
   ],
   "phases": [
    "L1",
    "L2",
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Targeting the people and vendors who can command the facility: operator rosters, supplier staff, job ads naming the exact flight-software stack, and conference talks describing procedures.",
   "example": "A job ad lists the CCSDS stack, hypervisor and ground system by name; three months later the phishing lure quotes them back verbatim.",
   "detection": "Brief staff on disclosure, review public postings for stack details, monitor for lookalike domains and credential-stuffing against operator accounts.",
   "mitigation": "Publish less: generic job ads, no named tooling in talks without review, phishing-resistant MFA for every ops-adjacent account.",
   "countermeasures": [
    "HEL-M06",
    "HEL-M12",
    "HEL-M15"
   ]
  },
  {
   "id": "HEL-T003",
   "legacyId": "SDC-003",
   "tactic": "HEL-TA01",
   "name": "Thermal & Power Signature Fingerprinting",
   "severity": "Medium",
   "components": [
    "THM",
    "PWR"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Workload and health leak through physics: radiator temperature, eclipse battery depth and solar-array behaviour reveal what the facility is computing and when it is stressed.",
   "example": "Infrared observation of a Lunar facility's radiators shows a nightly hot period — the batch workload window, and the worst moment to force extra load.",
   "detection": "Model your own observable signatures; assume a capable observer can read duty cycles from thermal and power behaviour.",
   "mitigation": "Where it matters, flatten signatures: schedule-sensitive work is hard to hide, so pair this with load headroom so a timed attack still fails.",
   "countermeasures": [
    "HEL-M08",
    "HEL-M12"
   ]
  },
  {
   "id": "HEL-T004",
   "legacyId": "SDC-004",
   "tactic": "HEL-TA01",
   "name": "Telemetry Eavesdropping & Decoding",
   "severity": "High",
   "components": [
    "NET",
    "TTC"
   ],
   "phases": [
    "L3",
    "L4",
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Downlinked telemetry is often unencrypted or weakly protected. Decoding housekeeping frames reveals mode, faults, software versions and sometimes the command echo — a free discovery feed.",
   "example": "An amateur-grade receiver decodes unencrypted housekeeping during LEO passes and builds a complete fault and version history of the node.",
   "detection": "Audit what your own downlink reveals with a receiver you do not control; alert on telemetry fields that expose versions or security state.",
   "mitigation": "Encrypt and authenticate telemetry (SDLS), minimise security-relevant fields in clear beacons, and rotate any secret that has ever flown in plaintext.",
   "countermeasures": [
    "HEL-M01",
    "HEL-M12"
   ]
  },
  {
   "id": "HEL-T005",
   "legacyId": "SDC-005",
   "tactic": "HEL-TA01",
   "name": "Planetary Site Survey Subversion",
   "severity": "Medium",
   "components": [
    "PHY",
    "ROB",
    "HAB"
   ],
   "phases": [
    "L1",
    "L4"
   ],
   "environments": [
    "Lunar",
    "Mars"
   ],
   "description": "For surface facilities, poisoned or misread survey data — regolith bearing strength, radiation maps, dust behaviour — bakes a vulnerability into where and how the facility is built.",
   "example": "A falsified regolith survey places a Mars facility where seasonal dust accumulation will slowly blind its radiators and arrays.",
   "detection": "Cross-check survey data from independent instruments; treat single-source site data as untrusted input to engineering decisions.",
   "mitigation": "Independent verification surveys, conservative siting margins, and post-deployment inspection by rover before crew or critical workloads depend on the site.",
   "countermeasures": [
    "HEL-M05"
   ]
  },
  {
   "id": "HEL-T006",
   "legacyId": "SDC-006",
   "tactic": "HEL-TA02",
   "name": "Compromised Flight or Server Firmware",
   "severity": "Critical",
   "components": [
    "CMP",
    "TTC"
   ],
   "phases": [
    "L1",
    "L2"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Malicious or backdoored firmware in server BMCs, power controllers or flight computers ships with the facility and survives every software reinstall above it.",
   "example": "A BMC firmware implant in the compute sleds wakes on a magic telemetry frame and opens a maintenance channel the hypervisor cannot see.",
   "detection": "Verify firmware hashes against vendor-signed manifests at integration and periodically in flight; watch for unexplained BMC network or power behaviour.",
   "mitigation": "Signed firmware with on-device verification, measured boot, supplier diversity for critical controllers, and a reflash-from-gold path that does not trust the installed image.",
   "countermeasures": [
    "HEL-M04",
    "HEL-M05"
   ]
  },
  {
   "id": "HEL-T007",
   "legacyId": "SDC-007",
   "tactic": "HEL-TA02",
   "name": "Poisoned Golden Image / Update Package",
   "severity": "Critical",
   "components": [
    "CMP"
   ],
   "phases": [
    "L1",
    "L2",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "The OS image, container base or update package the whole fleet trusts is altered once — and deployed everywhere, by your own pipeline, with valid-looking provenance.",
   "example": "A build-server compromise inserts a backdoored library into the golden image; every node that 'securely updates' installs the implant.",
   "detection": "Reproducible-build checks, image hash attestation at boot, and canary nodes that deploy first and report behaviour before fleet rollout.",
   "mitigation": "Sign images in an HSM-backed pipeline, verify on the node before activation, keep a known-good rollback image the update path cannot overwrite.",
   "countermeasures": [
    "HEL-M04"
   ]
  },
  {
   "id": "HEL-T008",
   "legacyId": "SDC-008",
   "tactic": "HEL-TA02",
   "name": "Counterfeit or Trojanised Hardware",
   "severity": "Critical",
   "components": [
    "PWR",
    "THM",
    "CMP",
    "TTC"
   ],
   "phases": [
    "L1",
    "L2"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Radiation-hardened and space-grade parts are scarce, expensive and brokered — ideal cover for counterfeit or modified components in power, thermal or compute hardware.",
   "example": "A brokered batch of power MOSFETs carries a derating flaw: genuine-looking, passing bench test, failing early under eclipse cycling — on orbit.",
   "detection": "Destructive and X-ray sampling of brokered lots, electrical characterisation beyond datasheet spot-checks, chain-of-custody gaps treated as findings.",
   "mitigation": "Buy through authorised channels, maintain a trusted-parts list, design power and thermal paths to tolerate a single bad lot without losing the facility.",
   "countermeasures": [
    "HEL-M05"
   ]
  },
  {
   "id": "HEL-T009",
   "legacyId": "SDC-009",
   "tactic": "HEL-TA02",
   "name": "Build Pipeline & SBOM Tampering",
   "severity": "High",
   "components": [
    "CMP",
    "GND"
   ],
   "phases": [
    "L1",
    "L2"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Attack the CI/CD, dependency mirrors and software bill of materials so the manifest says clean while the binary is not — especially effective where flight software builds are infrequent and hard to reproduce.",
   "example": "A dependency is swapped in the offline mirror used for flight builds; the SBOM, generated from the manifest rather than the binary, reports the clean version.",
   "detection": "Generate SBOMs from built artefacts, diff successive builds, alert on any pipeline change outside a change window.",
   "mitigation": "Hermetic, reproducible builds; pinned dependencies with hash verification; SBOM signed and checked against the artefact that actually flies.",
   "countermeasures": [
    "HEL-M04",
    "HEL-M05"
   ]
  },
  {
   "id": "HEL-T010",
   "legacyId": "SDC-010",
   "tactic": "HEL-TA02",
   "name": "Poisoned AI Model or Training Data",
   "severity": "High",
   "components": [
    "CMP",
    "ROB"
   ],
   "phases": [
    "L1",
    "L2",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Facilities run models for autonomy, predictive maintenance and workload scheduling. A poisoned model or dataset flies as data, evades code review, and misbehaves only on its trigger.",
   "example": "A predictive-maintenance model trained on subtly falsified vibration data learns to ignore the coolant-pump failure signature it exists to catch.",
   "detection": "Hold-out validation on independently sourced data, model behaviour monitoring against physics-based sanity limits in operation.",
   "mitigation": "Sign models and datasets like code, evaluate on trusted hold-outs, and never let a model override hard safety limits — models advise, interlocks decide.",
   "countermeasures": [
    "HEL-M04",
    "HEL-M13"
   ]
  },
  {
   "id": "HEL-T011",
   "legacyId": "SDC-011",
   "tactic": "HEL-TA02",
   "name": "Compromised Spares & Servicing Kit",
   "severity": "High",
   "components": [
    "PHY",
    "ROB",
    "CMP"
   ],
   "phases": [
    "L1",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars"
   ],
   "description": "Spares, replacement sleds and servicing tools sit in storage for years, handled by many parties. A tampered spare is installed later by trusted hands, inside the perimeter.",
   "example": "A replacement storage sled, tampered with in a warehouse, is fitted during a Lunar servicing visit and implants the array it joins.",
   "detection": "Seal and inventory spares with tamper evidence; verify hashes and run attestation on any part before it joins the live system.",
   "mitigation": "Treat spares as untrusted until attested: sealed storage, two-person integrity checks, post-install behavioural quarantine before production data touches the part.",
   "countermeasures": [
    "HEL-M04",
    "HEL-M05"
   ]
  },
  {
   "id": "HEL-T012",
   "legacyId": "SDC-012",
   "tactic": "HEL-TA03",
   "name": "RF / Laser Link Spoofing & Injection",
   "severity": "Critical",
   "components": [
    "NET",
    "TTC"
   ],
   "phases": [
    "L3",
    "L4",
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "If the uplink accepts frames that merely look right, an attacker with a transmitter and the pass timetable can inject commands — no network access needed. Laser links narrow the geometry but not the logic flaw.",
   "example": "During a GEO relay window, spoofed ranging and command frames are accepted because the link authenticates by frequency and timing, not cryptography.",
   "detection": "Command-path authentication failures logged and alerted on board; ground correlation of commanded vs observed state after every contact.",
   "mitigation": "Cryptographic authentication on every command frame (CCSDS SDLS), anti-replay counters, and rejection — never silent acceptance — of unauthenticated frames.",
   "countermeasures": [
    "HEL-M01"
   ]
  },
  {
   "id": "HEL-T013",
   "legacyId": "SDC-013",
   "tactic": "HEL-TA03",
   "name": "Ground Station / Mission Ops Compromise",
   "severity": "Critical",
   "components": [
    "GND"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "The ground segment is ordinary IT — email, VPNs, cloud consoles — holding extraordinary privilege: it can command a facility no one can physically reach. It is the softest path to the hardest target.",
   "example": "A mission-ops VPN appliance exploit gives the attacker the operator workstation pool; the space segment faithfully executes everything sent from it.",
   "detection": "Standard enterprise detection, plus space-specific tripwires: commands generated outside scheduled contacts, or from unusual operator hosts.",
   "mitigation": "Segment mission ops from corporate IT, hardware-key MFA, jump hosts with session recording, and on-board command allow-listing so even a trusted ground cannot send forbidden commands.",
   "countermeasures": [
    "HEL-M06"
   ]
  },
  {
   "id": "HEL-T014",
   "legacyId": "SDC-014",
   "tactic": "HEL-TA03",
   "name": "Exploited Telecommand Parser",
   "severity": "Critical",
   "components": [
    "TTC",
    "CMP"
   ],
   "phases": [
    "L3",
    "L4",
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Flight-software command parsers are exposed, privileged parsers. A malformed CCSDS frame or file-upload that reaches memory-unsafe parsing code is remote code execution on the spacecraft bus.",
   "example": "A crafted file-transfer (CFDP) segment overflows the parser on the payload computer, which shares a bus with attitude control.",
   "detection": "Fuzz parsers with flight-like inputs before launch; in flight, watch for parser restarts, watchdog trips and malformed-frame counters.",
   "mitigation": "Memory-safe or sandboxed parsers, strict frame validation before privileged handling, and a payload/bus boundary that assumes the parser is already compromised.",
   "countermeasures": [
    "HEL-M01",
    "HEL-M02"
   ]
  },
  {
   "id": "HEL-T015",
   "legacyId": "SDC-015",
   "tactic": "HEL-TA03",
   "name": "Docking & Servicing Port Access",
   "severity": "High",
   "components": [
    "PHY",
    "ROB",
    "TTC"
   ],
   "phases": [
    "L4",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars"
   ],
   "description": "Docking ports, servicing interfaces and surface access panels are physical network ports. A visiting vehicle, servicing robot or 'inspector' that can mate can often also talk.",
   "example": "A servicing vehicle docks legitimately for refuelling; its data interface probes beyond the fuelling profile into the facility management network.",
   "detection": "Port-level session logging, unexpected protocol detection on servicing interfaces, physical tamper switches on access panels.",
   "mitigation": "Treat every physical port as an untrusted network: authentication, least-privilege service profiles, galvanic or data-diode separation where only power or fluid should cross.",
   "countermeasures": [
    "HEL-M02",
    "HEL-M13"
   ]
  },
  {
   "id": "HEL-T016",
   "legacyId": "SDC-016",
   "tactic": "HEL-TA03",
   "name": "Crew & Habitat Network Pivot",
   "severity": "High",
   "components": [
    "HAB",
    "NET"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "Lunar",
    "Mars"
   ],
   "description": "Where crew live beside the data centre, habitat systems — crew devices, entertainment, medical, ECLSS controllers — share power, cooling and sometimes network with it. The crew LAN is the beachhead.",
   "example": "A compromised crew tablet on the habitat network scans sideways and finds the facility management interface that was 'temporarily' bridged for a maintenance task.",
   "detection": "Network segmentation monitoring between habitat and facility zones; alert on any cross-zone flow outside a maintenance window.",
   "mitigation": "Hard segmentation between crew/habitat and facility networks, time-boxed and alarmed maintenance bridges, no standing routes from crew devices to management planes.",
   "countermeasures": [
    "HEL-M02",
    "HEL-M15"
   ]
  },
  {
   "id": "HEL-T017",
   "legacyId": "SDC-017",
   "tactic": "HEL-TA03",
   "name": "Stowaway Device in Cargo or Payload",
   "severity": "High",
   "components": [
    "PHY",
    "CMP",
    "NET"
   ],
   "phases": [
    "L1",
    "L3",
    "L4"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Mass and volume are audited; electronics hide well. A small rogue device in cargo, a hosted payload or a co-manifested cubesat rides up inside every perimeter and wakes up on orbit.",
   "example": "A hosted payload with an undisclosed transmitter begins beaconing facility telemetry it can receive over a shared harness to a third-party ground station.",
   "detection": "RF surveys after deployment, power-draw accounting per payload, manifest-vs-observed emissions diffing.",
   "mitigation": "Strict hosted-payload isolation (power, data, RF), post-deployment emissions surveys, and contractual plus technical verification of co-manifested payloads.",
   "countermeasures": [
    "HEL-M02",
    "HEL-M05",
    "HEL-M10"
   ]
  },
  {
   "id": "HEL-T018",
   "legacyId": "SDC-018",
   "tactic": "HEL-TA04",
   "name": "Malicious Telecommand Execution",
   "severity": "Critical",
   "components": [
    "TTC"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "With any command path — stolen, spoofed or abused — the attacker simply uses the facility's own commanding: mode changes, heater control, memory loads, actuator commands. No exploit required.",
   "example": "Using a harvested operator session, the attacker uploads a new command sequence that disables battery heaters before eclipse season.",
   "detection": "Command auditing against the approved plan; on-board allow-lists reject out-of-envelope commands even from authenticated sources.",
   "mitigation": "Two-person authorisation for hazardous commands, on-board command allow-listing and rate limits, hazardous functions behind separate keys and interlocks.",
   "countermeasures": [
    "HEL-M01"
   ]
  },
  {
   "id": "HEL-T019",
   "legacyId": "SDC-019",
   "tactic": "HEL-TA04",
   "name": "Workload / Container Escape in Orbital Cloud",
   "severity": "High",
   "components": [
    "CMP"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "The facility sells compute. A tenant workload that escapes its container or VM reaches the host — and the host reaches the facility management plane if segmentation is lazy.",
   "example": "A customer inference job exploits a GPU driver flaw, escapes to the host, and finds the host can reach the power-controller network 'for monitoring'.",
   "detection": "Hypervisor escape detection, host integrity monitoring, tenant-to-management flow attempts logged and blocked.",
   "mitigation": "Strong tenant isolation (separate nodes or microVMs for untrusted tenants), no management reachability from compute hosts, accelerated patching path for hypervisor and drivers.",
   "countermeasures": [
    "HEL-M02",
    "HEL-M11"
   ]
  },
  {
   "id": "HEL-T020",
   "legacyId": "SDC-020",
   "tactic": "HEL-TA04",
   "name": "Scripting & Tasking Abuse in Flight Software",
   "severity": "High",
   "components": [
    "TTC",
    "CMP"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Stored command sequences, on-board scripts and autonomy rules are code that operators are expected to upload. An attacker who can author or alter them executes with flight-software privilege, on schedule.",
   "example": "A modified stored sequence runs during a ground-station blackout, re-tasking the facility while no operator is watching.",
   "detection": "Diff every uploaded sequence against its approved version; alert on sequences scheduled for no-contact periods.",
   "mitigation": "Signed, reviewed command sequences; separation between who authors and who approves; on-board logging of sequence provenance that survives reboot.",
   "countermeasures": [
    "HEL-M01"
   ]
  },
  {
   "id": "HEL-T021",
   "legacyId": "SDC-021",
   "tactic": "HEL-TA04",
   "name": "Robotics Command Execution",
   "severity": "High",
   "components": [
    "ROB"
   ],
   "phases": [
    "L4",
    "L5",
    "L6"
   ],
   "environments": [
    "Lunar",
    "Mars",
    "LEO"
   ],
   "description": "Surface and servicing robots accept tasking — drive, dig, dock, manipulate. Attacker tasking turns the maintenance fleet into hands inside the facility.",
   "example": "A construction rover is re-tasked at night to excavate against a buried coolant line, logged as 'site grading'.",
   "detection": "Robot task auditing against the work plan; geofencing violations and off-hours heavy work alerted locally, not just on Earth.",
   "mitigation": "Signed robot tasking, geofences and keep-out zones enforced on the robot, and physical-work plans approved separately from routine telemetry tasking.",
   "countermeasures": [
    "HEL-M03",
    "HEL-M13"
   ]
  },
  {
   "id": "HEL-T022",
   "legacyId": "SDC-022",
   "tactic": "HEL-TA04",
   "name": "Time-Triggered / Dormant Payload Activation",
   "severity": "Medium",
   "components": [
    "CMP",
    "TTC"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Code planted early waits for a date, an orbital position, a radiation count or a specific telemetry value. At Mars delay or in a LEO blackout, the trigger fires with no attacker connected at all.",
   "example": "An implant from the supply-chain phase activates on the first eclipse after solstice, when ground response is slowest.",
   "detection": "Behavioural baselining across seasons and orbital cycles; code and configuration inventory diffs that catch dormant additions.",
   "mitigation": "Minimise dormant code paths, inventory everything resident on board, and design safe-mode to be reachable by physics (watchdogs, interlocks) not just by software state.",
   "countermeasures": [
    "HEL-M03",
    "HEL-M07"
   ]
  },
  {
   "id": "HEL-T023",
   "legacyId": "SDC-023",
   "tactic": "HEL-TA05",
   "name": "Firmware / Bootloader Persistence",
   "severity": "Critical",
   "components": [
    "CMP",
    "TTC",
    "PWR"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Implants in BMC, bootloader, power-controller or radio firmware survive OS reinstall, storage wipe and most 'clean' recoveries — the standard ground playbook does not reach them.",
   "example": "After operators reimage the compute sleds from gold, the implant returns within a day: it lived in the sleds' BMC firmware all along.",
   "detection": "Periodic firmware measurement against signed manifests; attestation failures treated as security incidents, not maintenance tickets.",
   "mitigation": "Verified and measured boot anchored in hardware, signed firmware at every layer, and a recovery procedure that reflashes controllers — not just the OS.",
   "countermeasures": [
    "HEL-M04"
   ]
  },
  {
   "id": "HEL-T024",
   "legacyId": "SDC-024",
   "tactic": "HEL-TA05",
   "name": "Scheduler, Stored-Sequence & DTN Bundle Persistence",
   "severity": "High",
   "components": [
    "TTC",
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Cron-like schedulers, stored command sequences and queued DTN bundles are persistence mechanisms operators built themselves: plant the instruction once, it re-executes or re-delivers long after access is lost.",
   "example": "A malicious bundle sits in the DTN queue for a Mars relay; every time the link re-establishes, it re-delivers the payload to a fresh node.",
   "detection": "Audit schedulers, sequence stores and bundle queues as code; alert on entries with no matching approved change.",
   "mitigation": "Sign and inventory scheduled work like software releases; purge queues as part of incident response — including bundles in flight.",
   "countermeasures": [
    "HEL-M01",
    "HEL-M07"
   ]
  },
  {
   "id": "HEL-T025",
   "legacyId": "SDC-025",
   "tactic": "HEL-TA05",
   "name": "Hidden Account in the Mission Control Plane",
   "severity": "High",
   "components": [
    "GND",
    "CMP"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "A rogue operator account, API key or service identity in the ground control plane or facility management plane outlives the intrusion that created it and looks like administration.",
   "example": "A 'backup automation' API key, created during the intrusion, is used months later from a new host to re-enter the facility.",
   "detection": "Identity inventory reconciliation: every account and key mapped to an owner and a ticket, on a schedule, with orphan alerts.",
   "mitigation": "Centralised identity with short-lived credentials, no shared operator accounts, and automatic expiry for service keys unless actively renewed.",
   "countermeasures": [
    "HEL-M06"
   ]
  },
  {
   "id": "HEL-T026",
   "legacyId": "SDC-026",
   "tactic": "HEL-TA05",
   "name": "Thermal / Power Controller Logic Implant",
   "severity": "Critical",
   "components": [
    "THM",
    "PWR"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Altering control logic — setpoints, hysteresis, charge limits — persists as 'configuration', survives reboots, and only manifests as physics later: a battery that ages in months, a loop that fails on the hottest day.",
   "example": "Charge-voltage limits are raised by 2%: invisible in telemetry summaries, the battery pack loses half its life in one season.",
   "detection": "Configuration change auditing on every controller; physics plausibility checks comparing commanded setpoints to design envelopes.",
   "mitigation": "Signed configuration, design-envelope limits enforced in controller firmware below the network layer, and independent analogue trips for destructive limits.",
   "countermeasures": [
    "HEL-M03",
    "HEL-M08"
   ]
  },
  {
   "id": "HEL-T027",
   "legacyId": "SDC-027",
   "tactic": "HEL-TA05",
   "name": "Buried or Out-of-Band Persistence Device",
   "severity": "Medium",
   "components": [
    "PHY",
    "NET"
   ],
   "phases": [
    "L4",
    "L5",
    "L6"
   ],
   "environments": [
    "Lunar",
    "Mars",
    "LEO"
   ],
   "description": "A small device attached during deployment or servicing — or literally buried in regolith near a surface facility — listens, relays or waits, outside every software inventory.",
   "example": "A coin-sized relay found (in a drill scenario) under a Lunar cable tray, bridging the facility LAN to a long-range transmitter in the dark.",
   "detection": "Physical inspection regimes, RF environment surveys, power and mass budget reconciliation after every servicing visit.",
   "mitigation": "Tamper-evident enclosures, post-servicing surveys as a checklist item with sign-off, and network designs that assume an unknown device is already attached.",
   "countermeasures": [
    "HEL-M02",
    "HEL-M10"
   ]
  },
  {
   "id": "HEL-T028",
   "legacyId": "SDC-028",
   "tactic": "HEL-TA05",
   "name": "Backup, Snapshot & Golden-Image Poisoning",
   "severity": "High",
   "components": [
    "CMP"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Poison the recovery path and every restore re-infects: backups, snapshots and the rollback image are high-value, low-scrutiny stores.",
   "example": "Operators restore a 'clean' snapshot taken after the intrusion; the attacker's accounts and implants return with it, twice.",
   "detection": "Backup integrity verification and restore-time malware scanning; alert when backup content changes outside application behaviour.",
   "mitigation": "Immutable, signed backups with verified restore testing; keep at least one recovery point anchored to a pre-flight gold image that operations cannot modify.",
   "countermeasures": [
    "HEL-M04",
    "HEL-M14"
   ]
  },
  {
   "id": "HEL-T029",
   "legacyId": "SDC-029",
   "tactic": "HEL-TA06",
   "name": "TT&C Privilege Boundary Crossing",
   "severity": "Critical",
   "components": [
    "TTC",
    "CMP"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Payload-to-bus escalation is the space-specific privilege escalation: from the data-centre payload into attitude, propulsion or power control — the difference between losing data and losing the spacecraft.",
   "example": "From an escaped tenant workload, the attacker reaches the payload interface, then abuses an overly broad command dictionary to send ADCS commands.",
   "detection": "Bus command auditing: any command originating from the payload segment is an alert by default.",
   "mitigation": "Minimal command dictionary across the boundary, hardware gateway enforcing it, and bus functions that physically cannot be commanded from the payload side.",
   "countermeasures": [
    "HEL-M02"
   ]
  },
  {
   "id": "HEL-T030",
   "legacyId": "SDC-030",
   "tactic": "HEL-TA06",
   "name": "Hypervisor / BMC / Management-Controller Escape",
   "severity": "High",
   "components": [
    "CMP"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Management controllers sit below and beside every server: BMCs, chassis managers, power shelves. Compromising one is privilege over all of them, including power-cycling and console access.",
   "example": "A BMC vulnerability gives the attacker virtual console on every sled in the rack — including the one running the facility's own security monitoring.",
   "detection": "BMC network segmentation monitoring, firmware attestation, console-access logging shipped off the chassis.",
   "mitigation": "Isolate management networks, patch BMCs on the same cadence as servers, disable unused virtual-media and console features.",
   "countermeasures": [
    "HEL-M02",
    "HEL-M11"
   ]
  },
  {
   "id": "HEL-T031",
   "legacyId": "SDC-031",
   "tactic": "HEL-TA06",
   "name": "Fault Injection / Radiation-Assisted Glitching",
   "severity": "High",
   "components": [
    "CMP",
    "TTC",
    "TIME"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Deep"
   ],
   "description": "Space adds an attacker's ally: the radiation environment. Timed operations during solar events, or induced single-event upsets, can skip checks, flip bits in keys or corrupt comparisons — and look like weather.",
   "example": "During a solar storm, repeated authentication-check failures on one node are logged as radiation upsets; one of them was induced to bypass a signature check on a memory load.",
   "detection": "Correlate security-check failures with the real space-weather record; repeated 'upsets' on the same check are an incident, not weather.",
   "mitigation": "Radiation-hardened design for security-critical checks: redundant comparison, error-correcting memory for keys, and fail-closed behaviour on any check anomaly.",
   "countermeasures": [
    "HEL-M07"
   ]
  },
  {
   "id": "HEL-T032",
   "legacyId": "SDC-032",
   "tactic": "HEL-TA06",
   "name": "Autonomy Safety-Interlock Bypass",
   "severity": "Critical",
   "components": [
    "ROB",
    "TTC",
    "HAB"
   ],
   "phases": [
    "L4",
    "L5",
    "L6"
   ],
   "environments": [
    "Lunar",
    "Mars",
    "LEO"
   ],
   "description": "Autonomous systems act fast and far from oversight. Bypassing or redefining their safety interlocks — collision, keep-out, crew proximity, pressure — escalates a software compromise into physical action.",
   "example": "A servicing robot's proximity interlock is reclassified as 'degraded sensor' by altered autonomy rules; it strikes a radiator panel it was meant to repair.",
   "detection": "Interlock state changes logged and alarmed independently of the autonomy stack; physical near-miss reporting.",
   "mitigation": "Interlocks implemented below the autonomy layer, in simple verifiable logic or hardware; changing them requires the same authority as changing flight software.",
   "countermeasures": [
    "HEL-M03",
    "HEL-M13"
   ]
  },
  {
   "id": "HEL-T033",
   "legacyId": "SDC-033",
   "tactic": "HEL-TA06",
   "name": "Token & Key Reuse Across Delay-Tolerant Identity",
   "severity": "Medium",
   "components": [
    "NET",
    "GND"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Long delays and intermittent links tempt long-lived tokens and pre-shared session keys. A captured token stays valid across passes, relays and days — escalation by patience.",
   "example": "A session token captured from a Lunar relay remains valid for nine days because expiry was set generously 'for the delay'.",
   "detection": "Token lifetime and reuse analytics; alert on one token used from two segments or after its operational window.",
   "mitigation": "Short-lived, scope-bound credentials designed for DTN reality: pre-provisioned, narrowly scoped, single-purpose keys instead of broad long-lived tokens.",
   "countermeasures": [
    "HEL-M01",
    "HEL-M06",
    "HEL-M09"
   ]
  },
  {
   "id": "HEL-T034",
   "legacyId": "SDC-034",
   "tactic": "HEL-TA07",
   "name": "Telemetry Spoofing & Sensor Masking",
   "severity": "Critical",
   "components": [
    "TTC",
    "THM",
    "PWR"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Make the facility lie about itself: spoofed housekeeping shows nominal temperatures, voltages and modes while the real system is being driven to failure. Ground and autonomy both fly blind.",
   "example": "Coolant flow is cut by compromised control logic while flow telemetry continues reporting the pre-attack value — until a thermal trip does the reporting instead.",
   "detection": "Cross-check independent sensors (physics must agree: power in = heat out), and alert on telemetry that is too smooth or too consistent.",
   "mitigation": "Diverse, independent sensing for critical values; on-board plausibility checks that enter safe-mode on disagreement without waiting for the ground.",
   "countermeasures": [
    "HEL-M08"
   ]
  },
  {
   "id": "HEL-T035",
   "legacyId": "SDC-035",
   "tactic": "HEL-TA07",
   "name": "Eclipse, Pass-Window & Delay Timing Evasion",
   "severity": "High",
   "components": [
    "NET",
    "TTC"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Act when no one can watch or respond: during eclipse, between LEO passes, in Lunar night, or inside the 20-minute Mars delay. The calendar of blindness is public — see HEL-T001.",
   "example": "Every malicious command in a LEO intrusion is sent in the last 90 seconds of a pass; responses wait a full orbit, logs arrive after the next action.",
   "detection": "On-board detection and autonomous response that do not need a contact; forensic logging with tamper-evident sequencing across gaps.",
   "mitigation": "Design detection for disconnected operation: local alerting, local safe-mode triggers, and store-and-forward logs that cannot be edited during the gap.",
   "countermeasures": [
    "HEL-M07"
   ]
  },
  {
   "id": "HEL-T036",
   "legacyId": "SDC-036",
   "tactic": "HEL-TA07",
   "name": "Log Destruction in Store-and-Forward Buffers",
   "severity": "High",
   "components": [
    "CMP",
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Logs queue on board waiting for downlink. Deleting or editing the queue before the pass erases the incident — the ground cannot miss what it never receives.",
   "example": "After a night of malicious tasking on Mars, the rover-relayed log bundle is purged from the facility's DTN queue before the morning relay window.",
   "detection": "Sequence gaps in received logs treated as incidents; on-board log counters reconciled against ground receipts.",
   "mitigation": "Append-only, hash-chained on-board logging with counters the attacker cannot roll back; prioritise security logs in downlink so they leave first.",
   "countermeasures": [
    "HEL-M07"
   ]
  },
  {
   "id": "HEL-T037",
   "legacyId": "SDC-037",
   "tactic": "HEL-TA07",
   "name": "Living off the Spacecraft",
   "severity": "Medium",
   "components": [
    "TTC",
    "CMP",
    "ROB"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Abuse legitimate features instead of malware: file transfer, stored sequences, diagnostic modes, engineering telemetry and maintenance shells. Nothing malicious to signature, everything malicious in intent.",
   "example": "The entire intrusion uses only the standard file-upload and sequence tools — indistinguishable from engineering activity except in what was uploaded.",
   "detection": "Behavioural analytics on engineering functions: who, when, what changed — baselined per operator and per mission phase.",
   "mitigation": "Constrain engineering modes by phase (test modes off in operations), require elevated authorisation for diagnostics, and audit feature use, not just logins.",
   "countermeasures": [
    "HEL-M07"
   ]
  },
  {
   "id": "HEL-T038",
   "legacyId": "SDC-038",
   "tactic": "HEL-TA07",
   "name": "Radiation / Solar Event as Cover",
   "severity": "Medium",
   "components": [
    "PHY",
    "TTC"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "A real solar storm or a high-radiation pass provides plausible deniability for resets, bit flips and outages the attacker actually caused — incident response closes the ticket as 'space weather'.",
   "example": "A storage wipe is executed at the peak of a geomagnetic storm; the post-incident review attributes the corruption to the storm and closes.",
   "detection": "Require evidence, not timing, to attribute anomalies to space weather; compare affected systems against the actual radiation exposure record.",
   "mitigation": "Instrument radiation exposure per subsystem so 'the storm did it' is a testable claim, and keep security review mandatory for storm-coincident security events.",
   "countermeasures": [
    "HEL-M07"
   ]
  },
  {
   "id": "HEL-T039",
   "legacyId": "SDC-039",
   "tactic": "HEL-TA07",
   "name": "Anti-Forensics via Volatile Memory & Degradation",
   "severity": "Medium",
   "components": [
    "CMP"
   ],
   "phases": [
    "L5",
    "L7"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Evidence off-Earth is fragile: volatile-only implants vanish on the reboots radiation forces anyway, and media degrades. An attacker who keeps artefacts in RAM may never leave a recoverable trace.",
   "example": "A volatile implant operates for months across LEO, disappearing at each watchdog reboot and re-infecting from a single queued DTN bundle (HEL-T024).",
   "detection": "Memory capture before planned reboots where feasible; treat unexplained reboot clusters as forensic events.",
   "mitigation": "Tamper-evident off-board log streaming (even delayed), and incident procedures that preserve state before the reflex reboot.",
   "countermeasures": [
    "HEL-M07",
    "HEL-M14"
   ]
  },
  {
   "id": "HEL-T040",
   "legacyId": "SDC-040",
   "tactic": "HEL-TA08",
   "name": "Key Extraction from Unshielded Storage",
   "severity": "Critical",
   "components": [
    "CMP",
    "TTC"
   ],
   "phases": [
    "L5",
    "L6",
    "L7"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Command keys, TLS keys and disk-encryption keys stored in ordinary flash can be read out by software compromise — or physically, from returned, serviced or decommissioned hardware.",
   "example": "A decommissioned node's storage, returned to Earth for disposal, yields the still-valid fleet command key it was never wiped of.",
   "detection": "Key-use auditing: commands signed from unexpected contexts; hardware inventory reconciliation at disposal.",
   "mitigation": "Keys in hardware security elements with non-exportable command keys, per-node keys (no fleet-wide master), and verified key destruction at servicing and disposal.",
   "countermeasures": [
    "HEL-M09",
    "HEL-M14"
   ]
  },
  {
   "id": "HEL-T041",
   "legacyId": "SDC-041",
   "tactic": "HEL-TA08",
   "name": "Ground Operator Credential Harvesting",
   "severity": "High",
   "components": [
    "GND"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Phishing, token theft and password reuse against the small, identifiable population of people who can command the facility. Their credentials are the facility's credentials.",
   "example": "A password-spray against the ops portal succeeds on a contractor account with a reused password; MFA was 'temporarily' exempted.",
   "detection": "Impossible-travel and credential-stuffing detection on ops identity systems; contractor account reviews.",
   "mitigation": "Phishing-resistant hardware MFA with no exemptions, individual (never shared) operator identities, and rapid revocation rehearsed like a flight procedure.",
   "countermeasures": [
    "HEL-M06",
    "HEL-M15"
   ]
  },
  {
   "id": "HEL-T042",
   "legacyId": "SDC-042",
   "tactic": "HEL-TA08",
   "name": "Laser / RF Session Hijacking",
   "severity": "High",
   "components": [
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Deep"
   ],
   "description": "Sessions over optical and RF links are long, scheduled and predictable. Hijacking or replaying an established session inherits its trust without defeating its setup.",
   "example": "A replayed command sequence from a recorded Lunar link session is accepted because anti-replay counters reset after a relay handover.",
   "detection": "Anti-replay counter discontinuities and duplicate-sequence detection on board.",
   "mitigation": "SDLS anti-replay with counters that survive handovers and reboots, session binding to time and geometry, and re-authentication after any relay change.",
   "countermeasures": [
    "HEL-M01",
    "HEL-M09"
   ]
  },
  {
   "id": "HEL-T043",
   "legacyId": "SDC-043",
   "tactic": "HEL-TA08",
   "name": "Flight Software Memory Dump",
   "severity": "High",
   "components": [
    "TTC",
    "CMP"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Memory-dump and debug telecommands exist for engineering. In attacker hands they exfiltrate keys in use, decrypted data and credentials that storage encryption was meant to protect.",
   "example": "A diagnostic dump command, left enabled in operations, returns a memory region containing the session keys for the command link itself.",
   "detection": "Any use of dump/debug functions in operations is a pageable alert; dumps are security events, not engineering routine.",
   "mitigation": "Disable or separately authorise debug and dump functions in the operations phase; encrypt dumps to a ground key the spacecraft cannot use.",
   "countermeasures": [
    "HEL-M09"
   ]
  },
  {
   "id": "HEL-T044",
   "legacyId": "SDC-044",
   "tactic": "HEL-TA08",
   "name": "Crew & Delayed-Ops Social Engineering",
   "severity": "Medium",
   "components": [
    "HAB",
    "GND"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "Lunar",
    "Mars"
   ],
   "description": "Isolated crews and delayed communications defeat normal verification: a forged 'urgent' instruction cannot be checked in real time, and helping is the crew's job.",
   "example": "A message in a Mars crew's delayed mail queue, apparently from mission control, asks them to bridge the habitat and facility networks 'for a diagnostic' (see HEL-T016).",
   "detection": "Out-of-band verification codes for unusual requests, exercised in training; crew reporting of odd instructions praised, not punished.",
   "mitigation": "Pre-agreed verification procedures that work at 20-minute delay, a short list of never-do-by-message actions, and regular social-engineering drills for crew and ground alike.",
   "countermeasures": [
    "HEL-M15"
   ]
  },
  {
   "id": "HEL-T045",
   "legacyId": "SDC-045",
   "tactic": "HEL-TA09",
   "name": "Bus & Network Enumeration",
   "severity": "Medium",
   "components": [
    "TTC",
    "NET",
    "CMP"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Map SpaceWire, CAN, MIL-STD-1553 and Ethernet segments: which nodes exist, who commands whom, where the gateway rules are soft. Discovery on a spacecraft bus is quiet — buses rarely log.",
   "example": "From the payload segment, the attacker enumerates every bus node and learns the power controller accepts commands the gateway was supposed to filter.",
   "detection": "Bus-level monitoring is rare — compensate with gateway query logging and periodic authorised scans compared against a known topology.",
   "mitigation": "Documented, minimal bus topology; gateways that log cross-segment queries; discovery traffic from the payload treated as an incident precursor.",
   "countermeasures": [
    "HEL-M02"
   ]
  },
  {
   "id": "HEL-T046",
   "legacyId": "SDC-046",
   "tactic": "HEL-TA09",
   "name": "Thermal & Power Load Mapping",
   "severity": "Medium",
   "components": [
    "THM",
    "PWR"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Learn the energy and heat budget: when batteries are deepest, which loads shed first, how much margin exists on the hottest day. This is the targeting data for Impact.",
   "example": "Months of housekeeping analysis reveal the facility survives eclipse with 8% margin — a small forced load, correctly timed, browns it out (HEL-T075).",
   "detection": "Treat detailed power/thermal telemetry as sensitive: restrict its distribution and downlink encryption (see HEL-T004).",
   "mitigation": "Classify load-margin data, keep real headroom secret and real headroom real — margin you do not have cannot be protected by secrecy.",
   "countermeasures": [
    "HEL-M08",
    "HEL-M12"
   ]
  },
  {
   "id": "HEL-T047",
   "legacyId": "SDC-047",
   "tactic": "HEL-TA09",
   "name": "Orbital & Site Topology Discovery",
   "severity": "Medium",
   "components": [
    "PHY",
    "NET"
   ],
   "phases": [
    "L4",
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Constellation geometry, relay paths, cable runs, buried lines and neighbouring assets: the physical map that lateral movement and physical attack are planned from.",
   "example": "Survey imagery of the Lunar site, combined with construction-robot logs, gives the attacker the buried coolant and power routes to target (HEL-T021).",
   "detection": "Limit distribution of as-built drawings and construction logs; monitor for collection patterns across document systems.",
   "mitigation": "As-built physical topology is classified material: access-logged, need-to-know, and redacted in supplier and tenant documentation.",
   "countermeasures": [
    "HEL-M12"
   ]
  },
  {
   "id": "HEL-T048",
   "legacyId": "SDC-048",
   "tactic": "HEL-TA09",
   "name": "Workload & Data-Residency Discovery",
   "severity": "High",
   "components": [
    "CMP"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Which tenants, which datasets, which nodes hold the valuable data — and which jurisdictions and export rules apply. In space, residency is literal: data sits on a specific node over a specific ocean.",
   "example": "Tenant metadata leaks the node assignment schedule; the attacker times collection (HEL-T052) for when the target dataset is resident on the compromised node.",
   "detection": "Tenant metadata access auditing; bulk metadata queries alerted like bulk data queries.",
   "mitigation": "Encrypt tenant data with tenant-held keys, minimise residency metadata exposure, and shuffle or replicate so one node never holds a whole dataset.",
   "countermeasures": [
    "HEL-M11"
   ]
  },
  {
   "id": "HEL-T049",
   "legacyId": "SDC-049",
   "tactic": "HEL-TA09",
   "name": "Safety System & Interlock Discovery",
   "severity": "High",
   "components": [
    "TTC",
    "ROB",
    "HAB"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Before Impact comes reconnaissance of the defences: which interlocks exist, which are software, which were disabled for testing and never re-enabled.",
   "example": "Configuration review by the attacker finds the battery deep-discharge protection set to 'advisory' since commissioning — the Impact technique writes itself.",
   "detection": "Configuration drift detection on every safety parameter, with drift treated as a security finding.",
   "mitigation": "Safety configuration under change control with periodic independent audit; 'advisory' modes expire automatically back to 'enforced'.",
   "countermeasures": [
    "HEL-M03"
   ]
  },
  {
   "id": "HEL-T050",
   "legacyId": "SDC-050",
   "tactic": "HEL-TA10",
   "name": "Cross-Segment Pivot: Ground to Space",
   "severity": "Critical",
   "components": [
    "GND",
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "The defining lateral movement of this domain: enterprise IT → mission ops → ground station → uplink → facility. Each hop crosses a trust boundary that often exists only on a diagram.",
   "example": "From a phished ops laptop, the attacker reaches the scheduling system, then the command system, then the spacecraft — four networks, one password reused twice.",
   "detection": "Cross-segment session correlation; commands whose provenance chain includes unusual enterprise activity are flagged before execution.",
   "mitigation": "Real boundaries, not diagram boundaries: separate credentials, separate networks, jump hosts, and on-board checks that do not care how trusted the ground claims to be.",
   "countermeasures": [
    "HEL-M06"
   ]
  },
  {
   "id": "HEL-T051",
   "legacyId": "SDC-051",
   "tactic": "HEL-TA10",
   "name": "Constellation / Mesh Cross-Contamination",
   "severity": "High",
   "components": [
    "NET",
    "CMP"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Deep"
   ],
   "description": "Inter-satellite links and shared management planes let one compromised node task, update or infect its neighbours — the fleet falls as a fleet.",
   "example": "A compromised relay node pushes a 'routine' configuration to twelve neighbours over the mesh before the ground notices the first one.",
   "detection": "Fleet-wide change velocity monitoring; any node-originated change to another node is anomalous by design.",
   "mitigation": "Nodes never command nodes: all inter-node traffic is data, all configuration flows from the ground with per-node verification, mesh segmentation per node.",
   "countermeasures": [
    "HEL-M02"
   ]
  },
  {
   "id": "HEL-T052",
   "legacyId": "SDC-052",
   "tactic": "HEL-TA10",
   "name": "Habitat ↔ Data Centre Pivot",
   "severity": "High",
   "components": [
    "HAB",
    "NET"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "Lunar",
    "Mars"
   ],
   "description": "Movement between the crewed habitat and the co-located data centre, in either direction: crew systems are softer, facility systems are more valuable, and they share life-critical infrastructure.",
   "example": "From the facility management plane, the attacker reaches ECLSS monitoring — not to attack it, but because its compromise guarantees a response that evacuates the facility's crew attendants.",
   "detection": "Cross-zone flow baselining with alerting on first-ever habitat↔facility paths.",
   "mitigation": "Segmented zones with a monitored, minimal interface; ECLSS control never reachable from facility networks, monitoring read-only and one-way.",
   "countermeasures": [
    "HEL-M02"
   ]
  },
  {
   "id": "HEL-T053",
   "legacyId": "SDC-053",
   "tactic": "HEL-TA10",
   "name": "Rover / Robot as Movement Vector",
   "severity": "Medium",
   "components": [
    "ROB",
    "PHY"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "Lunar",
    "Mars"
   ],
   "description": "Robots physically travel between zones, docks and airlocks, carrying network connections with them — a ferry across every air gap, on wheels.",
   "example": "A rover that services both the habitat exterior and the data-centre yard docks at each; its compromised stack bridges the two networks it was never meant to connect.",
   "detection": "Robot network-session auditing per dock; robots' cross-zone movements reconciled with their task plans.",
   "mitigation": "Robots join one zone network at a time, are scanned/attested at docking, and never route traffic — a robot is an endpoint, never a bridge.",
   "countermeasures": [
    "HEL-M02",
    "HEL-M13"
   ]
  },
  {
   "id": "HEL-T054",
   "legacyId": "SDC-054",
   "tactic": "HEL-TA10",
   "name": "DTN Bundle Hopping",
   "severity": "Medium",
   "components": [
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "Mars",
    "Deep",
    "Lunar",
    "GEO"
   ],
   "description": "Delay-tolerant networking forwards bundles hop by hop through relays that store them for hours or days. A malicious or misrouted bundle travels infrastructure the attacker could never reach directly.",
   "example": "A bundle addressed through two relay orbiters delivers the persistence payload (HEL-T024) to a Mars facility the attacker has no direct link to.",
   "detection": "Bundle provenance auditing at each custody transfer; unexpected source/destination pairs in bundle headers alerted.",
   "mitigation": "Authenticated bundles (BPsec) with custody verification, relay allow-lists for administrative bundle types, and queue inspection as a security control.",
   "countermeasures": [
    "HEL-M01"
   ]
  },
  {
   "id": "HEL-T055",
   "legacyId": "SDC-055",
   "tactic": "HEL-TA10",
   "name": "Shared Power / Thermal Bus Abuse",
   "severity": "High",
   "components": [
    "PWR",
    "THM"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "Lunar",
    "Mars"
   ],
   "description": "Shared infrastructure is a movement channel: a tenant or subsystem that can draw power or dump heat can affect every other tenant on the bus — lateral movement expressed in watts.",
   "example": "A compromised payload cycles its heaters to induce voltage dips that reset a neighbouring tenant's storage controller at chosen moments.",
   "detection": "Per-load power telemetry with anomaly detection on draw patterns, not just totals.",
   "mitigation": "Per-load current limiting enforced in hardware, tenant power budgets that cannot be exceeded by software request, and thermal coupling analysed as an attack surface.",
   "countermeasures": [
    "HEL-M02"
   ]
  },
  {
   "id": "HEL-T056",
   "legacyId": "SDC-056",
   "tactic": "HEL-TA11",
   "name": "Telemetry & Housekeeping Harvesting",
   "severity": "Medium",
   "components": [
    "TTC",
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Systematic collection of housekeeping, logs and engineering data — the facility's memory of itself — for targeting, credential hints and operational intelligence.",
   "example": "Harvested engineering logs contain the operator notes, file paths and temporary credentials that unlock the next three techniques in the chain.",
   "detection": "Bulk telemetry/log access auditing; engineering data classified and access-scoped like production data.",
   "mitigation": "Treat engineering data as sensitive: scoped access, retention limits, and scrubbing of secrets from logs at the source.",
   "countermeasures": [
    "HEL-M12"
   ]
  },
  {
   "id": "HEL-T057",
   "legacyId": "SDC-057",
   "tactic": "HEL-TA11",
   "name": "Customer Workload & Data-at-Rest Collection",
   "severity": "High",
   "components": [
    "CMP"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "The point of the facility is other people's data. Snapshotting, memory-scraping or storage-level access collects tenant workloads wholesale, below tenant encryption if keys are co-resident.",
   "example": "Storage-level access on one node yields tenant volumes whose encryption keys were cached on the same node for performance.",
   "detection": "Storage access pattern analytics; key-access auditing separated from data-access auditing.",
   "mitigation": "Tenant keys held by tenants or in HSMs the host cannot use alone; no key caching on shared nodes; confidential-computing options for high-value tenants.",
   "countermeasures": [
    "HEL-M09",
    "HEL-M11"
   ]
  },
  {
   "id": "HEL-T058",
   "legacyId": "SDC-058",
   "tactic": "HEL-TA11",
   "name": "Thermal / RF Side-Channel Collection",
   "severity": "Medium",
   "components": [
    "THM",
    "NET",
    "CMP"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Deep"
   ],
   "description": "Heat, RF emissions and power draw leak computation: workload patterns, cryptographic timing and tenant activity readable without touching the data itself.",
   "example": "A co-resident hosted payload infers a neighbour tenant's inference schedule from shared radiator temperature swings (see HEL-T003).",
   "detection": "Hard to detect directly — rely on controlling co-residency and monitoring for sensor packages in hosted payloads.",
   "mitigation": "Side-channel-aware co-residency policy, emission controls on hosted payloads, and noise/masking for the most sensitive workloads.",
   "countermeasures": [
    "HEL-M10",
    "HEL-M11"
   ]
  },
  {
   "id": "HEL-T059",
   "legacyId": "SDC-059",
   "tactic": "HEL-TA11",
   "name": "Ops Session Recording & Input Capture",
   "severity": "High",
   "components": [
    "GND",
    "HAB"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Recording operator sessions, keystrokes or screens on ground or crew systems collects commands, procedures and credentials as they are used — including the emergency procedures.",
   "example": "A keylogger on an ops workstation captures the safe-mode override procedure and its authorisation codes during a real anomaly.",
   "detection": "Endpoint detection on ops systems with session-recording tamper alerts.",
   "mitigation": "Record sessions defensively (to a system operators cannot edit), hardware MFA so captured passwords alone are insufficient, rotate procedure codes after any suspected capture.",
   "countermeasures": [
    "HEL-M06"
   ]
  },
  {
   "id": "HEL-T060",
   "legacyId": "SDC-060",
   "tactic": "HEL-TA11",
   "name": "Environmental, Science & Site Data Theft",
   "severity": "Medium",
   "components": [
    "ROB",
    "PHY"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Survey, prospecting and environmental data — where the water ice is, what the regolith holds — can be the most commercially valuable data a surface facility holds.",
   "example": "Prospecting results from a Lunar facility are quietly copied for months before publication, giving a competitor the claim map first.",
   "detection": "Access auditing on science data stores with bulk-export alerts, same as tenant data.",
   "mitigation": "Classify mission science data by commercial sensitivity, not just scientific priority; export controls and watermarking for high-value datasets.",
   "countermeasures": [
    "HEL-M12"
   ]
  },
  {
   "id": "HEL-T061",
   "legacyId": "SDC-061",
   "tactic": "HEL-TA12",
   "name": "Covert RF / Laser C2 Channel",
   "severity": "High",
   "components": [
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "A hidden channel in the facility's own radios or optical terminal — spread-spectrum, low-rate, or piggybacked on beacons — gives the attacker control that survives network monitoring aimed at IP traffic.",
   "example": "The implant beacons once per orbit inside the housekeeping carrier; the ground's IP monitoring never sees a packet.",
   "detection": "Spectrum monitoring of your own emissions: the facility should never transmit anything the plan does not explain.",
   "mitigation": "Emissions discipline: continuous comparison of actual RF/optical output against the authorised transmission plan, on board and on the ground.",
   "countermeasures": [
    "HEL-M10"
   ]
  },
  {
   "id": "HEL-T062",
   "legacyId": "SDC-062",
   "tactic": "HEL-TA12",
   "name": "DTN Store-and-Forward C2",
   "severity": "High",
   "components": [
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "Mars",
    "Deep",
    "Lunar",
    "GEO"
   ],
   "description": "C2 designed for the delay: commands pre-positioned in bundles, executed on arrival or on trigger, replies returning days later. Slow — but at Mars distance, everyone's C2 is slow.",
   "example": "Bundles queued at a relay deliver a week's attacker tasking to a Mars facility in one contact; results return in 'science data' bundles (HEL-T067).",
   "detection": "Bundle header and custody auditing (HEL-T054); administrative bundle types authenticated and inventoried.",
   "mitigation": "BPsec authentication on all bundles, no unauthenticated administrative traffic, and relay queue transparency to the destination operator.",
   "countermeasures": [
    "HEL-M01"
   ]
  },
  {
   "id": "HEL-T063",
   "legacyId": "SDC-063",
   "tactic": "HEL-TA12",
   "name": "C2 over Legitimate Ground / Cloud Services",
   "severity": "Medium",
   "components": [
    "GND",
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Hide control traffic inside the cloud consoles, file services and messaging tools the ground segment already uses — the traffic is real, the accounts are the anomaly.",
   "example": "The implant on a ground ops server polls a shared cloud document for tasking; every connection is to an approved service.",
   "detection": "Account and API anomaly detection on approved services; egress baselining per ops host.",
   "mitigation": "Egress allow-listing per host role, and monitoring of service usage patterns — not just destinations — for ops infrastructure.",
   "countermeasures": [
    "HEL-M06"
   ]
  },
  {
   "id": "HEL-T064",
   "legacyId": "SDC-064",
   "tactic": "HEL-TA12",
   "name": "Optical, Blink & Thermal Modulation C2",
   "severity": "Medium",
   "components": [
    "NET",
    "THM",
    "PHY"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "Lunar",
    "Mars"
   ],
   "description": "Exotic but physical: modulate a beacon, a status light, a heater or a radiator to signal a confederate receiver — or receive tasking the same way. Bandwidth is tiny; so is the detection.",
   "example": "A compromised Lunar node's heater cycles encode data read by a small receiver on a nearby ridge — no radio emission at all.",
   "detection": "Physical emissions surveys including thermal and optical; unexplained periodic patterns in heater/beacon behaviour.",
   "mitigation": "Include non-RF emissions in the transmission plan (HEL-T061) and in periodic surveys; treat unexplained modulation as an incident.",
   "countermeasures": [
    "HEL-M10"
   ]
  },
  {
   "id": "HEL-T065",
   "legacyId": "SDC-065",
   "tactic": "HEL-TA12",
   "name": "Relay via Compromised Neighbour Spacecraft",
   "severity": "High",
   "components": [
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Deep"
   ],
   "description": "Use another spacecraft — a relay, a neighbour in the constellation, a friendly nation's asset with weaker defences — as the C2 hop, laundering provenance and geometry.",
   "example": "Tasking for the target arrives from a trusted relay satellite whose own compromise is discovered months later, in a different investigation.",
   "detection": "Inter-spacecraft traffic provenance: authenticate the originator, not just the last hop.",
   "mitigation": "End-to-end authentication that survives relays, and fleet-level threat intel sharing so one operator's incident becomes everyone's detection.",
   "countermeasures": [
    "HEL-M01"
   ]
  },
  {
   "id": "HEL-T066",
   "legacyId": "SDC-066",
   "tactic": "HEL-TA12",
   "name": "Dead-Drop in Public Telemetry or Beacons",
   "severity": "Medium",
   "components": [
    "NET",
    "TTC"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Publish the C2 in plain sight: values in a public beacon, a status page or an open telemetry feed encode tasking that any implant anywhere can read — no connection to the attacker at all.",
   "example": "An implant reads its weekly tasking from low-order bits in a public mission status feed the operator themselves maintains.",
   "detection": "Audit public feeds for steganographic capacity; minimise gratuitous precision in published values.",
   "mitigation": "Round or bucket published telemetry values to remove covert capacity, and review public data products as an attack surface.",
   "countermeasures": [
    "HEL-M10",
    "HEL-M12"
   ]
  },
  {
   "id": "HEL-T067",
   "legacyId": "SDC-067",
   "tactic": "HEL-TA13",
   "name": "Exfiltration over the Laser / RF Downlink",
   "severity": "High",
   "components": [
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "The obvious channel, abused: stolen data scheduled into legitimate downlink passes, mixed into science or telemetry streams, at rates the link budget barely notices.",
   "example": "Tenant data leaves inside padded 'engineering dump' files across six weeks of routine Lunar downlinks.",
   "detection": "Downlink content auditing: every file downlinked has an owner, a type and a reason; padding and entropy anomalies flagged.",
   "mitigation": "Downlink manifests with content verification, egress DLP adapted to file-based space links, and encryption that keeps the facility from reading tenant data it carries (HEL-T057).",
   "countermeasures": [
    "HEL-M10"
   ]
  },
  {
   "id": "HEL-T068",
   "legacyId": "SDC-068",
   "tactic": "HEL-TA13",
   "name": "Exfiltration via DTN Bundles & Relay Queues",
   "severity": "High",
   "components": [
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "Mars",
    "Deep",
    "Lunar",
    "GEO"
   ],
   "description": "Bundles wait in relay queues for days, inspected by no one. Data hidden in legitimate bundle traffic crosses infrastructure — and operators — that would never approve the transfer directly.",
   "example": "Mars facility data transits a commercial relay's queue inside mislabelled bundles; the relay operator's logs show only routine custody transfers.",
   "detection": "Bundle payload classification and size accounting per source; custody records reconciled end to end.",
   "mitigation": "BPsec integrity plus payload-type enforcement at relays, and end-to-end accounting so every byte that arrives was sent by someone accountable.",
   "countermeasures": [
    "HEL-M10"
   ]
  },
  {
   "id": "HEL-T069",
   "legacyId": "SDC-069",
   "tactic": "HEL-TA13",
   "name": "Physical Exfiltration via Return Cargo",
   "severity": "Medium",
   "components": [
    "PHY"
   ],
   "phases": [
    "L6",
    "L7"
   ],
   "environments": [
    "LEO",
    "Lunar",
    "Mars"
   ],
   "description": "Sample-return capsules, returning crew vehicles and serviced hardware physically carry storage home. Data that could never cross the link rides down in a drive — sometimes legitimately manifested, sometimes not.",
   "example": "A serviced storage sled returns to Earth 'for failure analysis' carrying a full copy of the tenant index it was never supposed to retain.",
   "detection": "Chain-of-custody and content attestation for all returning storage; returned media treated as untrusted and as sensitive.",
   "mitigation": "Encrypt storage with keys that never fly, wipe-before-return procedures with verification, and returned hardware quarantined until attested clean.",
   "countermeasures": [
    "HEL-M09",
    "HEL-M14"
   ]
  },
  {
   "id": "HEL-T070",
   "legacyId": "SDC-070",
   "tactic": "HEL-TA13",
   "name": "Steganography in Telemetry, Imagery & Science Data",
   "severity": "Medium",
   "components": [
    "NET",
    "CMP"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Hide data in the noise: low-order bits of images, spectra and telemetry carry a slow, deniable exfiltration channel inside data that is published anyway.",
   "example": "A Mars facility's published panorama images carry an extra 40 KB per image in low-order bits — the tenant database, one panorama at a time.",
   "detection": "Statistical steganalysis on published products; compare published data against the raw on-board originals.",
   "mitigation": "Publish processed derivatives (recompressed, rounded) rather than raw sensor data where the science allows; review publication pipelines as egress.",
   "countermeasures": [
    "HEL-M10"
   ]
  },
  {
   "id": "HEL-T071",
   "legacyId": "SDC-071",
   "tactic": "HEL-TA13",
   "name": "Exfiltration via Habitat / Crew Channel",
   "severity": "Medium",
   "components": [
    "HAB",
    "GND"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "Lunar",
    "Mars"
   ],
   "description": "Crew mail, personal files and habitat systems are high-bandwidth, lightly inspected channels off the facility. Data walked across the air gap by a person — witting or not — is still exfiltration.",
   "example": "Copied facility data leaves in a crew member's personal photo archive, synced home automatically on return.",
   "detection": "Crew-channel DLP proportionate to a crewed mission: clear rules, technical enforcement on facility data, amnesty-based reporting.",
   "mitigation": "Clear data-handling rules for crew, technical separation so facility data cannot reach personal stores, and pre-return media review that is routine, not accusatory.",
   "countermeasures": [
    "HEL-M10",
    "HEL-M15"
   ]
  },
  {
   "id": "HEL-T072",
   "legacyId": "SDC-072",
   "tactic": "HEL-TA14",
   "name": "Thermal Runaway / Cooling Sabotage",
   "severity": "Critical",
   "components": [
    "THM"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "The signature space-data-centre kill: stop heat rejection — close louvers, stall pumps, mispoint radiators — and compute cooks itself in hours. No explosives, just physics and a setpoint.",
   "example": "With flow telemetry spoofed (HEL-T034), a coolant pump is stopped at local noon on the Lunar surface; the facility thermal-trips before the ground's next contact.",
   "detection": "Independent thermal sensing with on-board automatic load-shed and safe-mode on disagreement (HEL-T034); pump/louver state cross-checked against physics.",
   "mitigation": "Non-networked thermal safety limits, diverse cooling paths, and automatic load shedding that a software compromise cannot inhibit.",
   "countermeasures": [
    "HEL-M03",
    "HEL-M08"
   ]
  },
  {
   "id": "HEL-T073",
   "legacyId": "SDC-073",
   "tactic": "HEL-TA14",
   "name": "Power Starvation / Battery Destruction",
   "severity": "Critical",
   "components": [
    "PWR"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Force deep discharge, overcharge, or eclipse mistiming: batteries destroyed, or a facility that dies every night and never quite recovers. On the surface, add dust and winter.",
   "example": "Extra loads are scheduled through eclipse while charge limits are quietly altered (HEL-T026); the pack is unrecoverable within a month.",
   "detection": "Battery health trending with independent coulomb counting; load schedules audited against the energy budget before execution.",
   "mitigation": "Hardware depth-of-discharge and charge limits, energy-budget enforcement on load scheduling, and power safety independent of the facility management network.",
   "countermeasures": [
    "HEL-M03",
    "HEL-M08"
   ]
  },
  {
   "id": "HEL-T074",
   "legacyId": "SDC-074",
   "tactic": "HEL-TA14",
   "name": "Compute & Storage Destruction",
   "severity": "High",
   "components": [
    "CMP"
   ],
   "phases": [
    "L5",
    "L7"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Wipe, corrupt or encrypt the facility: storage destruction, firmware bricking, or ransomware adapted to a target that cannot restore from an off-site backup that does not exist.",
   "example": "Encryption malware detonates during a Lunar night; the 'backups' are snapshots on the same array, taken after infection (HEL-T028).",
   "detection": "Storage integrity monitoring, snapshot anomaly detection, restore drills that include the malicious case.",
   "mitigation": "Immutable off-node backups (another node, another body if needed), tested restoration, and bricking-resistant firmware recovery (HEL-T023).",
   "countermeasures": [
    "HEL-M04",
    "HEL-M14"
   ]
  },
  {
   "id": "HEL-T075",
   "legacyId": "SDC-075",
   "tactic": "HEL-TA14",
   "name": "Orbital Perturbation / Deorbit & Collision Risk",
   "severity": "Critical",
   "components": [
    "TTC",
    "PHY"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Deep"
   ],
   "description": "For orbital facilities, propulsion and attitude are Impact: unauthorised burns change the orbit — wasting station-keeping fuel, breaking the constellation, or creating a collision and debris hazard for everyone.",
   "example": "A series of small, plausibly-denied 'correction' burns walks a LEO facility toward a conjunction that forces the whole constellation to manoeuvre.",
   "detection": "Independent orbit determination (ground tracking) compared against commanded manoeuvres; any delta-v must reconcile.",
   "mitigation": "Propulsion commands behind the highest authorisation tier, independent tracking-based verification, and fuel accounting that makes hidden burns visible.",
   "countermeasures": [
    "HEL-M03",
    "HEL-M08"
   ]
  },
  {
   "id": "HEL-T076",
   "legacyId": "SDC-076",
   "tactic": "HEL-TA14",
   "name": "Attitude & Pointing Disruption",
   "severity": "High",
   "components": [
    "TTC",
    "PWR",
    "NET"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Mispoint the facility and everything degrades at once: arrays off-sun (power), radiators off-space (thermal), laser terminal off-target (comms). A denial-of-service written in geometry.",
   "example": "ADCS offsets are biased by small, growing amounts; the facility spends a season power-negative and thermally marginal, logged as 'degradation'.",
   "detection": "Attitude truth from independent sensors (sun, star, ground ranging) compared against reported attitude.",
   "mitigation": "Independent attitude determination, pointing plausibility limits in the control loop, and slow-drift detection — not just trip detection.",
   "countermeasures": [
    "HEL-M03",
    "HEL-M08"
   ]
  },
  {
   "id": "HEL-T077",
   "legacyId": "SDC-077",
   "tactic": "HEL-TA14",
   "name": "Shielding, Airlock & Habitat Interface Sabotage",
   "severity": "Critical",
   "components": [
    "PHY",
    "HAB"
   ],
   "phases": [
    "L5",
    "L6"
   ],
   "environments": [
    "Lunar",
    "Mars",
    "LEO"
   ],
   "description": "Where the facility is crewed or crew-adjacent, attacking shielding doors, regolith cover, airlock controls or ECLSS interfaces endangers people, not just data — the highest-consequence class in this framework.",
   "example": "An airlock outer door is commanded during a dust storm with its interlock redefined by altered autonomy rules (HEL-T032); only a hardware interlock prevents the cycle.",
   "detection": "Safety-system state independently monitored and alarmed to crew and ground on separate paths.",
   "mitigation": "Crew-safety systems on hardware interlocks that no network command can override, physically separate from facility management, with manual operation always possible.",
   "countermeasures": [
    "HEL-M03"
   ]
  },
  {
   "id": "HEL-T078",
   "legacyId": "SDC-078",
   "tactic": "HEL-TA14",
   "name": "Ransom & Coercive Denial of the Facility",
   "severity": "High",
   "components": [
    "CMP",
    "GND"
   ],
   "phases": [
    "L5"
   ],
   "environments": [
    "LEO",
    "GEO",
    "Lunar",
    "Mars",
    "Deep"
   ],
   "description": "Hold the facility itself hostage: lock operators out of commanding, encrypt the ground systems, or threaten Impact — with a victim who cannot send anyone to the server room, because there is no server room anyone can reach.",
   "example": "Ransomware on the ground segment coincides with an on-board lockout of local autonomy overrides; the ransom note prices in the launch cost of replacement.",
   "detection": "Ground-segment resilience testing, out-of-band commanding path exercised regularly, lockout attempts alerted on board.",
   "mitigation": "An independent, minimal emergency commanding path (separate station, separate credentials, separate software) that is tested like a lifeboat — because it is one.",
   "countermeasures": [
    "HEL-M06",
    "HEL-M14"
   ]
  }
 ],
 "chains": [
  {
   "title": "Chain A — The patient takeover of an orbital data centre",
   "summary": "LEO · Supply chain → bus control in five moves, spread over two years. The attacker never 'breaks in' — they are installed, then they use the front door.",
   "steps": [
    {
     "technique": "HEL-T006",
     "label": "Shipped, not hacked",
     "detail": "Backdoored BMC firmware arrives inside the compute sleds from the supplier."
    },
    {
     "technique": "HEL-T004",
     "label": "Learn from the downlink",
     "detail": "Unencrypted housekeeping teaches the attacker versions, modes and fault history."
    },
    {
     "technique": "HEL-T023",
     "label": "Survive the cleanup",
     "detail": "Operators reimage the sleds twice; the firmware implant returns both times."
    },
    {
     "technique": "HEL-T029",
     "label": "Cross to the bus",
     "detail": "From the payload, an over-broad command dictionary reaches attitude control."
    },
    {
     "technique": "HEL-T076",
     "label": "Deny by geometry",
     "detail": "Small pointing biases make the facility power-negative and thermally marginal — a slow, deniable kill."
    }
   ],
   "outcome": "loss of the spacecraft, not just the data. Broken at step 1 by firmware attestation, or at step 4 by a hardware bus/payload gateway."
  },
  {
   "title": "Chain B — Lunar night: robotics, habitat and heat",
   "summary": "Lunar surface · A crewed facility attacked through its softest neighbours — the crew network and the robot fleet — during the 14-day night.",
   "steps": [
    {
     "technique": "HEL-T044",
     "label": "A message the crew cannot check",
     "detail": "A forged 'urgent diagnostic' request arrives in delayed crew mail."
    },
    {
     "technique": "HEL-T016",
     "label": "The temporary bridge",
     "detail": "Crew bridge habitat and facility networks 'for the diagnostic' — and it stays bridged."
    },
    {
     "technique": "HEL-T021",
     "label": "Hands that work all night",
     "detail": "Construction rovers are re-tasked as site grading against a buried coolant line."
    },
    {
     "technique": "HEL-T034",
     "label": "The gauges lie",
     "detail": "Flow telemetry keeps reporting nominal while the loop drains."
    },
    {
     "technique": "HEL-T072",
     "label": "Noon does the rest",
     "detail": "Cooling fails at peak sun; the facility thermal-trips with the ground hours from a contact."
    }
   ],
   "outcome": "facility loss and a crew-safety incident. Broken at step 3 by signed robot tasking with enforced keep-out zones, or at step 4 by independent thermal sensing with autonomous load-shed."
  },
  {
   "title": "Chain C — Mars: exfiltration at the speed of patience",
   "summary": "Martian surface · No real-time anything. The attacker thinks in sols, hides in DTN queues, and lets the relays carry the loot.",
   "steps": [
    {
     "technique": "HEL-T013",
     "label": "Own the ground, own Mars",
     "detail": "A mission-ops compromise on Earth is, at 20 minutes' delay, a compromise of Mars."
    },
    {
     "technique": "HEL-T050",
     "label": "Cross the segments",
     "detail": "Enterprise → ops → station → uplink → facility: four diagram boundaries, no real ones."
    },
    {
     "technique": "HEL-T057",
     "label": "Collect below the encryption",
     "detail": "Storage-level access takes tenant volumes whose keys were cached on the same node."
    },
    {
     "technique": "HEL-T062",
     "label": "Tasking by bundle",
     "detail": "Attacker commands arrive pre-positioned in DTN bundles, executed on arrival."
    },
    {
     "technique": "HEL-T068",
     "label": "Loot by relay",
     "detail": "Data leaves inside mislabelled bundles, transiting a commercial relay's uninspected queue."
    }
   ],
   "outcome": "months of silent tenant-data loss, discovered — if ever — on Earth. Broken at step 3 by tenant-held keys, or at step 5 by BPsec with end-to-end bundle accounting."
  },
  {
   "title": "Chain D — Lockout: ransoming a facility nobody can visit",
   "summary": "Any environment · A ground-segment intrusion converted into coercive leverage over an unreachable facility.",
   "steps": [
    {
     "technique": "HEL-T041",
     "label": "One reused password",
     "detail": "A contractor account exempted from MFA falls to a password spray against the ops portal."
    },
    {
     "technique": "HEL-T013",
     "label": "Own mission operations",
     "detail": "The operator workstation pool becomes the attacker’s command console."
    },
    {
     "technique": "HEL-T025",
     "label": "Leave a quiet key behind",
     "detail": "A “backup automation” API key guarantees re-entry after the first clean-up."
    },
    {
     "technique": "HEL-T028",
     "label": "Poison the way back",
     "detail": "Snapshots taken after the intrusion make every restore re-infect the facility."
    },
    {
     "technique": "HEL-T078",
     "label": "Name the price",
     "detail": "Ground systems are encrypted and on-board overrides locked; the note prices in a replacement launch."
    }
   ],
   "outcome": "Loss of command authority and a coerced payment decision. Broken at step 1 by phishing-resistant MFA with no exemptions, or at step 5 by a tested, independent lifeboat command path."
  }
 ]
};
