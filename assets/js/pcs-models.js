/* Conceptual scene definitions for the PCS framework models. Original PCS geometry, not to scale and not engineering CAD.
   Each part links to framework controls (refs) or a HELIOS component (comp). Coordinates are x, y (up), z. */
(function (scope) {
    "use strict";

    // c: linear-ish RGB, k: surface kind, m: metalness, r: roughness, v: 1 = vacuum ageing (no rust), 0 = atmospheric ageing.
    var MATERIALS = {
        teal: { c: [0.10, 0.34, 0.33], k: "paint", m: 0.05, r: 0.5, v: 0 },
        cream: { c: [0.68, 0.62, 0.47], k: "paint", m: 0.05, r: 0.55, v: 0 },
        yellow: { c: [0.86, 0.50, 0.05], k: "paint", m: 0.05, r: 0.48, v: 0 },
        red: { c: [0.52, 0.08, 0.05], k: "paint", m: 0.05, r: 0.5, v: 0 },
        green: { c: [0.16, 0.27, 0.19], k: "paint", m: 0.05, r: 0.58, v: 0 },
        grey: { c: [0.27, 0.30, 0.31], k: "paint", m: 0.1, r: 0.55, v: 0 },
        white: { c: [0.70, 0.71, 0.68], k: "paint", m: 0.03, r: 0.6, v: 0 },
        steel: { c: [0.42, 0.44, 0.45], k: "metal", m: 0.9, r: 0.42, v: 0 },
        dark: { c: [0.075, 0.085, 0.09], k: "metal", m: 0.6, r: 0.55, v: 0 },
        rubber: { c: [0.025, 0.027, 0.028], k: "inert", m: 0, r: 0.9, v: 0 },
        glass: { c: [0.02, 0.055, 0.06], k: "inert", m: 0.3, r: 0.12, v: 0 },
        lamp: { c: [0.20, 0.95, 0.52], k: "lamp", m: 0, r: 0.4, v: 0 },
        amber: { c: [1.0, 0.55, 0.10], k: "lamp", m: 0, r: 0.4, v: 0 },
        spaceWhite: { c: [0.74, 0.74, 0.71], k: "paint", m: 0.03, r: 0.62, v: 1 },
        spaceGrey: { c: [0.32, 0.34, 0.35], k: "paint", m: 0.15, r: 0.55, v: 1 },
        spaceOrange: { c: [0.70, 0.27, 0.06], k: "paint", m: 0.05, r: 0.55, v: 1 },
        spaceMetal: { c: [0.55, 0.55, 0.53], k: "metal", m: 0.95, r: 0.36, v: 1 },
        spaceDark: { c: [0.06, 0.065, 0.075], k: "metal", m: 0.5, r: 0.5, v: 1 },
        copper: { c: [0.70, 0.36, 0.19], k: "metal", m: 0.95, r: 0.35, v: 1 },
        foil: { c: [0.86, 0.55, 0.16], k: "foil", m: 0.95, r: 0.28, v: 1 },
        cells: { c: [0.025, 0.055, 0.17], k: "cells", m: 0.4, r: 0.22, v: 1 },
        lens: { c: [0.03, 0.03, 0.09], k: "inert", m: 0.4, r: 0.08, v: 1 },
        spaceRubber: { c: [0.10, 0.10, 0.105], k: "metal", m: 0.7, r: 0.6, v: 1 },
        regolith: { c: [0.24, 0.235, 0.225], k: "inert", m: 0, r: 0.95, v: 1 }
    };

    function box(m, p, s, o) { return Object.assign({ g: "box", m: m, p: p, s: s }, o); }
    function cyl(m, p, r, h, o) { return Object.assign({ g: "cyl", m: m, p: p, r1: r, r2: r, h: h }, o); }
    function tube(m, a, b, r) { return { g: "tube", m: m, a: a, b: b, r1: r }; }
    function ext(m, p, pts, d, o) { return Object.assign({ g: "ext", m: m, p: p, pts: pts, d: d }, o); }
    function lathe(m, p, prof, o) { return Object.assign({ g: "lathe", m: m, p: p, prof: prof }, o); }
    function flat(list) { return list.reduce(function (all, item) { return all.concat(item); }, []); }
    function times(n, fn) { return flat(Array.from({ length: n }, function (_, i) { return fn(i); })); }

    function dish(m, p, radius, depth, rot) {
        var prof = [];
        for (var i = 0; i <= 8; i++) prof.push([radius * i / 8, depth * i * i / 64]);
        return lathe(m, p, prof, { rot: rot });
    }
    function wheel(x, z, r, w, tyre, hub) {
        var turn = [90, 0, 0];
        return [
            lathe(tyre, [x, r, z], [[r * 0.6, -w / 2], [r * 0.93, -w / 2], [r, -w * 0.34], [r, w * 0.34], [r * 0.93, w / 2], [r * 0.6, w / 2]], { rot: turn }),
            cyl(hub, [x, r, z], r * 0.6, w * 0.72, { rot: turn }),
            cyl("dark", [x, r, z], r * 0.2, w * 1.02, { rot: turn })
        ].concat(times(5, function (i) {
            var a = i * Math.PI * 2 / 5, side = z < 0 ? -1 : 1;
            return cyl("dark", [x + Math.cos(a) * r * 0.4, r + Math.sin(a) * r * 0.4, z + side * w * 0.37], r * 0.06, 0.03, { rot: turn, seg: 8 });
        }));
    }
    function wing(side, y, len, width, frame, z) {
        return times(3, function (i) {
            var x = side * (0.95 + i * (len + 0.06) + len / 2);
            return [box(frame, [x, y, z], [len, 0.035, width]), box("cells", [x, y + 0.021, z], [len - 0.07, 0.012, width - 0.07], { ch: 0.002 })];
        }).concat([tube("spaceMetal", [side * 0.45, y, z], [side * 0.98, y, z], 0.035)]);
    }

    var helios = {
        title: "HELIOS // Lunar data-centre reference scene",
        note: "One of the five HELIOS environments, drawn as a lunar surface site. The Earth ground terminal is placed beside it for reference only.",
        view: { yaw: -38, pitch: 27, dist: 11.8, target: [0, 0.85, 0.1] },
        floor: { kind: "regolith", radius: 6.2 },
        overlay: {
            label: "Heat and link paths", prims: [
                tube("copper", [-0.7, 0.72, 0], [-2.7, 1.35, -1.35], 0.07),
                tube("copper", [-0.7, 0.72, 0.35], [-2.7, 1.35, -0.55], 0.07),
                tube("lamp", [1.35, 2.35, -1.7], [3.4, 1.15, 2.35], 0.045),
                tube("lamp", [2.35, 2.9, -0.55], [0.5, 1.15, 0], 0.045)
            ]
        },
        parts: [
            { id: "PWR", comp: "PWR", label: "Power", desc: "Tilted solar array, battery vault and distribution. Long lunar nights make stored energy a safety-relevant asset, not just a utility.", explode: [-0.5, 0.3, 1.5], prims: flat([
                times(3, function (i) {
                    var x = -2.55 + i * 1.12;
                    return [box("spaceMetal", [x, 1.0, 2.35], [1.04, 0.05, 1.3], { rot: [38, 0, 0] }), box("cells", [x, 1.028, 2.373], [0.97, 0.018, 1.23], { rot: [38, 0, 0], ch: 0.002 }),
                        tube("spaceMetal", [x, 0.02, 2.2], [x, 1.0, 2.33], 0.035), tube("spaceMetal", [x, 0.02, 1.85], [x, 1.22, 2.0], 0.025)];
                }),
                [box("spaceOrange", [0.85, 0.27, 2.2], [0.8, 0.5, 0.55]), box("spaceDark", [0.85, 0.55, 2.2], [0.6, 0.06, 0.4]), cyl("copper", [0.62, 0.62, 2.2], 0.05, 0.1, {}), cyl("copper", [1.08, 0.62, 2.2], 0.05, 0.1, {}),
                    tube("spaceDark", [0.7, 0.1, 1.9], [0.45, 0.1, 0.9], 0.04)]
            ]) },
            { id: "THM", comp: "THM", label: "Thermal", desc: "Radiator panels and coolant loop. With no air to carry heat away, loss of radiator pointing or flow becomes loss of compute.", explode: [-1.7, 0.4, -0.3], prims: flat([
                times(4, function (i) {
                    var z = -1.95 + i * 0.52;
                    return [box("spaceWhite", [-2.75, 1.25, z], [1.35, 1.5, 0.045]), tube("copper", [-3.35, 1.0, z + 0.035], [-2.15, 1.0, z + 0.035], 0.018), tube("copper", [-3.35, 1.5, z + 0.035], [-2.15, 1.5, z + 0.035], 0.018), tube("spaceMetal", [-2.75, 0.02, z], [-2.75, 0.52, z], 0.045)];
                }),
                [tube("copper", [-2.05, 0.6, -2.05], [-2.05, 0.6, -0.3], 0.055), tube("copper", [-2.05, 0.6, -0.3], [-1.4, 0.6, -0.1], 0.055), cyl("spaceGrey", [-1.75, 0.3, -0.95], 0.2, 0.55, {}), cyl("spaceMetal", [-1.75, 0.61, -0.95], 0.13, 0.09, {})]
            ]) },
            { id: "CMP", comp: "CMP", label: "Compute & storage", desc: "Racked compute, storage and management controllers inside the shielded vault. The payload stays separate from flight-critical control.", explode: [0, 1.75, 0.2], prims: flat([
                times(5, function (i) {
                    var x = -1.02 + i * 0.42;
                    return [box("spaceDark", [x, 0.72, 0.02], [0.36, 1.05, 0.8])].concat(times(6, function (j) {
                        return [box("spaceMetal", [x, 0.3 + j * 0.165, 0.435], [0.31, 0.125, 0.03], { ch: 0.006 }), box(j % 3 === i % 3 ? "amber" : "lamp", [x + 0.11, 0.3 + j * 0.165, 0.455], [0.025, 0.02, 0.01], { ch: 0.002 })];
                    }));
                }), [box("spaceGrey", [-0.18, 0.13, 0.02], [2.3, 0.1, 0.95])]
            ]) },
            { id: "PHY", comp: "PHY", label: "Structure & shielding", desc: "Pressure shell and regolith berm. Shielding buys radiation and micrometeoroid margin; it also makes hands-on repair harder.", explode: [0, 2.9, -0.7], prims: flat([
                [ext("spaceWhite", [-0.18, 0, -0.62], [[-1.45, 0.05], [1.45, 0.05], [1.45, 1.05], [1.1, 1.5], [-1.1, 1.5], [-1.45, 1.05]], 0.14),
                    box("spaceWhite", [-0.18, 1.46, -0.05], [2.35, 0.1, 1.25]), box("spaceOrange", [-0.18, 1.53, 0.5], [2.35, 0.06, 0.12]),
                    box("spaceGrey", [-1.55, 0.6, -0.05], [0.1, 1.1, 1.1]), box("spaceGrey", [1.19, 0.6, -0.05], [0.1, 1.1, 1.1])],
                times(4, function (i) { return tube("spaceMetal", [-1.3 + i * 0.75, 1.55, -0.6], [-1.3 + i * 0.75, 1.55, 0.55], 0.03); }),
                [ext("regolith", [-0.18, 0, -1.15], [[-1.7, 0], [1.7, 0], [1.25, 0.72], [0.4, 0.98], [-0.6, 0.9], [-1.3, 0.62]], 0.85)]
            ]) },
            { id: "NET", comp: "NET", label: "Comms & networking", desc: "Optical and RF relay terminals. Links are intermittent, delayed and observable, so authentication cannot depend on a live round trip.", explode: [0.9, 1.1, -0.9], prims: [
                tube("spaceMetal", [1.35, 0.02, -1.7], [1.35, 1.95, -1.7], 0.06), tube("spaceMetal", [1.0, 0.02, -2.0], [1.35, 1.2, -1.7], 0.03), tube("spaceMetal", [1.7, 0.02, -2.0], [1.35, 1.2, -1.7], 0.03),
                dish("spaceWhite", [1.35, 2.05, -1.7], 0.72, 0.24, [38, 0, -28]), tube("spaceMetal", [1.35, 2.08, -1.7], [1.62, 2.52, -1.36], 0.022), cyl("spaceDark", [1.62, 2.52, -1.36], 0.07, 0.12, { rot: [38, 0, -28] }),
                box("spaceGrey", [1.35, 1.55, -1.52], [0.24, 0.3, 0.2]), cyl("lens", [1.35, 1.55, -1.39], 0.075, 0.07, { rot: [90, 0, 0] })
            ] },
            { id: "TTC", comp: "TTC", label: "TT&C & flight software", desc: "Command and telemetry mast with its own control unit. Commanding must survive a fully compromised compute payload.", explode: [1.3, 0.8, -0.2], prims: flat([
                [box("spaceOrange", [2.35, 0.3, -0.55], [0.5, 0.55, 0.45]), box("spaceDark", [2.35, 0.34, -0.31], [0.34, 0.25, 0.03]), box("lamp", [2.45, 0.4, -0.29], [0.05, 0.03, 0.01], { ch: 0.002 }), tube("spaceMetal", [2.35, 0.55, -0.55], [2.35, 2.75, -0.55], 0.04)],
                times(3, function (i) { return tube("spaceMetal", [2.12, 1.55 + i * 0.4, -0.55], [2.58, 1.55 + i * 0.4, -0.55], 0.018); }),
                [cyl("spaceWhite", [2.35, 2.88, -0.55], 0.09, 0.3, { r2: 0.05 })]
            ]) },
            { id: "TIME", comp: "TIME", label: "Time & navigation", desc: "Local clock, ranging beacon and navigation reference. Logs, key lifetimes and contact plans all depend on trustworthy time.", explode: [0.7, 1.6, 0.6], prims: [
                cyl("spaceGrey", [2.2, 0.2, 0.55], 0.26, 0.36, {}), cyl("foil", [2.2, 0.47, 0.55], 0.2, 0.2, {}), tube("spaceMetal", [2.2, 0.55, 0.55], [2.2, 1.2, 0.55], 0.03),
                lathe("spaceWhite", [2.2, 1.18, 0.55], [[0.17, 0], [0.165, 0.06], [0.12, 0.12], [0.06, 0.15], [0, 0.16]], {}), cyl("spaceMetal", [2.2, 1.17, 0.55], 0.19, 0.035, {})
            ] },
            { id: "HAB", comp: "HAB", label: "Habitat & life support", desc: "Crewed module, airlock and life-support connections. Any shared service with the data centre needs a safety-led boundary.", explode: [1.5, 0.5, -1.6], prims: [
                cyl("spaceWhite", [3.1, 0.68, -1.75], 0.62, 1.5, { rot: [90, 0, 0] }), lathe("spaceWhite", [3.1, 0.68, -1.0], [[0.62, 0], [0.55, 0.16], [0.36, 0.27], [0, 0.3]], { rot: [90, 0, 0] }),
                cyl("spaceOrange", [3.1, 0.68, -1.2], 0.64, 0.09, { rot: [90, 0, 0] }), cyl("spaceMetal", [3.1, 0.62, -0.72], 0.3, 0.12, { rot: [90, 0, 0] }), cyl("lens", [3.1, 0.7, -0.65], 0.1, 0.05, { rot: [90, 0, 0] }),
                box("spaceGrey", [3.1, 0.09, -1.75], [0.95, 0.16, 1.3])
            ] },
            { id: "ROB", comp: "ROB", label: "Robotics & autonomy", desc: "Servicing rover and manipulator. The only hands on site are machines, so their command authority deserves the same care as the facility's.", explode: [0.6, 0.35, 1.7], prims: flat([
                [box("spaceGrey", [2.35, 0.42, 1.65], [0.95, 0.2, 0.55]), box("foil", [2.2, 0.62, 1.65], [0.5, 0.2, 0.42]), tube("spaceMetal", [2.68, 0.5, 1.5], [2.68, 1.05, 1.5], 0.028), box("spaceWhite", [2.68, 1.1, 1.5], [0.2, 0.1, 0.13]), cyl("lens", [2.73, 1.1, 1.575], 0.03, 0.03, { rot: [90, 0, 0] }), cyl("lens", [2.63, 1.1, 1.575], 0.03, 0.03, { rot: [90, 0, 0] }),
                    tube("spaceOrange", [2.7, 0.55, 1.8], [2.98, 0.92, 1.92], 0.035), tube("spaceOrange", [2.98, 0.92, 1.92], [3.3, 0.55, 2.0], 0.03), box("spaceMetal", [3.32, 0.5, 2.0], [0.07, 0.12, 0.1])],
                times(6, function (i) { return wheel(2.0 + (i % 3) * 0.35, i < 3 ? 1.32 : 1.98, 0.17, 0.14, "spaceRubber", "spaceMetal"); })
            ]) },
            { id: "GND", comp: "GND", label: "Ground segment", desc: "Earth-side ground terminal and operations rack, placed here for reference. It ages in air, so it rusts; the lunar hardware does not.", explode: [1.7, 0.2, 1.0], prims: [
                box("grey", [3.65, 0.06, 2.35], [1.15, 0.1, 1.0]), cyl("grey", [3.45, 0.38, 2.35], 0.13, 0.6, { r2: 0.09 }), box("steel", [3.45, 0.72, 2.35], [0.2, 0.16, 0.24]),
                dish("white", [3.42, 0.86, 2.35], 0.52, 0.17, [0, 0, 32]), tube("steel", [3.42, 0.88, 2.35], [3.22, 1.2, 2.35], 0.016), box("dark", [3.21, 1.22, 2.35], [0.08, 0.08, 0.08]),
                box("green", [4.0, 0.42, 2.35], [0.32, 0.62, 0.45]), box("dark", [4.0, 0.47, 2.585], [0.24, 0.42, 0.02]), box("lamp", [4.05, 0.6, 2.6], [0.04, 0.02, 0.01], { ch: 0.002 })
            ] }
        ]
    };

    var vectraya = {
        title: "VECTRAYA // Automated utility vehicle",
        note: "A generic automated utility vehicle, not a specific manufacturer's design.",
        view: { yaw: -37, pitch: 20, dist: 8.6, target: [0.05, 1.0, 0] },
        floor: { kind: "concrete", radius: 4.7 },
        overlay: {
            label: "Sensor envelope", prims: [
                cyl("lamp", [0.55, 1.15, 0], 3.7, 0.02, { seg: 64 }),
                ext("amber", [2.35, 0.78, 0], [[0, -0.12], [2.0, -0.95], [2.0, 0.95], [0, 0.12]], 0.02, { rot: [90, 0, 0] }),
                ext("amber", [-2.35, 0.78, 0], [[0, -0.12], [-1.5, -0.8], [-1.5, 0.8], [0, 0.12]], 0.02, { rot: [90, 0, 0] })
            ]
        },
        parts: [
            { id: "roof-sensors", label: "Roof sensor bar", refs: ["VEC-001", "VEC-002"], desc: "Lidar and cameras on a shared mount. Shared mounts, power and clocks mean these sensors can fail together.", explode: [0, 1.25, 0], prims: flat([
                [box("dark", [0.62, 2.1, 0], [0.3, 0.08, 1.45]), cyl("steel", [0.62, 2.2, 0], 0.17, 0.12, {}), cyl("glass", [0.62, 2.34, 0], 0.15, 0.17, {}), cyl("cream", [0.62, 2.45, 0], 0.165, 0.06, { r2: 0.13 })],
                times(4, function (i) { var z = -0.6 + i * 0.4; return [box("grey", [0.75, 2.17, z], [0.14, 0.12, 0.16]), cyl("glass", [0.83, 2.17, z], 0.042, 0.03, { rot: [0, 0, 90] })]; })
            ]) },
            { id: "near-field", label: "Near-field radar & cameras", refs: ["VEC-001", "VEC-002", "VEC-013"], desc: "Bumper radar and low cameras cover blind areas around the vehicle. Dirt, damage and misalignment are normal operating conditions.", explode: [1.0, 0, 0], prims: flat([
                [box("dark", [2.36, 0.62, 0], [0.16, 0.24, 1.72]), box("steel", [2.42, 0.45, 0], [0.12, 0.08, 1.4])],
                times(3, function (i) { return box("glass", [2.45, 0.66, -0.55 + i * 0.55], [0.03, 0.11, 0.2]); }),
                [cyl("amber", [2.42, 0.88, 0.66], 0.07, 0.05, { rot: [0, 0, 90] }), cyl("amber", [2.42, 0.88, -0.66], 0.07, 0.05, { rot: [0, 0, 90] })]
            ]) },
            { id: "cab", label: "Cab & occupant space", refs: ["VEC-011", "VEC-014"], desc: "Occupants, local controls and the human-machine interface. Any remote action starts with the question: is it safe for the people inside and nearby?", explode: [0.55, 0.62, 0], prims: [
                ext("teal", [0, 0, 0], [[0.2, 1.08], [1.95, 1.08], [1.36, 2.02], [0.2, 2.02]], 1.58), ext("glass", [0, 0, 0], [[0.36, 1.32], [1.62, 1.32], [1.27, 1.88], [0.36, 1.88]], 1.61),
                box("glass", [1.68, 1.57, 0], [0.03, 0.82, 1.36], { rot: [0, 0, 32] }), box("cream", [0.78, 2.04, 0], [1.12, 0.05, 1.56]), box("dark", [0.95, 1.22, 0.815], [0.16, 0.03, 0.02]), box("dark", [0.95, 1.22, -0.815], [0.16, 0.03, 0.02])
            ] },
            { id: "body", label: "Body & crash structure", refs: ["VEC-012"], desc: "Lower body, wings and load bed. Return to service needs physical inspection and calibration checks as well as clean software.", explode: [0, 0.2, 0], prims: flat([
                [ext("teal", [0, 0, 0], [[-2.28, 0.58], [2.18, 0.58], [2.32, 0.76], [2.26, 1.02], [1.9, 1.12], [-2.28, 1.12]], 1.48), box("cream", [0, 0.93, 0], [4.4, 0.07, 1.5])],
                flat([[1.45, 1], [1.45, -1], [-1.4, 1], [-1.4, -1]].map(function (w) {
                    return [ext("teal", [w[0], 0, w[1] * 0.86], [[-0.58, 0.86], [0.58, 0.86], [0.44, 1.05], [-0.44, 1.05]], 0.3), box("dark", [w[0], 0.85, w[1] * 0.86], [1.12, 0.03, 0.28])];
                })),
                [box("dark", [0.02, 0.56, 0.76], [1.5, 0.07, 0.16]), box("dark", [0.02, 0.56, -0.76], [1.5, 0.07, 0.16])]
            ]) },
            { id: "compute", label: "Autonomy compute", refs: ["VEC-003", "VEC-006", "VEC-008"], desc: "Perception and planning computers in the equipment bay. Software, map and model versions must be known together, not one at a time.", explode: [-0.85, 1.05, 0], prims: flat([
                [box("dark", [-0.68, 1.45, 0], [1.05, 0.62, 1.2])],
                times(4, function (i) { return [box("steel", [-0.68, 1.25 + i * 0.14, 0.61], [0.95, 0.1, 0.03]), box("lamp", [-0.3, 1.25 + i * 0.14, 0.632], [0.03, 0.02, 0.01], { ch: 0.002 })]; }),
                times(7, function (i) { return box("steel", [-1.08 + i * 0.133, 1.8, 0], [0.03, 0.09, 1.1], { ch: 0.006 }); })
            ]) },
            { id: "bay", label: "Equipment bay cover", refs: ["VEC-012", "VEC-005"], desc: "Lockable cover over the electronics. Physical access is part of the trust boundary; record who opened it and why.", explode: [-0.9, 1.95, 0], prims: flat([
                [box("cream", [-0.7, 1.97, 0], [1.72, 0.06, 1.6]), box("cream", [-0.7, 1.54, -0.78], [1.72, 0.84, 0.05]), box("cream", [-1.54, 1.54, 0], [0.05, 0.84, 1.58]), box("teal", [-0.7, 2.01, 0.6], [1.72, 0.03, 0.18]), box("teal", [-0.7, 2.01, -0.6], [1.72, 0.03, 0.18])],
                times(5, function (i) { return box("cream", [-1.4 + i * 0.35, 1.54, -0.82], [0.06, 0.76, 0.03]); }),
                [box("steel", [-1.575, 1.5, 0.2], [0.03, 0.24, 0.05])]
            ]) },
            { id: "gateway", label: "Domain gateway", refs: ["VEC-004", "VEC-010"], desc: "The audited crossing between connected, autonomy and safety-relevant domains. It should default to deny and report what it rejects.", explode: [-1.2, 0.5, 1.35], prims: flat([
                [box("red", [-1.86, 1.27, 0.38], [0.36, 0.22, 0.5]), box("steel", [-1.86, 1.4, 0.38], [0.4, 0.04, 0.54])],
                times(4, function (i) { return [box("dark", [-1.86 + (i - 1.5) * 0.075, 1.25, 0.645], [0.05, 0.08, 0.03], { ch: 0.005 }), tube("dark", [-1.86 + (i - 1.5) * 0.075, 1.25, 0.66], [-1.86 + (i - 1.5) * 0.075, 1.16, 0.72], 0.012)]; })
            ]) },
            { id: "telematics", label: "Telematics & V2X antenna", refs: ["VEC-007", "VEC-010", "VEC-013", "VEC-015"], desc: "Cellular, positioning and cooperative messages enter here. Treat every message as untrusted input, even when it is signed.", explode: [-1.0, 1.35, -0.7], prims: [
                box("grey", [-1.86, 1.22, -0.4], [0.36, 0.16, 0.42]), tube("steel", [-1.86, 1.3, -0.4], [-1.86, 2.2, -0.4], 0.02), tube("steel", [-1.98, 1.3, -0.28], [-1.98, 1.95, -0.28], 0.016),
                lathe("white", [-1.8, 1.3, -0.52], [[0.09, 0], [0.085, 0.05], [0.05, 0.085], [0, 0.09]], {})
            ] },
            { id: "chassis", label: "Drive-by-wire & braking", refs: ["VEC-004", "VEC-011"], desc: "Steering, braking and drive actuators. The safety case, not a security tool, decides the minimal-risk condition.", explode: [0, -0.02, 0], prims: flat([
                [box("dark", [0, 0.48, 0.42], [4.3, 0.12, 0.1]), box("dark", [0, 0.48, -0.42], [4.3, 0.12, 0.1]), tube("steel", [1.45, 0.42, -0.8], [1.45, 0.42, 0.8], 0.055), tube("steel", [-1.4, 0.42, -0.8], [-1.4, 0.42, 0.8], 0.055), cyl("steel", [-1.4, 0.44, 0], 0.2, 0.34, { rot: [90, 0, 0] }), cyl("steel", [1.45, 0.44, 0], 0.17, 0.3, { rot: [90, 0, 0] })],
                wheel(1.45, 0.86, 0.42, 0.28, "rubber", "steel"), wheel(1.45, -0.86, 0.42, 0.28, "rubber", "steel"), wheel(-1.4, 0.86, 0.42, 0.28, "rubber", "steel"), wheel(-1.4, -0.86, 0.42, 0.28, "rubber", "steel")
            ]) },
            { id: "energy", label: "Battery & charge port", refs: ["VEC-009"], desc: "Traction battery, charging inlet and external charger. Charging joins vehicle, payment, grid and site networks, each with a different owner.", explode: [0, 0, 1.55], prims: [
                box("grey", [0.02, 0.36, 0], [1.75, 0.2, 0.74]), box("steel", [0.02, 0.25, 0], [1.6, 0.03, 0.66]), box("dark", [-0.55, 0.98, 0.76], [0.2, 0.17, 0.05]), cyl("steel", [-0.55, 0.98, 0.795], 0.05, 0.03, { rot: [90, 0, 0] }),
                box("grey", [-0.55, 0.05, 2.15], [0.6, 0.08, 0.5]), box("cream", [-0.55, 0.78, 2.15], [0.42, 1.4, 0.32]), box("glass", [-0.55, 1.18, 1.98], [0.26, 0.26, 0.02]), box("lamp", [-0.55, 1.4, 1.98], [0.28, 0.03, 0.015], { ch: 0.004 }),
                tube("rubber", [-0.55, 0.85, 1.98], [-0.62, 0.35, 1.6], 0.028), tube("rubber", [-0.62, 0.35, 1.6], [-0.56, 0.62, 1.0], 0.028), tube("rubber", [-0.56, 0.62, 1.0], [-0.55, 0.98, 0.82], 0.028)
            ] },
            { id: "service", label: "Service port & tool", refs: ["VEC-005"], desc: "Diagnostic connection and technician tablet. Access should be individual, time-bound and tied to a work order.", explode: [0.55, 0.25, 1.15], prims: [
                box("red", [0.62, 0.72, 0.755], [0.22, 0.13, 0.04]), box("dark", [0.62, 0.72, 0.785], [0.14, 0.06, 0.03]), tube("rubber", [0.62, 0.72, 0.8], [0.9, 0.42, 1.35], 0.016), tube("rubber", [0.9, 0.42, 1.35], [1.15, 0.72, 1.62], 0.016),
                box("dark", [1.15, 0.66, 1.72], [0.46, 0.05, 0.36], { rot: [-22, 0, 0] }), box("glass", [1.15, 0.692, 1.71], [0.38, 0.012, 0.28], { rot: [-22, 0, 0], ch: 0.003 }), box("yellow", [1.15, 0.3, 1.78], [0.5, 0.56, 0.32])
            ] }
        ]
    };

    function link(m, a, b, w, t) {
        var dx = b[0] - a[0], dy = b[1] - a[1];
        return box(m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [Math.hypot(dx, dy), w, t], { rot: [0, 0, Math.atan2(dy, dx) * 180 / Math.PI], ch: 0.03 });
    }
    function joint(x, y, z, r, w) { return [cyl("yellow", [x, y, z], r, w, { rot: [90, 0, 0] }), cyl("dark", [x, y, z], r * 0.68, w + 0.05, { rot: [90, 0, 0] }), cyl("steel", [x, y, z], r * 0.26, w + 0.09, { rot: [90, 0, 0] })]; }

    var rovyra = {
        title: "ROVYRA // Industrial robot cell",
        note: "A generic guarded cell. It does not show certified guarding, separation distances or safety performance levels.",
        view: { yaw: -33, pitch: 24, dist: 10.6, target: [0.45, 0.95, 0.1] },
        floor: { kind: "concrete", radius: 5 },
        overlay: {
            label: "Protective field", prims: [
                box("amber", [0, 0.9, 1.72], [3.7, 1.55, 0.015], { ch: 0 }), cyl("red", [-0.55, 0.05, 0], 1.62, 0.02, { seg: 64 }),
                ext("amber", [2.62, 0.2, 2.62], [[0, -0.32], [-0.95, -0.6], [-0.95, 0.6], [0, 0.32]], 0.015, { rot: [90, 0, 0] })
            ]
        },
        parts: [
            { id: "arm", label: "Manipulator arm", refs: ["ROV-006", "ROV-013"], desc: "Six-axis arm with drives and joint controllers. Stored energy and gravity remain hazards after software stops.", explode: [0, 0.35, 0], prims: flat([
                [cyl("grey", [-0.55, 0.16, 0], 0.46, 0.3, {}), cyl("dark", [-0.55, 0.34, 0], 0.4, 0.07, {}), cyl("yellow", [-0.55, 0.56, 0], 0.36, 0.38, { r2: 0.29 }), box("yellow", [-0.55, 0.86, 0], [0.46, 0.34, 0.52], { ch: 0.05 })],
                joint(-0.45, 1.02, 0, 0.27, 0.62), [link("yellow", [-0.45, 1.02, 0.02], [-0.82, 2.08, 0.02], 0.31, 0.24), link("steel", [-0.68, 1.02, -0.2], [-1.0, 1.95, -0.2], 0.07, 0.07)],
                joint(-0.82, 2.1, 0, 0.23, 0.5), [link("yellow", [-0.95, 2.16, 0], [0.42, 2.02, 0], 0.27, 0.25), box("dark", [-1.14, 2.19, 0], [0.28, 0.25, 0.3]), cyl("yellow", [0.5, 2.01, 0], 0.115, 0.42, { rot: [0, 0, 84], r2: 0.14 })],
                joint(0.76, 1.98, 0, 0.13, 0.27), [tube("rubber", [-0.75, 1.0, 0.33], [-1.02, 1.85, 0.3], 0.028), tube("rubber", [-1.02, 1.85, 0.3], [-0.55, 2.36, 0.12], 0.028), tube("rubber", [-0.55, 2.36, 0.12], [0.35, 2.2, 0.08], 0.028)],
                times(8, function (i) { var a = i * Math.PI / 4; return cyl("steel", [-0.55 + Math.cos(a) * 0.4, 0.325, Math.sin(a) * 0.4], 0.028, 0.04, { seg: 8 }); })
            ]) },
            { id: "tool", label: "Tool & workpiece", refs: ["ROV-012", "ROV-014"], desc: "Gripper, part and fixture. Changing the tool or part changes the risk assessment, even if the software stays the same.", explode: [0.75, -0.05, 0], prims: [
                cyl("steel", [0.78, 1.74, 0], 0.07, 0.24, {}), box("dark", [0.78, 1.58, 0], [0.2, 0.12, 0.34]), box("steel", [0.78, 1.43, 0.13], [0.09, 0.22, 0.045]), box("steel", [0.78, 1.43, -0.13], [0.09, 0.22, 0.045]), cyl("copper", [0.78, 1.3, 0], 0.095, 0.24, {}),
                box("grey", [0.95, 0.98, 0], [1.15, 0.08, 0.85]), box("green", [0.95, 0.5, 0], [1.0, 0.88, 0.7]), box("steel", [0.95, 1.045, 0], [1.05, 0.05, 0.75]), cyl("copper", [1.22, 1.17, 0.18], 0.095, 0.2, {}), cyl("copper", [1.22, 1.17, -0.14], 0.095, 0.2, {})
            ] },
            { id: "vision", label: "Vision & sensing", refs: ["ROV-002"], desc: "Overhead cameras and area sensing feed perception. Dust, glare and moved fixtures are expected failure modes.", explode: [0, 0.95, -0.2], prims: [
                tube("steel", [1.85, 0.02, -1.1], [1.85, 2.75, -1.1], 0.05), tube("steel", [1.85, 2.75, -1.1], [0.85, 2.75, -0.1], 0.04), box("grey", [0.85, 2.66, -0.1], [0.24, 0.16, 0.18]), cyl("glass", [0.85, 2.55, -0.1], 0.055, 0.07, {}), box("amber", [0.85, 2.66, 0], [0.03, 0.03, 0.02], { ch: 0.003 }), box("dark", [1.85, 1.9, -1.02], [0.14, 0.2, 0.08])
            ] },
            { id: "edge-ai", label: "Edge AI & model runtime", refs: ["ROV-001", "ROV-003", "ROV-012"], desc: "Model runtime and agent tools. It proposes work; deterministic policy decides what is allowed.", explode: [-0.4, 0.75, -0.9], prims: flat([
                [box("dark", [-1.5, 0.82, -1.35], [0.62, 1.55, 0.6])],
                times(6, function (i) { return [box("steel", [-1.5, 0.32 + i * 0.21, -1.035], [0.52, 0.15, 0.03]), box(i === 2 ? "amber" : "lamp", [-1.3, 0.32 + i * 0.21, -1.015], [0.03, 0.025, 0.01], { ch: 0.002 })]; }),
                [box("grey", [-1.5, 1.63, -1.35], [0.66, 0.06, 0.64])]
            ]) },
            { id: "controller", label: "Robot controller", refs: ["ROV-004", "ROV-006", "ROV-013"], desc: "Motion control, middleware and fieldbus interfaces. Know which identities may publish a motion request.", explode: [-0.1, 0.35, -1.35], prims: [
                box("cream", [-0.55, 0.72, -1.38], [0.85, 1.32, 0.56]), box("cream", [-0.55, 0.74, -1.085], [0.76, 1.18, 0.03]), box("steel", [-0.24, 0.76, -1.06], [0.04, 0.2, 0.035]), cyl("red", [-0.76, 1.15, -1.055], 0.045, 0.05, { rot: [90, 0, 0] }), box("glass", [-0.55, 1.13, -1.065], [0.22, 0.14, 0.01]), box("dark", [-0.55, 0.36, -1.065], [0.5, 0.2, 0.012]), tube("rubber", [-0.45, 0.1, -1.1], [-0.52, 0.1, -0.42], 0.045)
            ] },
            { id: "safety", label: "Safety controller & e-stop", refs: ["ROV-005", "ROV-011"], desc: "Independent protective functions with their own logic and wiring. Ordinary network or model failures must not disable them.", explode: [1.1, 0.35, 0.65], prims: [
                box("yellow", [1.95, 0.62, 1.02], [0.26, 1.2, 0.26]), box("yellow", [1.95, 1.3, 1.02], [0.32, 0.26, 0.24]), cyl("yellow", [1.95, 1.3, 1.16], 0.1, 0.04, { rot: [90, 0, 0] }), cyl("red", [1.95, 1.3, 1.21], 0.075, 0.08, { rot: [90, 0, 0], r2: 0.09 }), box("grey", [1.95, 0.7, 1.16], [0.17, 0.36, 0.02]), tube("steel", [1.95, 1.43, 1.02], [1.95, 1.75, 1.02], 0.02), cyl("lamp", [1.95, 1.79, 1.02], 0.045, 0.09, {}), cyl("amber", [1.95, 1.89, 1.02], 0.045, 0.09, {}), cyl("red", [1.95, 1.99, 1.02], 0.045, 0.09, {})
            ] },
            { id: "guarding", label: "Guarding & light curtain", refs: ["ROV-005", "ROV-010"], desc: "Fixed fence, interlocked access and light curtain. The overlay illustrates a protective field; real distances need qualified calculation.", explode: [0, 0, 0.05], prims: flat([
                times(5, function (i) { return box("yellow", [-1.98 + i * 1.02, 0.95, -1.95], [0.07, 1.9, 0.07]); }), times(3, function (i) { return box("yellow", [-2.02, 0.95, -0.75 + i * 1.2], [0.07, 1.9, 0.07]); }),
                [tube("yellow", [-1.98, 1.86, -1.95], [2.1, 1.86, -1.95], 0.025), tube("yellow", [-1.98, 0.15, -1.95], [2.1, 0.15, -1.95], 0.025), tube("yellow", [-2.02, 1.86, -1.95], [-2.02, 1.86, 1.65], 0.025), tube("yellow", [-2.02, 0.15, -1.95], [-2.02, 0.15, 1.65], 0.025)],
                times(16, function (i) { return tube("dark", [-1.85 + i * 0.255, 0.17, -1.95], [-1.85 + i * 0.255, 1.84, -1.95], 0.007); }), times(13, function (i) { return tube("dark", [-2.02, 0.17, -1.78 + i * 0.26], [-2.02, 1.84, -1.78 + i * 0.26], 0.007); }),
                times(6, function (i) { return [tube("dark", [-1.95, 0.42 + i * 0.26, -1.95], [2.06, 0.42 + i * 0.26, -1.95], 0.007), tube("dark", [-2.02, 0.42 + i * 0.26, -1.92], [-2.02, 0.42 + i * 0.26, 1.62], 0.007)]; }),
                [box("dark", [-1.88, 0.92, 1.72], [0.09, 1.6, 0.09]), box("glass", [-1.83, 0.92, 1.72], [0.015, 1.45, 0.05]), box("dark", [1.88, 0.92, 1.72], [0.09, 1.6, 0.09]), box("glass", [1.83, 0.92, 1.72], [0.015, 1.45, 0.05])]
            ]) },
            { id: "pendant", label: "Teach pendant", refs: ["ROV-006", "ROV-011"], desc: "Local programming and enabling device. Local human authority should outrank remote convenience.", explode: [0.35, 0.55, 1.3], prims: [
                tube("steel", [1.35, 0.02, 2.05], [1.35, 0.98, 2.05], 0.035), cyl("grey", [1.35, 0.03, 2.05], 0.2, 0.05, {}), box("dark", [1.35, 1.08, 2.05], [0.44, 0.3, 0.07], { rot: [-28, 0, 0] }), box("glass", [1.32, 1.105, 2.085], [0.28, 0.2, 0.012], { rot: [-28, 0, 0], ch: 0.003 }), cyl("red", [1.52, 1.13, 2.075], 0.03, 0.05, { rot: [62, 0, 0] }), tube("rubber", [1.35, 0.92, 2.02], [1.62, 0.3, 1.5], 0.016)
            ] },
            { id: "amr", label: "Autonomous mobile robot", refs: ["ROV-007", "ROV-010", "ROV-015"], desc: "Fleet-managed carrier moving between cells. Losing the network must lead to a safe, predictable state.", explode: [0.9, 0.05, 0.8], prims: flat([
                [box("red", [3.1, 0.27, 2.62], [0.95, 0.26, 0.66], { ch: 0.05 }), box("dark", [3.1, 0.43, 2.62], [0.86, 0.06, 0.58]), box("glass", [2.615, 0.26, 2.62], [0.02, 0.07, 0.5]), cyl("dark", [2.74, 0.5, 2.62], 0.07, 0.09, {}), box("cream", [3.2, 0.66, 2.62], [0.52, 0.38, 0.44]), box("steel", [3.2, 0.67, 2.85], [0.4, 0.05, 0.02]), tube("steel", [3.52, 0.44, 2.36], [3.52, 0.95, 2.36], 0.012)],
                times(4, function (i) { return wheel(i % 2 ? 3.4 : 2.8, i < 2 ? 2.34 : 2.9, 0.12, 0.09, "rubber", "steel"); })
            ]) },
            { id: "remote", label: "Remote service gateway", refs: ["ROV-008", "ROV-009"], desc: "Brokered supplier access and lockable service point. Closed by default, opened for one approved session.", explode: [0.9, 0.75, -0.8], prims: [
                box("green", [1.42, 1.02, -1.86], [0.56, 0.5, 0.2]), box("dark", [1.42, 1.02, -1.75], [0.46, 0.38, 0.02]), box("steel", [1.62, 1.0, -1.735], [0.03, 0.09, 0.03]), box("amber", [1.27, 1.13, -1.738], [0.04, 0.03, 0.01], { ch: 0.002 }), tube("steel", [1.25, 1.27, -1.86], [1.25, 1.62, -1.86], 0.013), tube("steel", [1.55, 1.27, -1.86], [1.55, 1.62, -1.86], 0.013), tube("dark", [1.42, 0.77, -1.86], [1.42, 0.05, -1.86], 0.025)
            ] }
        ]
    };

    var Y = 3.05;
    var astryvex = {
        title: "ASTRYVEX // Civil spacecraft and ground station",
        note: "A generic civil observation mission. Spacecraft and ground station are drawn close together and are not to scale.",
        view: { yaw: -30, pitch: 14, dist: 10.6, target: [0, 1.95, 0] },
        floor: { kind: "concrete", radius: 3.7 },
        overlay: {
            label: "Contact geometry", prims: [
                { g: "tube", m: "lamp", a: [-1.36, 1.72, 0.35], b: [-0.3, Y - 0.55, 0.25], r1: 0.5, r2: 0.16 },
                { g: "tube", m: "amber", a: [0.12, Y - 0.72, 0], b: [0.75, 0.04, 0.4], r1: 0.13, r2: 0.55 }
            ]
        },
        parts: [
            { id: "bus", label: "Bus & flight computer", refs: ["AST-007", "AST-008", "AST-012"], desc: "Flight-critical avionics and structure under thermal blankets. A payload fault should stop at this boundary.", explode: [0, 0.35, 0], prims: flat([
                [box("foil", [0, Y, 0], [0.9, 1.0, 0.9], { ch: 0.035 }), box("spaceGrey", [0, Y + 0.52, 0], [0.96, 0.05, 0.96]), box("spaceGrey", [0, Y - 0.52, 0], [0.96, 0.05, 0.96])],
                times(4, function (i) { return box("spaceMetal", [i % 2 ? 0.46 : -0.46, Y, i < 2 ? 0.46 : -0.46], [0.05, 1.02, 0.05]); }),
                [box("spaceWhite", [0, Y + 0.05, 0.465], [0.52, 0.56, 0.035])], times(4, function (i) { return box("spaceMetal", [-0.18 + i * 0.12, Y + 0.05, 0.49], [0.02, 0.5, 0.02], { ch: 0.004 }); })
            ]) },
            { id: "power", label: "Power & solar wings", refs: ["AST-009"], desc: "Solar generation, storage and distribution. Protective states depend on energy margins as much as on software.", explode: [0, 0, -1.05], prims: wing(1, Y, 0.72, 0.95, "spaceMetal", 0).concat(wing(-1, Y, 0.72, 0.95, "spaceMetal", 0)) },
            { id: "comms", label: "Mission radio & antenna", refs: ["AST-005", "AST-013"], desc: "Command, telemetry and ranging path. Authentication and replay protection must still work after resets and long gaps.", explode: [-0.55, -0.5, 0.95], prims: [
                dish("spaceWhite", [-0.3, Y - 0.62, 0.28], 0.4, 0.13, [180, 0, -28]), tube("spaceMetal", [-0.3, Y - 0.52, 0.28], [-0.3, Y - 0.64, 0.28], 0.05), tube("spaceMetal", [-0.3, Y - 0.62, 0.28], [-0.44, Y - 0.9, 0.28], 0.013), cyl("spaceDark", [-0.45, Y - 0.91, 0.28], 0.04, 0.08, { rot: [0, 0, -28] }),
                tube("spaceMetal", [-0.36, Y + 0.52, -0.3], [-0.36, Y + 0.92, -0.3], 0.013), cyl("spaceWhite", [-0.36, Y + 0.95, -0.3], 0.035, 0.1, {})
            ] },
            { id: "payload", label: "Observation payload", refs: ["AST-008", "AST-015"], desc: "Earth-observation instrument and its data handling. It may have a different owner, supplier and risk appetite from the bus.", explode: [0.6, -0.75, 0], prims: [
                cyl("spaceDark", [0.13, Y - 0.72, -0.06], 0.24, 0.42, {}), cyl("spaceWhite", [0.13, Y - 0.58, -0.06], 0.27, 0.14, {}), cyl("lens", [0.13, Y - 0.925, -0.06], 0.19, 0.02, {}), lathe("spaceMetal", [0.13, Y - 0.95, -0.06], [[0.24, 0.03], [0.26, 0], [0.26, -0.05], [0.24, -0.05]], {})
            ] },
            { id: "navigation", label: "Star tracker & timing", refs: ["AST-013", "AST-009"], desc: "Attitude, position and time references. Bad time can look like a cryptographic, navigation or logging fault.", explode: [0.75, 0.85, 0.3], prims: [
                cyl("spaceDark", [0.26, Y + 0.68, 0.2], 0.075, 0.26, { r2: 0.12, rot: [18, 0, -20] }), cyl("spaceDark", [0.26, Y + 0.68, -0.2], 0.075, 0.26, { r2: 0.12, rot: [-18, 0, -20] }), box("spaceMetal", [0.22, Y + 0.57, 0], [0.2, 0.06, 0.6]), box("foil", [-0.08, Y + 0.6, 0.18], [0.24, 0.12, 0.24])
            ] },
            { id: "recorder", label: "Onboard recorder & monitor", refs: ["AST-010", "AST-014"], desc: "Security-relevant events kept between contacts. Evidence competes with mission data for storage and downlink.", explode: [0.9, 0.15, 1.15], prims: flat([
                [box("spaceOrange", [0.2, Y - 0.26, 0.5], [0.34, 0.2, 0.09]), box("spaceMetal", [0.2, Y - 0.26, 0.552], [0.26, 0.12, 0.02])], times(3, function (i) { return cyl("spaceDark", [0.12 + i * 0.08, Y - 0.37, 0.5], 0.018, 0.05, { seg: 10 }); })
            ]) },
            { id: "propulsion", label: "Propulsion & passivation", refs: ["AST-009", "AST-012"], desc: "Station-keeping thrusters and tank valves. Their commands are high consequence through to final passivation.", explode: [0, 0.35, -1.55], prims: flat([
                times(4, function (i) { return lathe("spaceDark", [i % 2 ? 0.3 : -0.3, Y + (i < 2 ? 0.3 : -0.3), -0.49], [[0.03, 0.02], [0.035, -0.02], [0.06, -0.08], [0.085, -0.14]], { rot: [90, 0, 0] }); }),
                [lathe("spaceMetal", [0, Y, -0.47], [[0.22, 0], [0.2, -0.09], [0.12, -0.16], [0, -0.19]], { rot: [90, 0, 0] })]
            ]) },
            { id: "ground-antenna", label: "Ground antenna", refs: ["AST-005", "AST-006"], desc: "Tracking antenna and radio chain. The contact schedule tells defenders when silence is normal.", explode: [-0.85, 0.35, 0.3], prims: flat([
                [cyl("grey", [-1.75, 0.09, 0.35], 0.62, 0.16, {}), cyl("red", [-1.75, 0.55, 0.35], 0.24, 0.8, { r2: 0.17 }), cyl("steel", [-1.75, 0.98, 0.35], 0.25, 0.1, {}), box("red", [-1.75, 1.17, 0.35], [0.36, 0.32, 0.42]), cyl("steel", [-1.75, 1.22, 0.35], 0.13, 0.62, { rot: [90, 0, 0] }),
                    dish("white", [-1.68, 1.32, 0.35], 0.92, 0.3, [0, 0, -36]), cyl("steel", [-1.7, 1.29, 0.35], 0.22, 0.12, { rot: [0, 0, -36] })],
                times(3, function (i) {
                    var a = i * Math.PI * 2 / 3, tilt = 36 * Math.PI / 180, r = 0.62, x = r * Math.cos(a), y = 0.17, z = r * Math.sin(a);
                    return tube("steel", [-1.68 + x * Math.cos(tilt) + y * Math.sin(tilt), 1.32 - x * Math.sin(tilt) + y * Math.cos(tilt), 0.35 + z], [-1.21, 1.965, 0.35], 0.016);
                }),
                [cyl("dark", [-1.21, 1.965, 0.35], 0.075, 0.14, { rot: [0, 0, -36] })], times(6, function (i) { return tube("steel", [-1.98, 0.22 + i * 0.13, 0.6], [-1.78, 0.22 + i * 0.13, 0.66], 0.01); })
            ]) },
            { id: "operations", label: "Mission operations shelter", refs: ["AST-001", "AST-002", "AST-004"], desc: "Consoles, planning and command approval. People and enterprise services are often the most reachable route to a spacecraft.", explode: [0.7, 0, 0.6], prims: flat([
                [box("grey", [1.2, 0.07, 0.35], [1.75, 0.12, 1.2]), box("green", [1.2, 0.62, 0.35], [1.6, 0.98, 1.05]), box("green", [1.2, 1.14, 0.35], [1.7, 0.07, 1.15]), box("dark", [0.72, 0.55, 0.885], [0.36, 0.76, 0.03]), box("steel", [0.85, 0.55, 0.905], [0.03, 0.09, 0.03]), box("glass", [1.45, 0.72, 0.885], [0.62, 0.32, 0.02]), box("steel", [0.6, 1.26, 0.2], [0.36, 0.2, 0.36]), cyl("dark", [0.6, 1.37, 0.2], 0.13, 0.03, {})],
                times(9, function (i) { return box("green", [2.012, 0.62, -0.1 + i * 0.112], [0.03, 0.9, 0.045], { ch: 0.01 }); }), [box("lamp", [0.72, 0.99, 0.9], [0.14, 0.03, 0.02], { ch: 0.004 })]
            ]) },
            { id: "provider", label: "Provider & backup link", refs: ["AST-003", "AST-011", "AST-015"], desc: "Shared ground-service rack and alternate path. Continuity plans must name who can switch provider and when.", explode: [0.35, 0.1, -1.05], prims: flat([
                [box("cream", [0.35, 0.56, -1.05], [0.56, 1.06, 0.5]), box("dark", [0.35, 0.58, -0.79], [0.46, 0.9, 0.02])], times(5, function (i) { return [box("steel", [0.35, 0.25 + i * 0.16, -0.775], [0.42, 0.11, 0.02], { ch: 0.006 }), box(i === 1 ? "amber" : "lamp", [0.49, 0.25 + i * 0.16, -0.76], [0.03, 0.02, 0.01], { ch: 0.002 })]; }),
                [tube("steel", [0.35, 1.08, -1.05], [0.35, 1.7, -1.05], 0.022), dish("white", [0.35, 1.62, -1.0], 0.24, 0.07, [55, 0, 0])]
            ]) }
        ]
    };

    scope.PCS_MODELS = { materials: MATERIALS, models: { helios: helios, vectraya: vectraya, rovyra: rovyra, astryvex: astryvex } };
})(typeof window === "undefined" ? globalThis : window);
