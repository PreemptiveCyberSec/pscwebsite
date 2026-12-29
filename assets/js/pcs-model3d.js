/* PCS conceptual 3D viewer. Dependency-free WebGL with a 2D-canvas fallback; draws only when something changes. */
(function (scope) {
    "use strict";

    var STRIDE = 14;
    var KINDS = { paint: 0, metal: 1, inert: 2, cells: 3, foil: 4, lamp: 5 };
    var RAD = Math.PI / 180;

    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

    /* ---------- Geometry ---------- */
    function rotate(v, r) {
        if (!r) return v;
        var x = v[0], y = v[1], z = v[2], c, s, t;
        c = Math.cos(r[0] * RAD); s = Math.sin(r[0] * RAD); t = y * c - z * s; z = y * s + z * c; y = t;
        c = Math.cos(r[1] * RAD); s = Math.sin(r[1] * RAD); t = x * c + z * s; z = z * c - x * s; x = t;
        c = Math.cos(r[2] * RAD); s = Math.sin(r[2] * RAD); t = x * c - y * s; y = x * s + y * c; x = t;
        return [x, y, z];
    }

    function primitive(prim, material, out) {
        var origin = prim.p, place = function (v) { return rotate(v, prim.rot); };
        if (prim.g === "tube") {
            var axis = norm(sub(prim.b, prim.a));
            var side = norm(cross(axis, Math.abs(axis[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), other = cross(side, axis);
            origin = [(prim.a[0] + prim.b[0]) / 2, (prim.a[1] + prim.b[1]) / 2, (prim.a[2] + prim.b[2]) / 2];
            place = function (v) {
                return [0, 1, 2].map(function (i) { return side[i] * v[0] + axis[i] * v[1] + other[i] * v[2]; });
            };
        }
        function vertex(p, n, edge) {
            var q = place(p), m = norm(place(n));
            out.push(q[0] + origin[0], q[1] + origin[1], q[2] + origin[2], m[0], m[1], m[2], edge,
                material.c[0], material.c[1], material.c[2], KINDS[material.k], material.m, material.r, material.v);
        }
        // Fanning from the centroid makes the interpolated edge value an exact distance to each polygon edge.
        function polygon(points, n) {
            var mid = [0, 0, 0];
            points.forEach(function (p) { for (var i = 0; i < 3; i++) mid[i] += p[i] / points.length; });
            points.forEach(function (p, i) {
                var q = points[(i + 1) % points.length], along = norm(sub(q, p)), d = sub(mid, p), k = dot(d, along);
                vertex(p, n, 0); vertex(q, n, 0);
                vertex(mid, n, Math.hypot(d[0] - along[0] * k, d[1] - along[1] * k, d[2] - along[2] * k));
            });
        }
        function flatFace(points, n) { points.forEach(function (p, i) { if (i > 1) { vertex(points[0], n, 0); vertex(points[i - 1], n, 0); vertex(p, n, 0); } }); }

        if (prim.g === "box") {
            var h = prim.s.map(function (v) { return v / 2; });
            var c = Math.min(prim.ch === undefined ? 0.014 : prim.ch, Math.min(h[0], h[1], h[2]) * 0.6);
            var make = function (a, va, b, vb, d, vd) { var p = [0, 0, 0]; p[a] = va; p[b] = vb; p[d] = vd; return p; };
            for (var a = 0; a < 3; a++) {
                var u = (a + 1) % 3, w = (a + 2) % 3;
                [-1, 1].forEach(function (s) {
                    var n = [0, 0, 0]; n[a] = s;
                    polygon([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (k) { return make(a, s * h[a], u, k[0] * (h[u] - c), w, k[1] * (h[w] - c)); }), n);
                    if (!c) return;
                    [-1, 1].forEach(function (t) {
                        var m = [0, 0, 0], end = h[a] - c; m[u] = s; m[w] = t;
                        flatFace([make(a, -end, u, s * h[u], w, t * (h[w] - c)), make(a, end, u, s * h[u], w, t * (h[w] - c)), make(a, end, u, s * (h[u] - c), w, t * h[w]), make(a, -end, u, s * (h[u] - c), w, t * h[w])], m);
                    });
                });
            }
            if (c) [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { [-1, 1].forEach(function (z) {
                flatFace([[x * h[0], y * (h[1] - c), z * (h[2] - c)], [x * (h[0] - c), y * h[1], z * (h[2] - c)], [x * (h[0] - c), y * (h[1] - c), z * h[2]]], [x, y, z]);
            }); }); });
            return;
        }
        if (prim.g === "ext") {
            var half = prim.d / 2;
            [-1, 1].forEach(function (s) { polygon(prim.pts.map(function (p) { return [p[0], p[1], s * half]; }), [0, 0, s]); });
            prim.pts.forEach(function (p, i) {
                var q = prim.pts[(i + 1) % prim.pts.length];
                polygon([[p[0], p[1], -half], [q[0], q[1], -half], [q[0], q[1], half], [p[0], p[1], half]], [q[1] - p[1], p[0] - q[0], 0]);
            });
            return;
        }
        var length = prim.g === "tube" ? Math.hypot.apply(null, sub(prim.b, prim.a)) : prim.h;
        var r1 = prim.r1, r2 = prim.r2 === undefined ? r1 : prim.r2;
        var profile = prim.prof || [[r1, -length / 2, 0], [(r1 + r2) / 2, 0, length / 2], [r2, length / 2, 0]];
        var widest = Math.max.apply(null, profile.map(function (p) { return p[0]; }));
        var seg = prim.seg || (widest < 0.05 ? 10 : widest < 0.2 ? 20 : 36);
        var normals = profile.map(function (_, i) {
            var from = profile[Math.max(0, i - 1)], to = profile[Math.min(profile.length - 1, i + 1)];
            return [to[1] - from[1], from[0] - to[0]];
        });
        var edgeOf = function (i) { return prim.prof ? (i === profile.length - 1 && profile[i][0] > 0 ? 0 : 0.12) : profile[i][2]; };
        for (var j = 0; j < seg; j++) {
            var angles = [j, j + 1].map(function (k) { return k * 2 * Math.PI / seg; });
            for (var i = 0; i < profile.length - 1; i++) {
                [[i, 0], [i + 1, 0], [i + 1, 1], [i, 0], [i + 1, 1], [i, 1]].forEach(function (k) {
                    var p = profile[k[0]], n = normals[k[0]], cos = Math.cos(angles[k[1]]), sin = Math.sin(angles[k[1]]);
                    vertex([p[0] * cos, p[1], p[0] * sin], [n[0] * cos, n[1], n[0] * sin], edgeOf(k[0]));
                });
            }
            if (!prim.prof) [[r1, -1], [r2, 1]].forEach(function (cap) {
                var y = cap[1] * length / 2, n = [0, cap[1], 0];
                vertex([cap[0] * Math.cos(angles[0]), y, cap[0] * Math.sin(angles[0])], n, 0);
                vertex([cap[0] * Math.cos(angles[1]), y, cap[0] * Math.sin(angles[1])], n, 0);
                vertex([0, y, 0], n, cap[0]);
            });
        }
    }

    function buildGeometry(model, materials) {
        var out = [];
        function range(prims) {
            var start = out.length / STRIDE;
            prims.forEach(function (prim) {
                if (!materials[prim.m]) throw new Error("Unknown material " + prim.m);
                primitive(prim, materials[prim.m], out);
            });
            return { start: start, count: out.length / STRIDE - start };
        }
        var parts = model.parts.map(function (part) {
            var r = range(part.prims), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
            for (var i = r.start; i < r.start + r.count; i++) for (var k = 0; k < 3; k++) {
                var v = out[i * STRIDE + k];
                lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v);
            }
            return { id: part.id, start: r.start, count: r.count, explode: part.explode, top: [(lo[0] + hi[0]) / 2, hi[1], (lo[2] + hi[2]) / 2], center: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2] };
        });
        var overlay = range(model.overlay.prims);
        var radius = model.floor.radius, floor = { start: out.length / STRIDE, count: 6 };
        [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (k) {
            out.push(k[0] * radius, 0, k[1] * radius, 0, 1, 0, 1, 0.12, 0.13, 0.13, 2, 0, 0.9, 0);
        });
        return { data: new Float32Array(out), parts: parts, overlay: overlay, floor: floor };
    }

    /* ---------- Camera ---------- */
    function camera(view, aspect, explode) {
        var dist = view.dist * Math.max(1, 1.42 / aspect) * (1 + 0.28 * explode);
        var yaw = view.yaw * RAD, pitch = view.pitch * RAD, cp = Math.cos(pitch);
        var eye = [view.target[0] + dist * Math.sin(yaw) * cp, view.target[1] + dist * Math.sin(pitch), view.target[2] + dist * Math.cos(yaw) * cp];
        var back = norm(sub(eye, view.target)), right = norm(cross([0, 1, 0], back)), up = cross(back, right);
        var f = 1 / Math.tan(16 * RAD), near = 0.5, far = 60, zz = (far + near) / (near - far), zw = 2 * far * near / (near - far);
        var t = [-dot(right, eye), -dot(up, eye), -dot(back, eye)], fx = f / aspect;
        return {
            eye: eye, right: right, up: up, back: back, f: f, fx: fx,
            matrix: new Float32Array([
                right[0] * fx, up[0] * f, back[0] * zz, -back[0],
                right[1] * fx, up[1] * f, back[1] * zz, -back[1],
                right[2] * fx, up[2] * f, back[2] * zz, -back[2],
                t[0] * fx, t[1] * f, t[2] * zz + zw, -t[2]
            ])
        };
    }
    function project(cam, p) {
        var m = cam.matrix, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
        return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, w];
    }

    function pick(geometry, cam, x, y, explode) {
        var dir = norm([0, 1, 2].map(function (i) { return cam.right[i] * x / cam.fx + cam.up[i] * y / cam.f - cam.back[i]; }));
        var best = Infinity, hit = null, d = geometry.data;
        geometry.parts.forEach(function (part) {
            var eye = [0, 1, 2].map(function (i) { return cam.eye[i] - part.explode[i] * explode; });
            for (var i = part.start; i < part.start + part.count; i += 3) {
                var o = i * STRIDE, a = [d[o], d[o + 1], d[o + 2]];
                var e1 = [d[o + 14] - a[0], d[o + 15] - a[1], d[o + 16] - a[2]], e2 = [d[o + 28] - a[0], d[o + 29] - a[1], d[o + 30] - a[2]];
                var p = cross(dir, e2), det = dot(e1, p);
                if (Math.abs(det) < 1e-9) continue;
                var s = sub(eye, a), u = dot(s, p) / det;
                if (u < 0 || u > 1) continue;
                var q = cross(s, e1), v = dot(dir, q) / det, t = dot(e2, q) / det;
                if (v >= 0 && u + v <= 1 && t > 0 && t < best) { best = t; hit = part.id; }
            }
        });
        return hit;
    }

    /* ---------- Shaders ---------- */
    var VERTEX = "attribute vec3 aP,aN,aC;attribute float aE;attribute vec4 aM;uniform mat4 uVP;uniform vec3 uOff;uniform float uMode;varying vec3 vP,vW,vN,vC;varying float vE;varying vec4 vM;" +
        "void main(){vec3 w=aP+uOff;if(uMode>0.5&&uMode<1.5){w-=vec3(0.42,1.0,0.30)*(w.y-0.004);}vP=aP;vW=w;vN=aN;vC=aC;vE=aE;vM=aM;gl_Position=uVP*vec4(w,1.0);}";

    var FRAGMENT = [
        "#extension GL_OES_standard_derivatives : enable",
        "#ifdef GL_FRAGMENT_PRECISION_HIGH", "precision highp float;", "#else", "precision mediump float;", "#endif",
        "varying vec3 vP,vW,vN,vC;varying float vE;varying vec4 vM;",
        "uniform vec3 uEye;uniform float uMode,uWear,uSel,uBlue,uRadius,uRegolith;",
        "float hash(vec3 p){p=fract(p*0.3183099+vec3(.1,.2,.3));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}",
        "float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);",
        "return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}",
        "float fbm(vec3 p){float v=0.0,a=0.5;for(int i=0;i<OCTAVES;i++){v+=a*noise(p);p=p*2.03+7.1;a*=0.5;}return v;}",
        "vec3 floorColour(vec3 w){float n=fbm(w*vec3(1.3,1.0,1.3)+3.0),f=fbm(w*9.0);vec3 c=mix(vec3(.055,.062,.06),vec3(.105,.11,.103),n)*(0.72+0.5*f);",
        "if(uRegolith>0.5){c=vec3(.115,.113,.108)*(0.55+0.9*n)*(0.7+0.5*f);c*=1.0-0.35*smoothstep(.62,.7,noise(w*3.1));}",
        "else{vec2 g=abs(fract(w.xz/2.4+0.5)-0.5)*2.4;c*=mix(0.45,1.0,smoothstep(0.0,0.02,min(g.x,g.y)));c=mix(c,vec3(.035,.03,.025),smoothstep(.56,.72,fbm(w*1.9+11.0))*0.6*uWear);}return c;}",
        "vec3 env(vec3 d,float rough,float vac){float up=d.y*0.5+0.5;vec3 c=mix(vec3(.05,.055,.05),mix(vec3(.30,.35,.35),vec3(.05,.06,.09),vac),smoothstep(.25,.95,up));",
        "float soft=mix(.06,.45,rough);c+=vec3(1.0,.93,.80)*smoothstep(.62-soft,.72+soft,dot(d,normalize(vec3(.55,.62,.5))))*mix(1.5,.35,rough);c+=vec3(.26,.50,.42)*smoothstep(.55-soft,.8+soft,dot(d,normalize(vec3(-.85,.12,-.35))))*.55;return c;}",
        "vec3 light(vec3 N,vec3 V,vec3 L,vec3 col,vec3 base,float metal,float rough){vec3 H=normalize(L+V);float nl=max(dot(N,L),0.0),nv=max(dot(N,V),.04),nh=max(dot(N,H),0.0),vh=max(dot(V,H),0.0);",
        "float a=rough*rough,a2=a*a,d=nh*nh*(a2-1.0)+1.0,D=a2/(3.1416*d*d+1e-5),k=(rough+1.0)*(rough+1.0)/8.0;float G=1.0/((nl*(1.0-k)+k)*(nv*(1.0-k)+k)*4.0);",
        "vec3 F0=mix(vec3(.04),base,metal),F=F0+(1.0-F0)*pow(1.0-vh,5.0);return (base*(1.0-metal)*(1.0-F)/3.1416+min(D*G,12.0)*F)*nl*col;}",
        "void main(){",
        "float radial=length(vW.xz)/max(uRadius,.01),fade=1.0-smoothstep(.62,1.0,radial);",
        "if(uMode>.5&&uMode<2.5){vec3 c=floorColour(vec3(vW.x,0.0,vW.z));if(uMode<1.5)c*=.22;",
        "if(uBlue>.5){vec2 g=abs(fract(vW.xz*2.0+.5)-.5)/2.0,b=abs(fract(vW.xz/2.0+.5)-.5)*2.0;float l=max(1.0-smoothstep(0.0,.008,min(g.x,g.y)),(1.0-smoothstep(0.0,.014,min(b.x,b.y)))*2.0);c=vec3(.004,.02,.016)+vec3(.04,.16,.11)*l*.6;if(uMode<1.5)c*=.55;}",
        "gl_FragColor=vec4(pow(c*1.5,vec3(.4545))*fade,fade);return;}",
        "vec3 V=normalize(uEye-vW),N=normalize(vN);if(dot(N,V)<0.0)N=-N;",
        "if(uMode>2.5){float rim=pow(1.0-abs(dot(N,V)),1.5),band=smoothstep(.42,.5,abs(fract(length(vP.xz)*2.0+vP.y)-.5));float a=(.10+.25*rim+.16*band);gl_FragColor=vec4(pow(vC,vec3(.4545))*a,a);return;}",
        "if(uBlue>.5){",
        "\n#ifdef GL_OES_standard_derivatives\n", "float px=max(fwidth(vE),1e-5);", "\n#else\n", "float px=.006;", "\n#endif\n",
        "float line=1.0-smoothstep(.6*px,1.7*px,vE);vec3 fill=mix(vec3(.006,.030,.026),vec3(.02,.085,.066),.35+.65*max(dot(N,normalize(vec3(.4,.8,.5))),0.0));vec3 ink=mix(vec3(.10,.62,.38),vec3(.95,.62,.16),uSel);",
        "gl_FragColor=vec4(pow(mix(fill+uSel*vec3(.10,.06,.01),ink,line),vec3(.4545)),1.0);return;}",
        "float kind=vM.x,metal=vM.y,rough=vM.z,vac=vM.w,height=0.0;vec3 base=vC,glow=vec3(0.0);",
        "float broad=fbm(vP*4.3+1.7),fine=fbm(vP*19.0+4.0),edge=exp(-vE*34.0),up=clamp(vN.y,0.0,1.0),low=1.0-smoothstep(0.0,1.1,vW.y);",
        "if(kind<.5){",
        "base*=.86+.28*broad;base=mix(base,mix(vec3(dot(base,vec3(.33))),base*vec3(1.16,.99,.72),vac),uWear*(.18+.35*up)*broad);",
        "float worn=edge*.46+broad*.52+fine*.34;worn+=.10*low*(1.0-vac);float cut=mix(1.32,.74,uWear);",
        "float bare=smoothstep(cut,cut+.025,worn),primer=smoothstep(cut-.055,cut-.035,worn);",
        "float scratch=smoothstep(.80,.88,noise(vP*vec3(5.0,120.0,5.0)+9.0))*smoothstep(.50,.66,noise(vP*3.4+2.0));scratch+=smoothstep(.82,.90,noise((vP+vP.yzx*.6)*vec3(85.0,4.0,9.0)))*smoothstep(.52,.68,noise(vP*4.6+8.0));scratch=clamp(scratch*uWear*1.3,0.0,1.0)*(1.0-bare);",
        "float rust=(1.0-vac)*smoothstep(.36,.62,fbm(vP*13.0+6.0)+.10*uWear);",
        "vec3 steel=mix(vec3(.43,.43,.42),vec3(.56,.55,.52),vac)*(.75+.4*fine);vec3 oxide=mix(vec3(.17,.045,.014),vec3(.36,.13,.035),fine);",
        "base=mix(base,mix(vec3(.30,.115,.075),vec3(.40,.42,.33),vac),primer*.85);base=mix(base,base*.45+vec3(.14),scratch*.7);",
        "base=mix(base,mix(steel,oxide,rust*.88),bare);metal=mix(metal,mix(.92,.08,rust),bare);rough=mix(rough+.18*fine-.06,mix(.36,.88,rust),bare);height=-primer*.5-bare*.5+rust*bare*fine*.5-scratch*.25;",
        "float streak=smoothstep(.56,.80,noise(vec3(vP.x*21.0,vP.y*1.7,vP.z*21.0)))*smoothstep(.40,.62,broad)*(1.0-up)*(1.0-vac)*uWear;base=mix(base,base*vec3(.46,.25,.13)+vec3(.02,.007,.002),streak*.62*(1.0-bare));",
        "}else if(kind<1.5){float tarnish=smoothstep(.42,.68,broad)*uWear;base*=.72+.5*fine;base=mix(base,mix(vec3(.17,.075,.032),base*vec3(.72,.66,.60),vac),tarnish*mix(.62,.6,vac));metal*=1.0-.45*tarnish*(1.0-vac);rough=clamp(rough+.35*tarnish+.18*(fine-.4)-.08*edge,.12,.95);height=fine*.12;",
        "}else if(kind<2.5){rough=clamp(rough+uWear*.22*fine,.05,1.0);base*=.8+.4*fine;height=rough>.85?fine*.7:0.0;",
        "}else if(kind<3.5){vec3 a=abs(vN);vec2 uv=a.y>.45?vP.xz:(a.z>.5?vP.xy:vP.zy);vec2 g=abs(fract(uv*7.0)-.5);float grid=smoothstep(.455,.475,max(g.x,g.y));vec2 id=floor(uv*7.0);float cell=hash(vec3(id,3.0));base*=.75+.6*cell;base=mix(base,vec3(.42,.42,.40),grid*.8);metal=mix(.35,.8,grid);rough=.16+.12*cell+uWear*.12*fine;",
        "}else if(kind<4.5){float crease=abs(noise(vP*6.0)-.5)+abs(noise(vP*13.0+5.0)-.5)*.4;height=crease*1.5;base=mix(base,base*vec3(.62,.50,.42),uWear*broad*.8);rough=.34+.2*fine;",
        "}else{glow=vC*1.25;}",
        "if(vac>.5&&kind<4.5&&kind!=2.0){float pit=smoothstep(.86,.93,noise(vP*47.0))*uWear;base=mix(base,base*.24,pit*.75);height-=pit*.7;}",
        "float dust=uWear*(up*.55+low*.45)*smoothstep(.30,.72,broad*.7+fine*.45);if(kind<4.5){vec3 soil=mix(vec3(.17,.135,.095),vec3(.24,.235,.225),vac);float amount=kind>2.5?.25:.62;if(vac>.5)amount*=uRegolith>.5?1.0:0.0;base=mix(base,soil,dust*amount);rough=mix(rough,.95,dust*amount);metal*=1.0-dust*amount;}",
        "\n#ifdef GL_OES_standard_derivatives\n",
        "vec3 dx=dFdx(vW),dy=dFdy(vW),r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 grad=sign(det)*(dFdx(height)*r1+dFdy(height)*r2);N=normalize(abs(det)*N-clamp(.0075,0.0,1.0)*grad);if(dot(N,V)<0.0)N=normalize(N-V*dot(N,V)*1.05);",
        "\n#endif\n",
        "rough=clamp(rough,.1,1.0);vec3 key=normalize(vec3(.42,1.0,.30));",
        "vec3 c=light(N,V,key,vec3(3.5,3.25,2.85)*mix(1.0,1.18,vac),base,metal,rough)+light(N,V,normalize(vec3(-.7,.28,.75)),vec3(.62,.82,.90)*mix(1.0,.7,vac),base,metal,rough)+light(N,V,normalize(vec3(-.35,.35,-.9)),vec3(.50,.90,.72)*.6,base,metal,rough);",
        "vec3 F0=mix(vec3(.04),base,metal);float fres=pow(1.0-max(dot(N,V),0.0),5.0);float ao=mix(.55,1.0,smoothstep(-.2,.7,vW.y))*(.82+.18*smoothstep(0.0,.05,vE));",
        "c+=(base*(1.0-metal)*mix(vec3(.10,.11,.10),vec3(.27,.31,.31)*mix(1.0,.55,vac),N.y*.5+.5)+env(reflect(-V,N),rough,vac)*(F0+(max(vec3(1.0-rough),F0)-F0)*fres)*.85)*ao+glow;",
        "c+=vec3(.95,.62,.16)*uSel*(.05+.75*pow(1.0-max(dot(N,V),0.0),2.5));",
        "c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.0,1.0),vec3(.4545)),1.0);}"
    ].join("\n");

    function createGl(canvas, geometry, model, small) {
        var gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" });
        if (!gl) return null;
        gl.getExtension("OES_standard_derivatives");
        function shader(type, source) {
            var s = gl.createShader(type);
            gl.shaderSource(s, source); gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) || "Shader failed");
            return s;
        }
        var program = gl.createProgram();
        gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
        gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT.replace("OCTAVES", small ? "3" : "4")));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(program) || "Link failed");
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, geometry.data, gl.STATIC_DRAW);
        [["aP", 3, 0], ["aN", 3, 3], ["aE", 1, 6], ["aC", 3, 7], ["aM", 4, 10]].forEach(function (a) {
            var at = gl.getAttribLocation(program, a[0]);
            if (at < 0) return;
            gl.enableVertexAttribArray(at);
            gl.vertexAttribPointer(at, a[1], gl.FLOAT, false, STRIDE * 4, a[2] * 4);
        });
        var u = {};
        ["uVP", "uOff", "uMode", "uEye", "uWear", "uSel", "uBlue", "uRadius", "uRegolith"].forEach(function (n) { u[n] = gl.getUniformLocation(program, n); });
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        return function (cam, state) {
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.uniformMatrix4fv(u.uVP, false, cam.matrix);
            gl.uniform3fv(u.uEye, cam.eye);
            gl.uniform1f(u.uWear, state.wear);
            gl.uniform1f(u.uBlue, state.blueprint ? 1 : 0);
            gl.uniform1f(u.uRadius, model.floor.radius);
            gl.uniform1f(u.uRegolith, model.floor.kind === "regolith" ? 1 : 0);
            function draw(range, mode, offset, selected) {
                gl.uniform1f(u.uMode, mode);
                gl.uniform3fv(u.uOff, offset);
                gl.uniform1f(u.uSel, selected);
                gl.drawArrays(gl.TRIANGLES, range.start, range.count);
            }
            var offsets = geometry.parts.map(function (p) { return p.explode.map(function (v) { return v * state.explode; }); });
            geometry.parts.forEach(function (p, i) { draw(p, 0, offsets[i], p.id === state.selected ? 1 : p.id === state.hover ? 0.55 : 0); });
            if (cam.eye[1] > 0) {
                geometry.parts.forEach(function (p, i) { draw(p, 1, offsets[i], 0); });
                draw(geometry.floor, 2, [0, 0, 0], 0);
            }
            if (state.overlay) {
                gl.depthMask(false);
                draw(geometry.overlay, 3, [0, 0, 0], 0);
                gl.depthMask(true);
            }
        };
    }

    function create2d(canvas, geometry) {
        var context = canvas.getContext("2d");
        if (!context) return null;
        var d = geometry.data, sun = norm([0.42, 1, 0.55]);
        return function (cam, state) {
            var W = canvas.width, H = canvas.height, faces = [];
            context.clearRect(0, 0, W, H);
            function collect(range, offset, selected, alpha) {
                for (var i = range.start; i < range.start + range.count; i += 3) {
                    var pts = [], depth = 0;
                    for (var k = 0; k < 3; k++) {
                        var o = (i + k) * STRIDE, p = project(cam, [d[o] + offset[0], d[o + 1] + offset[1], d[o + 2] + offset[2]]);
                        pts.push((p[0] + 1) * W / 2, (1 - p[1]) * H / 2);
                        depth += p[2];
                    }
                    var b = i * STRIDE, n = [d[b + 3], d[b + 4], d[b + 5]];
                    var lit = state.blueprint ? 0.5 : 0.35 + 0.75 * Math.max(0, dot(n, sun)) + 0.12 * Math.abs(n[0]);
                    var colour = state.blueprint ? [0.03, 0.16, 0.11] : [d[b + 7], d[b + 8], d[b + 9]];
                    faces.push({ pts: pts, depth: depth, alpha: alpha, fill: "rgb(" + colour.map(function (c, j) { return Math.round(255 * Math.pow(clamp(c * lit + (selected ? [0.28, 0.18, 0.04][j] : 0), 0, 1), 0.4545)); }).join(",") + ")" });
                }
            }
            geometry.parts.forEach(function (p) { collect(p, p.explode.map(function (v) { return v * state.explode; }), p.id === state.selected, 1); });
            if (state.overlay) collect(geometry.overlay, [0, 0, 0], false, 0.16);
            faces.sort(function (a, b) { return b.depth - a.depth; });
            faces.forEach(function (f) {
                context.globalAlpha = f.alpha;
                context.fillStyle = context.strokeStyle = f.fill;
                context.beginPath();
                context.moveTo(f.pts[0], f.pts[1]); context.lineTo(f.pts[2], f.pts[3]); context.lineTo(f.pts[4], f.pts[5]);
                context.closePath(); context.fill();
                if (f.alpha === 1) context.stroke();
            });
            context.globalAlpha = 1;
        };
    }

    /* ---------- Viewer ---------- */
    function mount(root) {
        var library = scope.PCS_MODELS, model = library.models[root.dataset.model3d];
        var stage = root.querySelector("[data-m3d-stage]");
        if (!model || !stage) return;
        var small = window.matchMedia("(max-width: 700px), (pointer: coarse)").matches;
        var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        var home = model.view;
        var state = { yaw: home.yaw, pitch: home.pitch, zoom: 1, wear: 0.7, explode: 0, blueprint: false, overlay: false, spin: false, selected: null, hover: null };
        var parts = Array.from(root.querySelectorAll("details[data-part]"));

        stage.innerHTML = '<div class="m3d-frame"><canvas tabindex="0" role="application" aria-roledescription="3D model"></canvas><div class="m3d-callout" aria-hidden="true" hidden></div><p class="m3d-badge" aria-hidden="true">Concept model · not to scale</p></div>' +
            '<div class="m3d-toolbar"><div class="m3d-buttons" role="group" aria-label="Camera"><button type="button" class="hx-btn" data-m3d="iso">Iso</button><button type="button" class="hx-btn" data-m3d="front">Front</button><button type="button" class="hx-btn" data-m3d="side">Side</button><button type="button" class="hx-btn" data-m3d="top">Top</button><button type="button" class="hx-btn" data-m3d="in" aria-label="Zoom in">+</button><button type="button" class="hx-btn" data-m3d="out" aria-label="Zoom out">−</button><button type="button" class="hx-btn" data-m3d="spin" aria-pressed="false">Rotate</button></div>' +
            '<div class="m3d-buttons" role="group" aria-label="Display"><button type="button" class="hx-btn" data-m3d="blueprint" aria-pressed="false">Blueprint</button><button type="button" class="hx-btn" data-m3d="overlay" aria-pressed="false"></button><button type="button" class="hx-btn" data-m3d="reset">Reset</button></div>' +
            '<label class="m3d-range">Wear <input type="range" min="0" max="100" data-m3d-range="wear"></label><label class="m3d-range">Explode <input type="range" min="0" max="100" data-m3d-range="explode"></label></div>' +
            '<p class="m3d-help"></p>';
        var canvas = stage.querySelector("canvas"), callout = stage.querySelector(".m3d-callout"), help = stage.querySelector(".m3d-help");
        var button = function (name) { return stage.querySelector('[data-m3d="' + name + '"]'); };
        var ranges = { wear: stage.querySelector('[data-m3d-range="wear"]'), explode: stage.querySelector('[data-m3d-range="explode"]') };
        help.id = root.dataset.model3d + "-model-help";
        help.textContent = "Drag to orbit, or focus the model and use the arrow keys, + and −. Select a part here or in the list. Ctrl + scroll zooms.";
        canvas.setAttribute("aria-label", model.title.split(" // ")[1] + ", conceptual 3D model");
        canvas.setAttribute("aria-describedby", help.id);
        button("overlay").textContent = model.overlay.label;
        button("spin").hidden = reduced.matches;
        root.classList.add("m3d-ready");

        var geometry, render, cam, frame = 0, visible = false, tween = null, last = 0;

        function start() {
            geometry = buildGeometry(model, library.materials);
            try { render = createGl(canvas, geometry, model, small); } catch (error) { render = null; useFreshCanvas(); }
            if (!render) {
                render = create2d(canvas, geometry);
                root.classList.add("m3d-basic");
                help.textContent = render
                    ? "WebGL is unavailable, so this is a simplified drawing without surface wear. " + help.textContent
                    : "This browser cannot draw the model. The part list has the same information.";
                ranges.wear.disabled = true;
            }
        }
        // A canvas that has already handed out a WebGL context cannot provide a 2D one.
        function useFreshCanvas() {
            var copy = canvas.cloneNode(false);
            canvas.replaceWith(copy);
            canvas = copy;
            bindCanvas();
        }

        function draw(now) {
            frame = 0;
            if (!visible) return;
            if (!render) { if (geometry) return; start(); if (!render) return; }
            if (tween) {
                var t = clamp((now - tween.start) / 450, 0, 1), e = t * t * (3 - 2 * t);
                Object.keys(tween.to).forEach(function (k) { state[k] = tween.from[k] + (tween.to[k] - tween.from[k]) * e; });
                if (t === 1) tween = null;
                sync();
            }
            if (state.spin) { state.yaw += Math.min(60, now - (last || now)) * 0.012; }
            last = now;
            // Slight supersampling on standard displays keeps the derivative-based wear detail from looking blocky.
            var ratio = small ? Math.min(window.devicePixelRatio || 1, 1.25) : clamp(window.devicePixelRatio || 1, 1.5, 1.75);
            var width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio);
            if (!width || !height) return;
            if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
            cam = camera({ yaw: state.yaw, pitch: state.pitch, dist: home.dist / state.zoom, target: home.target }, width / height, state.explode);
            render(cam, state);
            placeCallout();
            if (tween || state.spin) invalidate();
        }
        function invalidate() { if (!frame && visible) frame = requestAnimationFrame(draw); }
        function go(to) {
            if (reduced.matches) { Object.assign(state, to); tween = null; sync(); }
            else {
                var from = {};
                Object.keys(to).forEach(function (k) { from[k] = state[k]; });
                tween = { start: performance.now(), from: from, to: to };
            }
            invalidate();
        }
        function sync() {
            ranges.wear.value = Math.round(state.wear * 100);
            ranges.explode.value = Math.round(state.explode * 100);
            ["blueprint", "overlay", "spin"].forEach(function (k) { button(k).setAttribute("aria-pressed", String(state[k])); });
        }
        function placeCallout() {
            var id = state.hover || state.selected, index = model.parts.findIndex(function (p) { return p.id === id; });
            callout.hidden = index < 0;
            if (index < 0) return;
            var g = geometry.parts[index], p = project(cam, g.top.map(function (v, i) { return v + g.explode[i] * state.explode; }));
            callout.textContent = String(index + 1).padStart(2, "0") + " " + model.parts[index].label;
            var half = callout.offsetWidth / 2 + 6;
            callout.style.left = clamp((p[0] + 1) / 2 * canvas.clientWidth, half, Math.max(half, canvas.clientWidth - half)) + "px";
            callout.style.top = clamp((1 - p[1]) / 2 * canvas.clientHeight, 44, canvas.clientHeight - 12) + "px";
        }
        function select(id) {
            state.selected = id;
            parts.forEach(function (d) { d.open = d.dataset.part === id; });
            invalidate();
        }
        parts.forEach(function (d) {
            d.open = false;
            d.addEventListener("toggle", function () {
                if (d.open && state.selected !== d.dataset.part) select(d.dataset.part);
                else if (!d.open && state.selected === d.dataset.part) select(null);
            });
            d.addEventListener("pointerenter", function () { state.hover = d.dataset.part; invalidate(); });
            d.addEventListener("pointerleave", function () { state.hover = null; invalidate(); });
        });

        function bindCanvas() {
            var drag = null, hoverAt = 0;
            function at(event) {
                var box = canvas.getBoundingClientRect();
                return cam && pick(geometry, cam, (event.clientX - box.left) / box.width * 2 - 1, 1 - (event.clientY - box.top) / box.height * 2, state.explode);
            }
            canvas.addEventListener("pointerdown", function (event) {
                if (!event.isPrimary || event.button !== 0) return;
                drag = { x: event.clientX, y: event.clientY, yaw: state.yaw, pitch: state.pitch, moved: false };
                canvas.setPointerCapture(event.pointerId);
            });
            canvas.addEventListener("pointermove", function (event) {
                if (!drag) {
                    if (event.pointerType !== "mouse" || event.timeStamp - hoverAt < 60) return;
                    hoverAt = event.timeStamp;
                    var over = at(event);
                    canvas.style.cursor = over ? "pointer" : "grab";
                    if (over !== state.hover) { state.hover = over; invalidate(); }
                    return;
                }
                var dx = event.clientX - drag.x, dy = event.clientY - drag.y;
                if (!drag.moved && Math.hypot(dx, dy) < 5) return;
                drag.moved = true; tween = null; state.spin = false; state.hover = null; sync();
                state.yaw = drag.yaw - dx * 0.45;
                state.pitch = clamp(drag.pitch + dy * 0.3, 2, 88);
                invalidate();
            });
            canvas.addEventListener("pointerup", function (event) {
                if (drag && !drag.moved) select(at(event) || null);
                drag = null;
            });
            canvas.addEventListener("pointercancel", function () { drag = null; });
            canvas.addEventListener("pointerleave", function () { state.hover = null; invalidate(); });
            canvas.addEventListener("wheel", function (event) {
                if (!event.ctrlKey) return;
                event.preventDefault();
                state.zoom = clamp(state.zoom * Math.exp(-event.deltaY * 0.002), 0.6, 3);
                invalidate();
            }, { passive: false });
            canvas.addEventListener("keydown", function (event) {
                var move = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[event.key];
                if (event.ctrlKey || event.metaKey || event.altKey) return;
                if (move) { state.yaw += move[0]; state.pitch = clamp(state.pitch + move[1], 2, 88); }
                else if (event.key === "+" || event.key === "=") state.zoom = clamp(state.zoom * 1.15, 0.6, 3);
                else if (event.key === "-") state.zoom = clamp(state.zoom / 1.15, 0.6, 3);
                else return;
                event.preventDefault();
                tween = null;
                invalidate();
            });
            canvas.addEventListener("webglcontextlost", function (event) { event.preventDefault(); render = null; });
            canvas.addEventListener("webglcontextrestored", function () { geometry = null; invalidate(); });
        }
        bindCanvas();

        stage.addEventListener("click", function (event) {
            var target = event.target.closest("[data-m3d]");
            if (!target) return;
            var action = target.dataset.m3d;
            if (action === "iso") go({ yaw: home.yaw, pitch: home.pitch });
            else if (action === "front") go({ yaw: 0, pitch: 6 });
            else if (action === "side") go({ yaw: 90, pitch: 6 });
            else if (action === "top") go({ yaw: 0, pitch: 88 });
            else if (action === "in" || action === "out") go({ zoom: clamp(state.zoom * (action === "in" ? 1.25 : 0.8), 0.6, 3) });
            else if (action === "reset") {
                state.blueprint = state.overlay = state.spin = false;
                select(null);
                go({ yaw: home.yaw, pitch: home.pitch, zoom: 1, wear: 0.7, explode: 0 });
            } else { state[action] = !state[action]; last = 0; }
            sync();
            invalidate();
        });
        Object.keys(ranges).forEach(function (key) {
            ranges[key].addEventListener("input", function () { tween = null; state[key] = ranges[key].value / 100; invalidate(); });
        });
        reduced.addEventListener("change", function () { button("spin").hidden = reduced.matches; if (reduced.matches) { state.spin = false; sync(); } });

        sync();
        new IntersectionObserver(function (entries) { visible = entries[entries.length - 1].isIntersecting; last = 0; invalidate(); }, { rootMargin: "120px" }).observe(stage);
        new ResizeObserver(invalidate).observe(stage);
    }

    scope.PCSModel3D = { buildGeometry: buildGeometry, camera: camera, project: project, pick: pick, stride: STRIDE };
    if (typeof document === "undefined") return;
    document.querySelectorAll("[data-model3d]").forEach(mount);
})(typeof window === "undefined" ? globalThis : window);
