(function () {
  'use strict';

  window.BogartTimeline = window.BogartTimeline || {};

  var canvasEl = null;
  var stageEl = null;
  var ctx = null;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var stars = [];
  var bokeh = [];
  var lastState = null;
  var lastMetrics = null;
  var rafId = null;
  var needsRender = false;
  var needsResize = true;
  var reducedMotion = false;
  var resizeObserver = null;
  var visibilityBound = false;
  var windowResizeBound = false;
  var reducedMotionMq = null;
  var reducedMotionHandler = null;
  var TRANSITION_HALF_PX = 130;

  function seededRandom(seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function clamp01(v) {
    return v <= 0 ? 0 : (v >= 1 ? 1 : v);
  }

  function smoothstep(t) {
    var c = clamp01(t);
    return c * c * (3 - 2 * c);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpRgba(r1, g1, b1, a1, r2, g2, b2, a2, t) {
    var c = clamp01(t);
    return 'rgba(' +
      Math.round(lerp(r1, r2, c)) + ',' +
      Math.round(lerp(g1, g2, c)) + ',' +
      Math.round(lerp(b1, b2, c)) + ',' +
      lerp(a1, a2, c).toFixed(3) + ')';
  }

  function getColorStart() {
    var data = window.BogartTimeline.DATA || {};
    var meta = data.meta || {};
    return typeof meta.colorEraStartDecimal === 'number' ? meta.colorEraStartDecimal : 1951.98;
  }

  function getColorBlend(x, xColor) {
    return smoothstep((x - (xColor - TRANSITION_HALF_PX)) / (TRANSITION_HALF_PX * 2));
  }

  function buildParticles() {
    stars = [];
    for (var i = 0; i < 135; i++) {
      stars.push({
        x: seededRandom(i * 3.1 + 1),
        y: seededRandom(i * 5.7 + 2) * 0.78,
        r: 0.55 + seededRandom(i * 7.3 + 3) * 1.45,
        alpha: 0.22 + seededRandom(i * 11.9 + 4) * 0.58,
        speed: 0.6 + seededRandom(i * 13.1 + 5) * 1.8,
        phase: seededRandom(i * 17.7 + 6) * Math.PI * 2,
        warm: seededRandom(i * 19.3 + 7) > 0.74
      });
    }

    bokeh = [];
    for (var j = 0; j < 20; j++) {
      bokeh.push({
        x: seededRandom(j * 23.1 + 100),
        y: seededRandom(j * 29.7 + 200) * 0.85,
        r: 16 + seededRandom(j * 31.3 + 300) * 52,
        alpha: 0.02 + seededRandom(j * 37.9 + 400) * 0.04,
        hue: seededRandom(j * 41.1 + 500)
      });
    }
  }

  function resize() {
    if (!canvasEl || !stageEl) return false;
    var rect = stageEl.getBoundingClientRect();
    var nextW = Math.round(rect.width);
    var nextH = Math.round(rect.height);
    if (nextW <= 0 || nextH <= 0) {
      needsResize = true;
      return false;
    }

    var nextDpr = Math.min(2, window.devicePixelRatio || 1);
    needsResize = false;

    if (nextW === width && nextH === height && nextDpr === dpr) return true;

    width = nextW;
    height = nextH;
    dpr = nextDpr;
    canvasEl.width = Math.round(width * dpr);
    canvasEl.height = Math.round(height * dpr);
    return true;
  }

  function drawAtmosphere(timeSec, xColor) {
    var centerBlend = getColorBlend(width * 0.5, xColor);

    // Soft ambient nebula haze blending smoothly from silver-screen monochrome to plum-Technicolor
    var mainGlow = ctx.createRadialGradient(
      width * 0.5, height * 0.34, width * 0.04,
      width * 0.5, height * 0.42, Math.max(width, height) * 0.65
    );
    mainGlow.addColorStop(0, lerpRgba(98, 98, 108, 0.20, 128, 48, 114, 0.26, centerBlend));
    mainGlow.addColorStop(0.45, lerpRgba(44, 44, 50, 0.14, 62, 22, 68, 0.16, centerBlend));
    mainGlow.addColorStop(1, 'rgba(12, 10, 16, 0)');
    ctx.fillStyle = mainGlow;
    ctx.fillRect(0, 0, width, height);

    // Subtle right-side Technicolor bloom anchored beyond xColor when visible
    if (xColor < width + 240) {
      var bloomX = Math.max(xColor + 120, width * 0.85);
      var techBloom = ctx.createRadialGradient(
        bloomX, height * 0.36, 20,
        bloomX, height * 0.4, Math.max(width, height) * 0.48
      );
      techBloom.addColorStop(0, 'rgba(196, 78, 146, 0.16)');
      techBloom.addColorStop(0.55, 'rgba(56, 152, 168, 0.08)');
      techBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = techBloom;
      ctx.fillRect(0, 0, width, height);
    }

    // Subtle vintage silver-screen spotlight cone from top center
    var cone = ctx.createLinearGradient(width * 0.5, 0, width * 0.5, height * 0.85);
    cone.addColorStop(0, lerpRgba(236, 236, 242, 0.08, 242, 209, 121, 0.09, centerBlend));
    cone.addColorStop(0.55, lerpRgba(210, 210, 218, 0.025, 229, 185, 92, 0.028, centerBlend));
    cone.addColorStop(1, 'rgba(229, 185, 92, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(width * 0.34, 0);
    ctx.lineTo(width * 0.66, 0);
    ctx.lineTo(width * 0.90, height * 0.9);
    ctx.lineTo(width * 0.10, height * 0.9);
    ctx.closePath();
    ctx.fill();

    // Soft dust bokeh (monochrome left of xColor, Technicolor right of xColor)
    for (var i = 0; i < bokeh.length; i++) {
      var b = bokeh[i];
      var bx = b.x * width + (reducedMotion ? 0 : Math.sin(timeSec * 0.12 + i) * 14);
      var by = b.y * height + (reducedMotion ? 0 : Math.cos(timeSec * 0.09 + i * 1.4) * 8);
      var cb = getColorBlend(bx, xColor);
      var bg = ctx.createRadialGradient(bx, by, 0, bx, by, b.r);
      if (b.hue > 0.65) {
        bg.addColorStop(0, lerpRgba(218, 218, 224, b.alpha, 229, 185, 92, b.alpha * 1.25, cb));
      } else if (b.hue > 0.3) {
        bg.addColorStop(0, lerpRgba(188, 188, 196, b.alpha, 196, 98, 186, b.alpha * 1.2, cb));
      } else {
        bg.addColorStop(0, lerpRgba(170, 170, 180, b.alpha * 0.85, 84, 158, 196, b.alpha * 1.15, cb));
      }
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Twinkling stars (pure silver-white left of xColor, warm gold tint right of xColor)
    for (var s = 0; s < stars.length; s++) {
      var st = stars[s];
      var twinkle = reducedMotion ? 1 : (0.62 + 0.38 * Math.sin(timeSec * st.speed + st.phase));
      var a = st.alpha * twinkle;
      var sx = st.x * width;
      var sy = st.y * height;
      var sb = getColorBlend(sx, xColor);
      ctx.fillStyle = st.warm
        ? lerpRgba(238, 238, 242, a, 255, 232, 178, a, sb)
        : lerpRgba(228, 228, 234, a, 244, 236, 255, a, sb);
      ctx.beginPath();
      ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawColorTransitionSeam(metrics, xColor) {
    if (xColor < -120 || xColor > width + 120) return;
    var rulerH = metrics.rulerHeight || 52;
    var horizonY = metrics.horizonY || Math.round(height * 0.78);

    ctx.save();
    // Soft luminous feathered band where monochrome blooms into Technicolor
    var band = ctx.createLinearGradient(xColor - 90, 0, xColor + 90, 0);
    band.addColorStop(0, 'rgba(255, 255, 255, 0)');
    band.addColorStop(0.5, 'rgba(242, 209, 121, 0.09)');
    band.addColorStop(0.75, 'rgba(196, 78, 146, 0.08)');
    band.addColorStop(1, 'rgba(56, 152, 168, 0)');
    ctx.fillStyle = band;
    ctx.fillRect(xColor - 90, rulerH, 180, height - rulerH);

    // Delicate vertical shimmer hairline marking 1951.98
    var lineGrad = ctx.createLinearGradient(0, rulerH, 0, horizonY + 30);
    lineGrad.addColorStop(0, 'rgba(242, 209, 121, 0.75)');
    lineGrad.addColorStop(0.45, 'rgba(196, 78, 146, 0.48)');
    lineGrad.addColorStop(0.85, 'rgba(56, 152, 168, 0.35)');
    lineGrad.addColorStop(1, 'rgba(56, 152, 168, 0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(Math.round(xColor) + 0.5, rulerH);
    ctx.lineTo(Math.round(xColor) + 0.5, horizonY + 30);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawYearGrid(metrics, xColor) {
    var data = window.BogartTimeline.DATA || {};
    var meta = data.meta || {};
    var startY = (meta.startYear || 1899) - 1;
    var endY = (meta.endYear || 1957) + 1;
    var ppy = metrics.effectivePixelsPerYear || 260;
    var rulerH = metrics.rulerHeight || 52;
    var floorY = metrics.horizonY || Math.round(height * 0.78);

    ctx.save();
    for (var y = startY; y <= endY; y++) {
      var x = metrics.yearToX(y);
      if (x < -2 || x > width + 2) continue;

      var isDecade = y % 10 === 0;
      var isMid = y % 5 === 0;
      if (!isDecade && !isMid && ppy < 52) continue;

      var cb = getColorBlend(x, xColor);
      ctx.beginPath();
      ctx.moveTo(Math.round(x) + 0.5, rulerH);
      ctx.lineTo(Math.round(x) + 0.5, floorY);

      if (isDecade) {
        ctx.strokeStyle = lerpRgba(235, 235, 240, 0.14, 242, 224, 250, 0.18, cb);
        ctx.lineWidth = 1.1;
      } else if (isMid) {
        ctx.strokeStyle = lerpRgba(225, 225, 232, 0.08, 228, 200, 240, 0.10, cb);
        ctx.lineWidth = 1;
      } else {
        ctx.strokeStyle = lerpRgba(220, 220, 226, 0.04, 220, 190, 235, 0.055, cb);
        ctx.lineWidth = 1;
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function addHorizontalSplitStops(grad, xColor, stopLeft, stopRight) {
    var leftT = clamp01((xColor - TRANSITION_HALF_PX) / Math.max(1, width));
    var rightT = clamp01((xColor + TRANSITION_HALF_PX) / Math.max(1, width));
    if (leftT >= 1) {
      grad.addColorStop(0, stopLeft);
      grad.addColorStop(1, stopLeft);
    } else if (rightT <= 0) {
      grad.addColorStop(0, stopRight);
      grad.addColorStop(1, stopRight);
    } else {
      grad.addColorStop(0, stopLeft);
      grad.addColorStop(leftT, stopLeft);
      grad.addColorStop(rightT, stopRight);
      grad.addColorStop(1, stopRight);
    }
  }

  function drawPerspectiveFloor(metrics, xColor) {
    var horizonY = metrics.horizonY || Math.round(height * 0.78);
    var floorH = Math.max(40, height - horizonY);
    var vanishX = width * 0.5;
    var vanishY = horizonY - Math.max(120, height * 0.34);

    // Base monochrome silver-screen floor gradient fading down to scrubber edge
    var bwFloorGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    bwFloorGrad.addColorStop(0, 'rgba(38, 38, 44, 0.42)');
    bwFloorGrad.addColorStop(0.28, 'rgba(22, 22, 26, 0.54)');
    bwFloorGrad.addColorStop(1, 'rgba(10, 10, 13, 0.84)');
    ctx.fillStyle = bwFloorGrad;
    ctx.fillRect(0, horizonY, width, floorH);

    // Color-era plum/Technicolor floor overlay blended smoothly across xColor
    if (xColor < width + TRANSITION_HALF_PX) {
      ctx.save();
      var colorStartX = Math.max(0, xColor - TRANSITION_HALF_PX);
      ctx.beginPath();
      ctx.rect(colorStartX, horizonY, width - colorStartX, floorH);
      ctx.clip();

      var cFloor = ctx.createLinearGradient(0, horizonY, 0, height);
      cFloor.addColorStop(0, 'rgba(84, 30, 82, 0.56)');
      cFloor.addColorStop(0.32, 'rgba(46, 18, 52, 0.64)');
      cFloor.addColorStop(1, 'rgba(16, 8, 22, 0.86)');
      ctx.fillStyle = cFloor;

      // Soft left mask via horizontal alpha gradient when seam is inside viewport
      if (xColor - TRANSITION_HALF_PX > 0) {
        ctx.globalAlpha = 1;
        var maskW = Math.min(width - colorStartX, TRANSITION_HALF_PX * 2);
        ctx.fillRect(colorStartX + maskW, horizonY, Math.max(0, width - (colorStartX + maskW)), floorH);
        var fadeSteps = 12;
        var stepW = maskW / fadeSteps;
        for (var fs = 0; fs < fadeSteps; fs++) {
          ctx.globalAlpha = smoothstep((fs + 0.5) / fadeSteps);
          ctx.fillRect(colorStartX + fs * stepW, horizonY, stepW + 0.5, floorH);
        }
      } else {
        ctx.fillRect(colorStartX, horizonY, width - colorStartX, floorH);
      }
      ctx.restore();
    }

    // Crisp luminous horizon baseline
    var hLineGrad = ctx.createLinearGradient(0, 0, width, 0);
    hLineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.02)');
    hLineGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.30)');
    hLineGrad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
    ctx.strokeStyle = hLineGrad;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 0.5);
    ctx.lineTo(width, horizonY + 0.5);
    ctx.stroke();

    // Horizontal receding crossbars blending monochrome -> plum
    ctx.save();
    var rows = 6;
    for (var r = 1; r <= rows; r++) {
      var t = r / rows;
      var eased = t * t;
      var ry = horizonY + eased * floorH;
      var alpha = 0.06 + eased * 0.14;
      var rowGrad = ctx.createLinearGradient(0, 0, width, 0);
      addHorizontalSplitStops(
        rowGrad,
        xColor,
        'rgba(208, 208, 216, ' + alpha.toFixed(3) + ')',
        'rgba(232, 186, 238, ' + (alpha * 1.15).toFixed(3) + ')'
      );
      ctx.strokeStyle = rowGrad;
      ctx.lineWidth = 0.8 + eased * 0.4;
      ctx.beginPath();
      ctx.moveTo(0, Math.round(ry) + 0.5);
      ctx.lineTo(width, Math.round(ry) + 0.5);
      ctx.stroke();
    }

    // Diverging vertical perspective rays anchored to timeline years
    var data = window.BogartTimeline.DATA || {};
    var meta = data.meta || {};
    var startY = (meta.startYear || 1899) - 2;
    var endY = (meta.endYear || 1957) + 2;
    var step = (metrics.effectivePixelsPerYear || 260) < 62 ? 2 : 1;

    for (var y = startY; y <= endY; y += step) {
      var topX = metrics.yearToX(y);
      if (topX < -160 || topX > width + 160) continue;

      var dx = topX - vanishX;
      var dy = horizonY - vanishY;
      var scale = (height - vanishY) / Math.max(1, dy);
      var botX = vanishX + dx * scale;
      var rb = getColorBlend((topX + botX) * 0.5, xColor);

      var isDecade = y % 10 === 0;
      var isMid = y % 5 === 0;
      if (isDecade) {
        ctx.strokeStyle = lerpRgba(226, 226, 232, 0.25, 246, 220, 250, 0.30, rb);
        ctx.lineWidth = 1.15;
      } else if (isMid) {
        ctx.strokeStyle = lerpRgba(205, 205, 212, 0.14, 224, 186, 238, 0.18, rb);
        ctx.lineWidth = 0.9;
      } else {
        ctx.strokeStyle = lerpRgba(190, 190, 198, 0.08, 208, 162, 226, 0.11, rb);
        ctx.lineWidth = 0.75;
      }

      ctx.beginPath();
      ctx.moveTo(topX, horizonY);
      ctx.lineTo(botX, height);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSignatureSpotlights(metrics, xColor) {
    var spots = metrics.signatureSpots;
    if (!Array.isArray(spots) || spots.length === 0) return;

    var horizonY = metrics.horizonY || Math.round(height * 0.78);
    ctx.save();
    for (var i = 0; i < spots.length; i++) {
      var sp = spots[i];
      if (sp.x < -200 || sp.x > width + 200) continue;

      var cb = getColorBlend(sp.x, xColor);
      var rx = sp.radius || 110;

      // Silver-white halo in monochrome era, warm golden halo in color era
      var halo = ctx.createRadialGradient(sp.x, sp.y, 12, sp.x, sp.y, rx * 1.25);
      halo.addColorStop(0, lerpRgba(236, 236, 242, 0.14, 242, 209, 121, 0.22, cb));
      halo.addColorStop(0.55, lerpRgba(198, 198, 206, 0.04, 229, 185, 92, 0.07, cb));
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, rx * 1.25, 0, Math.PI * 2);
      ctx.fill();

      // Floor pool on the timeline baseline
      ctx.save();
      ctx.translate(sp.x, horizonY + 8);
      ctx.scale(1.6, 0.32);
      var pool = ctx.createRadialGradient(0, 0, 2, 0, 0, 48);
      pool.addColorStop(0, lerpRgba(236, 236, 242, 0.28, 242, 209, 121, 0.40, cb));
      pool.addColorStop(0.6, lerpRgba(196, 196, 204, 0.08, 229, 185, 92, 0.12, cb));
      pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  var ERA_MOTIFS = [
    { id: 'flight', min: 1899,   max: 1913.5, center: 1906 },
    { id: 'rev',    min: 1913.5, max: 1919.8, center: 1917 },
    { id: 'deco',   min: 1919.8, max: 1929.2, center: 1924.5 },
    { id: 'dep',    min: 1929.2, max: 1939.1, center: 1934 },
    { id: 'ww2',    min: 1939.1, max: 1945.8, center: 1942.5 },
    { id: 'noir',   min: 1945.8, max: 1949.8, center: 1947.8 },
    { id: 'color',  min: 1949.8, max: 1954.9, center: 1952.3 },
    { id: 'space',  min: 1954.9, max: 1958,   center: 1956.2 }
  ];

  function getEraWeight(year, era) {
    var fade = 1.8;
    if (year < era.min - fade || year > era.max + fade) return 0;
    var inW = era.id === 'flight' ? 1 : smoothstep((year - (era.min - fade)) / (fade * 2));
    var outW = era.id === 'space' ? 1 : (1 - smoothstep((year - (era.max - fade)) / (fade * 2)));
    return inW * outW;
  }

  function clampRange(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function drawMotifFlight(alpha, t, skyH, px) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, 0);
    ctx.strokeStyle = '#e8ecf4';
    ctx.lineWidth = 1.15;

    // Drafting / aeronautical compass arcs
    for (var i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(width * 0.20, skyH * 1.08, 120 + i * 74, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }

    // Subtle Wright-style biplane silhouette gliding across the sky
    var bx = reducedMotion ? width * 0.54 : (((t * 14) % (width + 260)) - 130);
    var by = skyH * 0.32 + (reducedMotion ? 0 : Math.sin(t * 0.55) * 6);
    ctx.fillStyle = '#eef2fa';
    ctx.fillRect(bx - 36, by - 10, 72, 3.2);
    ctx.fillRect(bx - 28, by + 5, 56, 2.8);
    ctx.fillRect(bx - 12, by - 8, 2.2, 14);
    ctx.fillRect(bx + 10, by - 8, 2.2, 14);
    ctx.beginPath();
    ctx.moveTo(bx - 42, by + 1.5);
    ctx.lineTo(bx + 32, by - 1);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  function drawMotifRevolution(alpha, t, skyH, px) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, 0);
    var cx = width * 0.68;
    var cy = skyH * 0.72;

    // Constructivist 1917 diagonal light wedge
    var wedge = ctx.createLinearGradient(cx, cy, width * 0.08, 0);
    wedge.addColorStop(0, 'rgba(240, 242, 248, 0.85)');
    wedge.addColorStop(1, 'rgba(240, 242, 248, 0)');
    ctx.fillStyle = wedge;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(width * 0.14, 0);
    ctx.lineTo(width * 0.44, 0);
    ctx.closePath();
    ctx.fill();

    // Fine geometric Constructivist ring & 5 rays
    ctx.strokeStyle = 'rgba(245, 245, 250, 0.82)';
    ctx.lineWidth = 1.2;
    var ringR = 58 + (reducedMotion ? 0 : Math.sin(t * 0.38) * 4);
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.stroke();

    var baseRot = reducedMotion ? 0 : t * 0.02;
    for (var i = 0; i < 5; i++) {
      var ang = -Math.PI / 2 + (i * Math.PI * 2) / 5 + baseRot;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 24, cy + Math.sin(ang) * 24);
      ctx.lineTo(cx + Math.cos(ang) * 260, cy + Math.sin(ang) * 260);
      ctx.stroke();
    }

    // Distant naval masts (USS Leviathan / WWI context)
    ctx.fillStyle = '#dfe4ee';
    for (var m = 0; m < 3; m++) {
      var mx = width * (0.14 + m * 0.075);
      ctx.fillRect(mx, skyH * 0.72, 1.8, skyH * 0.28);
      ctx.fillRect(mx - 14, skyH * 0.80, 30, 1.8);
    }
    ctx.restore();
  }

  function drawMotifArtDeco(alpha, t, skyH, px) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, 0);
    var cx = width * 0.5;
    var cy = skyH * 1.04;
    ctx.strokeStyle = '#f0eef5';
    ctx.lineWidth = 1.15;

    // Art Deco sunburst fan arches
    for (var i = -8; i <= 8; i++) {
      var ang = -Math.PI / 2 + i * 0.145;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * width * 0.65, cy + Math.sin(ang) * skyH * 1.35);
      ctx.stroke();
    }
    for (var r = 1; r <= 4; r++) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * Math.min(130, skyH * 0.26), Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle 1927 optical soundwave ribbon across upper band
    var phase = reducedMotion ? 0 : t;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (var x = -140; x <= width + 140; x += 8) {
      var amp = 8 + 14 * Math.abs(Math.sin(x * 0.011 + phase * 0.75));
      var y = skyH * 0.26 + Math.sin(x * 0.075 + phase * 1.8) * amp;
      if (x === -140) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawMotifDepression(alpha, t, skyH, px) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, 0);
    ctx.strokeStyle = '#e3e7ee';

    // Subtle vertical steel girders / skyline shadows
    for (var i = 0; i < 11; i++) {
      var gx = width * (0.04 + i * 0.095);
      ctx.lineWidth = i % 2 === 0 ? 1.6 : 0.85;
      ctx.beginPath();
      ctx.moveTo(gx, skyH * 0.10);
      ctx.lineTo(gx, skyH);
      ctx.stroke();
    }

    // Abstract descending 1929 fracture line
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    var pts = [
      [0.02, 0.26], [0.18, 0.22], [0.30, 0.34], [0.43, 0.29],
      [0.54, 0.66], [0.67, 0.56], [0.80, 0.78], [0.98, 0.70]
    ];
    for (var p = 0; p < pts.length; p++) {
      var fx = pts[p][0] * width;
      var fy = pts[p][1] * skyH;
      if (p === 0) ctx.moveTo(fx, fy);
      else ctx.lineTo(fx, fy);
    }
    ctx.stroke();

    // Fine diagonal rain streaks
    var rainT = reducedMotion ? 0 : t;
    ctx.lineWidth = 0.75;
    for (var r = 0; r < 28; r++) {
      var rx = ((r * 89 + rainT * 38) % (width + 80)) - 40;
      var ry = ((r * 61 + rainT * 125) % (skyH + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 9, ry + 26);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMotifWW2(alpha, t, skyH, px) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px * 0.5, 0);
    var beamT = reducedMotion ? 0 : t;

    // Slowly sweeping wartime searchlight beams
    var beams = [
      { x: width * 0.16, ang: -0.96 + Math.sin(beamT * 0.32) * 0.22, w: 0.10 },
      { x: width * 0.84, ang: -2.18 + Math.cos(beamT * 0.28) * 0.20, w: 0.095 }
    ];
    var len = Math.max(width, skyH) * 1.25;
    for (var b = 0; b < beams.length; b++) {
      var bm = beams[b];
      var g = ctx.createLinearGradient(
        bm.x, skyH,
        bm.x + Math.cos(bm.ang) * len,
        skyH + Math.sin(bm.ang) * len
      );
      g.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bm.x, skyH);
      ctx.lineTo(bm.x + Math.cos(bm.ang - bm.w) * len, skyH + Math.sin(bm.ang - bm.w) * len);
      ctx.lineTo(bm.x + Math.cos(bm.ang + bm.w) * len, skyH + Math.sin(bm.ang + bm.w) * len);
      ctx.closePath();
      ctx.fill();
    }

    // Faint concentric radar range arcs
    ctx.strokeStyle = 'rgba(235, 240, 248, 0.62)';
    ctx.lineWidth = 1;
    for (var i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.arc(width * 0.5, skyH * 1.06, i * Math.min(155, skyH * 0.27), Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMotifNoirColdWar(alpha, t, skyH, px) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(px, 0);

    // Venetian-blind diagonal shadow slats (film noir)
    ctx.fillStyle = 'rgba(240, 242, 248, 0.48)';
    for (var i = 0; i < 12; i++) {
      ctx.save();
      ctx.translate(0, i * 44 - 30);
      ctx.rotate(-0.14);
      ctx.fillRect(-160, 0, width * 0.68, 12);
      ctx.restore();
    }

    // Subtle vertical Cold War / Iron Curtain dashed fissure
    var fx = width * 0.62;
    var fg = ctx.createLinearGradient(fx - 34, 0, fx + 34, 0);
    fg.addColorStop(0, 'rgba(220, 230, 245, 0)');
    fg.addColorStop(0.5, 'rgba(240, 244, 252, 0.85)');
    fg.addColorStop(1, 'rgba(220, 230, 245, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(fx - 34, 0, 68, skyH);

    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(fx, 0);
    ctx.lineTo(fx, skyH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Gentle moving radar pulse along the divide
    var py = reducedMotion ? skyH * 0.45 : ((t * 32) % skyH);
    ctx.beginPath();
    ctx.arc(fx, py, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawMotifColorEra(alpha, t, skyH, xColor) {
    ctx.save();
    ctx.globalAlpha = alpha;
    var bt = reducedMotion ? 0 : t;

    // Soft 3-strip Technicolor prismatic bokeh halos (strictly grayscale left of xColor!)
    var orbs = [
      { x: width * 0.28 + Math.sin(bt * 0.28) * 20, y: skyH * 0.36, r: 155, cr: 235, cg: 185, cb: 82  },
      { x: width * 0.56 + Math.cos(bt * 0.22) * 22, y: skyH * 0.44, r: 175, cr: 206, cg: 76,  cb: 152 },
      { x: width * 0.78 + Math.sin(bt * 0.25) * 18, y: skyH * 0.38, r: 150, cr: 56,  cg: 168, cb: 186 }
    ];
    for (var i = 0; i < orbs.length; i++) {
      var o = orbs[i];
      var ob = getColorBlend(o.x, xColor);
      var g = ctx.createRadialGradient(o.x, o.y, 8, o.x, o.y, o.r);
      g.addColorStop(0, lerpRgba(210, 210, 218, 0.42, o.cr, o.cg, o.cb, 0.85, ob));
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle TV / CinemaScope horizontal scanlines
    var midB = getColorBlend(width * 0.5, xColor);
    ctx.strokeStyle = lerpRgba(235, 235, 240, 0.28, 255, 245, 232, 0.44, midB);
    ctx.lineWidth = 0.8;
    for (var y = 24; y < skyH; y += 18) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMotifSpaceAge(alpha, t, skyH, xColor) {
    ctx.save();
    ctx.globalAlpha = alpha;
    var midB = getColorBlend(width * 0.5, xColor);

    ctx.save();
    ctx.translate(width * 0.52, skyH * 0.46);
    ctx.rotate(-0.18);

    // Graceful elliptical orbital arc
    ctx.strokeStyle = lerpRgba(232, 234, 240, 0.72, 235, 224, 255, 0.86, midB);
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.ellipse(0, 0, width * 0.44, Math.min(92, skyH * 0.20), 0, 0, Math.PI * 2);
    ctx.stroke();

    // Sputnik glint dot with subtle swept antennae
    var ang = reducedMotion ? -0.65 : t * 0.34;
    var rx = width * 0.44;
    var ry = Math.min(92, skyH * 0.20);
    var sx = Math.cos(ang) * rx;
    var sy = Math.sin(ang) * ry;
    ctx.fillStyle = lerpRgba(245, 245, 248, 0.95, 242, 209, 121, 0.98, midB);
    ctx.beginPath();
    ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - 24, sy - 11);
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - 22, sy + 13);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawEraMotifs(state, metrics, timeSec, xColor) {
    if (!state || state.showWorldEvents === false) return;
    var focusYear = typeof state.focusYear === 'number' ? state.focusYear : 1942.0;
    var skyH = metrics.horizonY || Math.round(height * 0.78);
    var baseOpacity = 0.105;

    ctx.save();
    // Clip cleanly above horizon floor so floor pills remain ultra-crisp
    ctx.beginPath();
    ctx.rect(0, 0, width, skyH);
    ctx.clip();

    for (var i = 0; i < ERA_MOTIFS.length; i++) {
      var era = ERA_MOTIFS[i];
      var w = getEraWeight(focusYear, era);
      if (w <= 0.01) continue;
      var alpha = baseOpacity * w;
      var px = clampRange(-(focusYear - era.center) * 24, -140, 140);

      if (era.id === 'flight') drawMotifFlight(alpha, timeSec, skyH, px);
      else if (era.id === 'rev') drawMotifRevolution(alpha, timeSec, skyH, px);
      else if (era.id === 'deco') drawMotifArtDeco(alpha, timeSec, skyH, px);
      else if (era.id === 'dep') drawMotifDepression(alpha, timeSec, skyH, px);
      else if (era.id === 'ww2') drawMotifWW2(alpha, timeSec, skyH, px);
      else if (era.id === 'noir') drawMotifNoirColdWar(alpha, timeSec, skyH, px);
      else if (era.id === 'color') drawMotifColorEra(alpha, timeSec, skyH, xColor);
      else if (era.id === 'space') drawMotifSpaceAge(alpha, timeSec, skyH, xColor);
    }

    ctx.restore();
  }

  function getEffectiveState(state) {
    if (state) return state;
    if (window.BogartTimeline.Store && typeof window.BogartTimeline.Store.getState === 'function') {
      return window.BogartTimeline.Store.getState();
    }
    return lastState;
  }

  function isPaused(state) {
    if (document.hidden) return true;
    var s = getEffectiveState(state);
    if (!s || s.viewMode !== 'timeline') return true;
    if (s.selectedEventId) return true;
    if (s.selectedWorldEventId) return true;
    if (s.aboutOpen) return true;
    return false;
  }

  function renderFrame(timeMs) {
    if (!ctx || !canvasEl || !lastState || !lastMetrics) return false;
    if (needsResize || width <= 0 || height <= 0) {
      if (!resize()) return false;
    }
    if (width <= 0 || height <= 0) return false;

    var xColor = lastMetrics.yearToX(getColorStart());

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    var tSec = (timeMs || 0) * 0.001;
    drawAtmosphere(tSec, xColor);
    drawEraMotifs(lastState, lastMetrics, tSec, xColor);
    drawYearGrid(lastMetrics, xColor);
    drawPerspectiveFloor(lastMetrics, xColor);
    drawColorTransitionSeam(lastMetrics, xColor);
    drawSignatureSpotlights(lastMetrics, xColor);

    ctx.restore();
    return true;
  }

  function flushRender(now) {
    rafId = null;
    if (!needsRender || isPaused()) return;
    if (renderFrame(now)) {
      needsRender = false;
    }
  }

  function scheduleRender() {
    if (rafId !== null || !ctx || !needsRender || !lastState || !lastMetrics) return;
    if (isPaused()) return;
    rafId = window.requestAnimationFrame(flushRender);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function stop() {
    stopLoop();
  }

  function invalidateSize() {
    needsResize = true;
    needsRender = true;
    if (ctx && lastState && lastMetrics && !isPaused()) {
      scheduleRender();
    }
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stopLoop();
    } else if (needsRender && !isPaused()) {
      scheduleRender();
    }
  }

  function onWindowResize() {
    invalidateSize();
  }

  function init(canvas, stage) {
    var nextCanvas = canvas || document.getElementById('stage-canvas');
    var nextStage = stage || document.getElementById('timeline-stage');
    if (!nextCanvas || !nextStage) return;

    var sameTargets = nextCanvas === canvasEl && nextStage === stageEl && Boolean(ctx);
    canvasEl = nextCanvas;
    stageEl = nextStage;
    ctx = canvasEl.getContext('2d');
    reducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    needsResize = true;

    if (!sameTargets) {
      width = 0;
      height = 0;
      buildParticles();
    }

    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (windowResizeBound) {
      window.removeEventListener('resize', onWindowResize);
      windowResizeBound = false;
    }

    if (typeof window.ResizeObserver === 'function') {
      resizeObserver = new window.ResizeObserver(function () {
        invalidateSize();
      });
      resizeObserver.observe(stageEl);
    } else {
      window.addEventListener('resize', onWindowResize);
      windowResizeBound = true;
    }

    if (!visibilityBound) {
      document.addEventListener('visibilitychange', onVisibilityChange);
      visibilityBound = true;
    }

    if (window.matchMedia && !reducedMotionMq) {
      reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotionHandler = function (e) {
        reducedMotion = Boolean(e.matches);
        needsRender = true;
        if (isPaused()) {
          stopLoop();
        } else {
          scheduleRender();
        }
      };
      if (reducedMotionMq.addEventListener) {
        reducedMotionMq.addEventListener('change', reducedMotionHandler);
      } else if (reducedMotionMq.addListener) {
        reducedMotionMq.addListener(reducedMotionHandler);
      }
    }
  }

  function render(state, metrics) {
    lastState = state;
    lastMetrics = metrics;
    needsRender = true;
    if (!ctx) return;

    if (isPaused(state)) {
      stopLoop();
      return;
    }

    scheduleRender();
  }

  window.BogartTimeline.CanvasLayer = {
    init: init,
    render: render,
    invalidateSize: invalidateSize,
    stop: stop
  };
})();
