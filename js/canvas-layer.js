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
  var reducedMotion = false;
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
    if (!canvasEl || !stageEl) return;
    var rect = stageEl.getBoundingClientRect();
    var nextW = Math.max(1, Math.round(rect.width));
    var nextH = Math.max(1, Math.round(rect.height));
    var nextDpr = Math.min(2, window.devicePixelRatio || 1);

    if (nextW === width && nextH === height && nextDpr === dpr) return;

    width = nextW;
    height = nextH;
    dpr = nextDpr;
    canvasEl.width = Math.round(width * dpr);
    canvasEl.height = Math.round(height * dpr);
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
    var ppy = metrics.effectivePixelsPerYear || 135;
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
    var step = (metrics.effectivePixelsPerYear || 135) < 62 ? 2 : 1;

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

  function drawCareerGraph(state, metrics, xColor) {
    if (!state.showGraph) return;
    var data = window.BogartTimeline.DATA || {};
    var series = data.careerGraph;
    if (!Array.isArray(series) || series.length < 2) return;

    var baseY = metrics.horizonY || Math.round(height * 0.78);
    var maxGraphH = Math.min(200, Math.max(105, Math.round(height * 0.28)));
    var pts = [];

    for (var i = 0; i < series.length; i++) {
      var p = series[i];
      var decY = typeof p.decimalYear === 'number' ? p.decimalYear : p.year;
      var prom = Math.max(0, Math.min(100, Number(p.prominence) || 0));
      pts.push({
        x: metrics.yearToX(decY),
        y: baseY - (prom / 100) * maxGraphH,
        prominence: prom,
        filmsCount: p.filmsCount || 0,
        year: p.year,
        decimalYear: decY
      });
    }

    ctx.save();

    // Vertical bar accents under each yearly point (monochrome left, plum/gold right)
    var barW = Math.max(4, Math.min(18, (metrics.effectivePixelsPerYear || 135) * 0.16));
    for (var b = 0; b < pts.length; b++) {
      var bp = pts[b];
      if (bp.x < -30 || bp.x > width + 30) continue;
      var bb = getColorBlend(bp.x, xColor);
      var barGrad = ctx.createLinearGradient(0, bp.y, 0, baseY);
      var peakBoost = bp.prominence >= 80 ? 0.26 : 0.16;
      barGrad.addColorStop(0, lerpRgba(240, 240, 245, peakBoost, 255, 240, 200, peakBoost * 1.1, bb));
      barGrad.addColorStop(0.55, lerpRgba(168, 168, 178, 0.08, 196, 118, 198, 0.12, bb));
      barGrad.addColorStop(1, 'rgba(20, 14, 24, 0.01)');
      ctx.fillStyle = barGrad;
      ctx.fillRect(bp.x - barW * 0.5, bp.y, barW, baseY - bp.y);
    }

    // Soft translucent area under the polyline
    var areaGrad = ctx.createLinearGradient(0, baseY - maxGraphH, 0, baseY);
    var midB = getColorBlend(width * 0.5, xColor);
    areaGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    areaGrad.addColorStop(0.6, lerpRgba(158, 158, 168, 0.06, 186, 122, 196, 0.09, midB));
    areaGrad.addColorStop(1, 'rgba(18, 14, 20, 0.0)');
    ctx.beginPath();
    ctx.moveTo(pts[0].x, baseY);
    for (var a = 0; a < pts.length; a++) {
      ctx.lineTo(pts[a].x, pts[a].y);
    }
    ctx.lineTo(pts[pts.length - 1].x, baseY);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Crisp ChronoFlo white polyline with subtle glow
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.35)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    for (var k = 0; k < pts.length; k++) {
      if (k === 0) ctx.moveTo(pts[k].x, pts[k].y);
      else ctx.lineTo(pts[k].x, pts[k].y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Hollow circular nodes (charcoal fill in B&W era, deep plum/gold in color era)
    var focusYear = state.focusYear || 1942;
    for (var n = 0; n < pts.length; n++) {
      var np = pts[n];
      if (np.x < -16 || np.x > width + 16) continue;
      var nb = getColorBlend(np.x, xColor);
      var nearFocus = Math.abs(np.decimalYear - focusYear) < 0.55;
      var isPeak = np.prominence >= 85;
      var radius = nearFocus ? 5.2 : (isPeak ? 4.2 : 3.4);

      if (nearFocus) {
        ctx.beginPath();
        ctx.arc(np.x, np.y, radius + 5, 0, Math.PI * 2);
        ctx.fillStyle = lerpRgba(230, 230, 236, 0.24, 242, 209, 121, 0.32, nb);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(np.x, np.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = nearFocus
        ? lerpRgba(38, 38, 44, 1, 61, 29, 34, 1, nb)
        : lerpRgba(24, 24, 28, 1, 42, 17, 43, 1, nb);
      ctx.fill();
      ctx.lineWidth = nearFocus ? 2.2 : 1.75;
      ctx.strokeStyle = nearFocus
        ? lerpRgba(245, 245, 248, 0.98, 242, 209, 121, 1, nb)
        : 'rgba(255, 255, 255, 0.94)';
      ctx.stroke();
    }

    ctx.restore();
  }

  function renderFrame(timeMs) {
    if (!ctx || !canvasEl || !lastState || !lastMetrics) return;
    resize();
    if (width <= 0 || height <= 0) return;

    var xColor = lastMetrics.yearToX(getColorStart());

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    var tSec = (timeMs || 0) * 0.001;
    drawAtmosphere(tSec, xColor);
    drawYearGrid(lastMetrics, xColor);
    drawPerspectiveFloor(lastMetrics, xColor);
    drawColorTransitionSeam(lastMetrics, xColor);
    drawCareerGraph(lastState, lastMetrics, xColor);
    drawSignatureSpotlights(lastMetrics, xColor);

    ctx.restore();
  }

  function startLoop() {
    if (rafId !== null || reducedMotion) return;
    function tick(now) {
      rafId = null;
      if (!lastState || lastState.viewMode !== 'timeline') return;
      renderFrame(now);
      rafId = window.requestAnimationFrame(tick);
    }
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function init(canvas, stage) {
    canvasEl = canvas || document.getElementById('stage-canvas');
    stageEl = stage || document.getElementById('timeline-stage');
    if (!canvasEl || !stageEl) return;

    ctx = canvasEl.getContext('2d');
    reducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    buildParticles();
    resize();

    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      var onChange = function (e) {
        reducedMotion = Boolean(e.matches);
        if (reducedMotion) stopLoop();
        else startLoop();
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  function render(state, metrics) {
    lastState = state;
    lastMetrics = metrics;
    if (!ctx) return;

    renderFrame(performance.now ? performance.now() : Date.now());

    if (state && state.viewMode === 'timeline' && !reducedMotion) {
      startLoop();
    } else {
      stopLoop();
    }
  }

  window.BogartTimeline.CanvasLayer = {
    init: init,
    render: render
  };
})();
