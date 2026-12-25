/* ==========================================================================
   Humphrey Bogart ChronoFlo Timeline — Artwork Module
   Cohesive 1940s vintage film-noir imagery + deep plum-midnight ChronoFlo
   SVG illustrations & graceful zero-broken-image fallbacks.
   No ES modules; works seamlessly on file:// and http://localhost:4173.
   ========================================================================== */
(function () {
  'use strict';

  var RASTER_META = {
    'maltese-falcon': { width: 800, height: 450 },
    'casablanca': { width: 800, height: 450 },
    'big-sleep': { width: 800, height: 450 },
    'sierra-madre': { width: 800, height: 450 },
    'key-largo': { width: 800, height: 444 },
    'african-queen': { width: 800, height: 450 },
    'bogart-portrait': { width: 600, height: 800 }
  };

  var RASTER_KEYS = Object.keys(RASTER_META);

  var SVG_KEYS = [
    'film',
    'life',
    'stage',
    'award',
    'bacall',
    'oscar',
    'navy',
    'broadway',
    'high-sierra',
    'caine-mutiny',
    'sabrina',
    'harder-they-fall'
  ];

  var ALL_KEYS = RASTER_KEYS.concat(SVG_KEYS);

  function escapeAttr(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function safeKey(key) {
    var k = String(key || '').toLowerCase().trim();
    if (ALL_KEYS.indexOf(k) !== -1) return k;
    return 'film';
  }

  /* Unique SVG gradient/filter id suffix per invocation to prevent collisions */
  var uidCounter = 0;
  function nextUid() {
    uidCounter = (uidCounter + 1) % 1000000;
    return 'bgart-' + uidCounter;
  }

  /* Shared noir SVG atmospheric frame wrapper */
  function wrapSvg(idPrefix, inner, bgTop, bgMid, bgBot, accentColor) {
    var gBg = idPrefix + '-bg';
    var gGlow = idPrefix + '-glow';
    var gVig = idPrefix + '-vig';
    return (
      '<svg class="bogart-svg-art" style="width:100%;height:100%;display:block;object-fit:cover;" viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img">' +
        '<defs>' +
          '<linearGradient id="' + gBg + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + bgTop + '"/>' +
            '<stop offset="56%" stop-color="' + bgMid + '"/>' +
            '<stop offset="100%" stop-color="' + bgBot + '"/>' +
          '</linearGradient>' +
          '<radialGradient id="' + gGlow + '" cx="50%" cy="44%" r="54%">' +
            '<stop offset="0%" stop-color="' + accentColor + '" stop-opacity="0.44"/>' +
            '<stop offset="60%" stop-color="' + accentColor + '" stop-opacity="0.08"/>' +
            '<stop offset="100%" stop-color="' + bgBot + '" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="' + gVig + '" cx="50%" cy="50%" r="68%">' +
            '<stop offset="58%" stop-color="#0b0510" stop-opacity="0"/>' +
            '<stop offset="100%" stop-color="#08030c" stop-opacity="0.72"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<rect width="640" height="400" fill="url(#' + gBg + ')"/>' +
        '<rect width="640" height="400" fill="url(#' + gGlow + ')"/>' +
        inner +
        '<rect width="640" height="400" fill="url(#' + gVig + ')"/>' +
        '<rect x="10" y="10" width="620" height="380" rx="4" fill="none" stroke="rgba(229,185,92,0.20)" stroke-width="1"/>' +
      '</svg>'
    );
  }

  /* Bespoke film-noir SVG artwork library covering all 19 keys */
  function buildSvg(rawKey) {
    var key = safeKey(rawKey);
    var id = nextUid();
    var body = '';

    switch (key) {
      case 'maltese-falcon':
        body =
          '<g opacity="0.24">' +
            '<rect x="64" y="28" width="260" height="270" fill="#2e1942"/>' +
            '<path d="M64 60H324M64 88H324M64 116H324M64 144H324M64 172H324M64 200H324M64 228H324M64 256H324" stroke="#e5b95c" stroke-width="3" opacity="0.5"/>' +
          '</g>' +
          '<polygon points="324,52 640,170 640,260 324,132" fill="#e5b95c" opacity="0.12"/>' +
          '<ellipse cx="458" cy="316" rx="68" ry="14" fill="#09040c"/>' +
          '<path d="M412 312 L404 288 C394 236 392 178 416 144 C410 120 422 96 444 96 C458 96 472 108 470 126 L486 138 C504 166 510 226 492 276 L508 302 L494 312 Z" fill="#120916" stroke="#e5b95c" stroke-width="2" stroke-opacity="0.65"/>' +
          '<path d="M424 112 L396 122 L412 132" fill="#120916" stroke="#f2d179" stroke-width="2"/>' +
          '<circle cx="432" cy="112" r="3" fill="#f2d179"/>' +
          '<path d="M0 308 L640 288 L640 400 L0 400 Z" fill="#170b1c"/>';
        return wrapSvg(id, body, '#130918', '#261028', '#0e0712', '#e5b95c');

      case 'casablanca':
        body =
          '<polygon points="396,232 108,0 248,0 396,232" fill="#f2d179" opacity="0.14"/>' +
          '<polygon points="396,232 640,28 640,118 396,232" fill="#c97b97" opacity="0.12"/>' +
          '<path d="M312 224 L438 214 L446 220 L312 230 Z" fill="#100814"/>' +
          '<path d="M314 226 L304 196 L320 198 L328 224 Z" fill="#100814"/>' +
          '<line x1="436" y1="194" x2="436" y2="244" stroke="#f2d179" stroke-width="2.5" opacity="0.72"/>' +
          '<path d="M0 0 H640 V400 H464 V216 A144 144 0 0 0 176 216 V400 H0 Z" fill="#140919"/>' +
          '<path d="M176 216 A144 144 0 0 1 464 216" fill="none" stroke="#e5b95c" stroke-width="2.5" opacity="0.52"/>' +
          '<line x1="320" y1="0" x2="320" y2="62" stroke="#e5b95c" stroke-width="2" opacity="0.5"/>' +
          '<polygon points="304,84 320,62 336,84 330,110 310,110" fill="#261028" stroke="#f2d179" stroke-width="1.5"/>' +
          '<circle cx="320" cy="89" r="9" fill="#f2d179"/>' +
          '<ellipse cx="320" cy="272" rx="14" ry="11" fill="#0d0611"/>' +
          '<path d="M294 358 L298 292 L310 278 L330 278 L342 292 L346 358 Z" fill="#0d0611" stroke="#e5b95c" stroke-width="1.2" stroke-opacity="0.45"/>' +
          '<ellipse cx="320" cy="264" rx="26" ry="5" fill="#0d0611"/>';
        return wrapSvg(id, body, '#1a0e29', '#3d1d3b', '#120815', '#e5b95c');

      case 'big-sleep':
        body =
          '<polygon points="0,0 185,120 185,260 0,310" fill="#130a1e"/>' +
          '<polygon points="640,0 455,120 455,260 640,310" fill="#130a1e"/>' +
          '<line x1="518" y1="74" x2="518" y2="188" stroke="#e664a8" stroke-width="6" opacity="0.8"/>' +
          '<line x1="530" y1="86" x2="530" y2="178" stroke="#ffd1e8" stroke-width="2" opacity="0.9"/>' +
          '<polygon points="222,262 72,400 220,400 242,262" fill="#e5b95c" opacity="0.18"/>' +
          '<polygon points="304,262 390,400 240,400 284,262" fill="#e5b95c" opacity="0.18"/>' +
          '<path d="M98 278 C110 232 146 218 190 218 C218 192 276 192 298 220 C328 226 336 254 334 278 Z" fill="#140c1e" stroke="#e5b95c" stroke-opacity="0.35"/>' +
          '<circle cx="232" cy="264" r="9" fill="#f2d179"/>' +
          '<circle cx="306" cy="264" r="9" fill="#f2d179"/>' +
          '<path d="M402 356 L406 270 L418 250 L438 250 L450 270 L454 356 Z" fill="#0d0611" stroke="#e5b95c" stroke-width="1.4" stroke-opacity="0.6"/>' +
          '<ellipse cx="428" cy="236" rx="22" ry="5" fill="#0d0611"/>' +
          '<path d="M120 40 L94 140 M250 18 L224 130 M390 24 L362 150 M500 50 L470 180 M180 180 L150 320 M340 160 L306 310" stroke="#dfd4e5" stroke-width="1.2" opacity="0.24"/>';
        return wrapSvg(id, body, '#100a20', '#2b1640', '#120816', '#c97b97');

      case 'sierra-madre':
        body =
          '<circle cx="320" cy="176" r="56" fill="#f2d179" opacity="0.88"/>' +
          '<polygon points="320,176 48,0 194,0" fill="#f2d179" opacity="0.14"/>' +
          '<polygon points="320,176 446,0 596,0" fill="#e5b95c" opacity="0.14"/>' +
          '<path d="M0 400 L0 196 L112 162 L212 204 L320 228 L434 198 L536 154 L640 192 L640 400 Z" fill="#4e243e"/>' +
          '<path d="M0 400 L0 246 L142 202 L262 252 L320 264 L396 244 L518 196 L640 240 L640 400 Z" fill="#2f1428"/>' +
          '<path d="M0 400 L0 302 L180 288 L320 310 L468 286 L640 298 L640 400 Z" fill="#160914"/>' +
          '<path d="M88 296 V222 M88 258 H68 V238 M88 266 H108 V246" stroke="#160914" stroke-width="10" stroke-linecap="round" fill="none"/>' +
          '<circle cx="272" cy="276" r="6" fill="#0d0611"/>' +
          '<path d="M266 284 H278 V308 H266 Z" fill="#0d0611"/>' +
          '<ellipse cx="316" cy="296" rx="18" ry="8" fill="#0d0611"/>' +
          '<path d="M302 302 V318 M328 302 V318 M332 292 L344 278" stroke="#0d0611" stroke-width="3.5"/>' +
          '<circle cx="364" cy="278" r="6" fill="#0d0611"/>' +
          '<path d="M358 286 H370 V308 H358 Z" fill="#0d0611"/>';
        return wrapSvg(id, body, '#2f1434', '#7a3540', '#160913', '#f2d179');

      case 'key-largo':
        body =
          '<path d="M492 0 L476 58 L498 86 L466 154 L482 182 L456 232" stroke="#dce4ff" stroke-width="3" fill="none" opacity="0.88"/>' +
          '<path d="M0 248 H640 V400 H0 Z" fill="#0f152a"/>' +
          '<path d="M0 0 H390 L330 96 H0 Z" fill="#100916"/>' +
          '<path d="M0 90 L166 112 V316 L0 330 Z" fill="#1c1122"/>' +
          '<rect x="34" y="142" width="84" height="106" fill="#e5b95c" opacity="0.82"/>' +
          '<path d="M76 142 V248 M34 195 H118" stroke="#180d1d" stroke-width="5"/>' +
          '<rect x="206" y="88" width="18" height="236" fill="#120916"/>' +
          '<rect x="332" y="74" width="18" height="258" fill="#120916"/>' +
          '<line x1="274" y1="88" x2="288" y2="148" stroke="#e5b95c" stroke-width="2"/>' +
          '<ellipse cx="290" cy="166" rx="12" ry="17" fill="#f2d179"/>' +
          '<circle cx="290" cy="166" r="46" fill="#f2d179" opacity="0.18"/>' +
          '<path d="M0 302 L640 336 L640 400 L0 400 Z" fill="#160c1b"/>' +
          '<path d="M402 310 C424 238 456 176 488 134" stroke="#0d0816" stroke-width="11" fill="none"/>' +
          '<path d="M488 134 C534 128 572 152 604 186 M488 134 C522 104 568 106 606 130 M488 134 C452 108 424 128 408 156" stroke="#0d0816" stroke-width="8" stroke-linecap="round" fill="none"/>' +
          '<path d="M120 20 L40 200 M260 10 L180 210 M420 20 L340 230 M560 0 L470 240 M200 180 L110 380 M390 190 L290 390" stroke="#cddaff" stroke-width="1.4" opacity="0.22"/>';
        return wrapSvg(id, body, '#10162c', '#23234a', '#0c0815', '#7f92c2');

      case 'african-queen':
        body =
          '<circle cx="320" cy="170" r="48" fill="#f2d179" opacity="0.9"/>' +
          '<path d="M0 202 Q160 156 320 194 Q480 150 640 198 V218 H0 Z" fill="#3a1c34"/>' +
          '<rect x="0" y="214" width="640" height="186" fill="#2a142c"/>' +
          '<ellipse cx="320" cy="276" rx="140" ry="70" fill="#f2d179" opacity="0.24"/>' +
          '<path d="M0 400 V172 C110 184 210 214 252 248 L120 400 Z" fill="#130a18"/>' +
          '<path d="M640 400 V168 C530 182 430 212 390 248 L520 400 Z" fill="#130a18"/>' +
          '<path d="M250 264 L390 260 L376 286 L264 286 Z" fill="#100814" stroke="#e5b95c" stroke-width="1.5" stroke-opacity="0.5"/>' +
          '<rect x="294" y="232" width="38" height="28" fill="#140a16"/>' +
          '<circle cx="313" cy="246" r="6" fill="#f2d179"/>' +
          '<rect x="334" y="190" width="12" height="68" fill="#100814"/>' +
          '<path d="M340 188 C312 162 252 160 188 134" stroke="#f2d179" stroke-width="16" stroke-linecap="round" opacity="0.20" fill="none"/>' +
          '<path d="M262 232 H360" stroke="#100814" stroke-width="6"/>' +
          '<path d="M300 292 L200 374 M340 292 L440 374" stroke="#f2d179" stroke-width="2" opacity="0.34"/>';
        return wrapSvg(id, body, '#2c1432', '#7d3a46', '#140915', '#f2d179');

      case 'bogart-portrait':
        body =
          '<path d="M0 44 H640 M0 82 H640 M0 120 H640 M0 158 H640 M0 196 H640 M0 234 H640 M0 272 H640" stroke="#e5b95c" stroke-width="16" opacity="0.10"/>' +
          '<path d="M180 400 L210 286 C234 252 268 232 288 214 C272 182 272 142 292 122 L388 128 L394 148 L382 162 L404 188 L394 202 L386 218 L392 232 L380 248 L368 252 L396 266 L418 400 Z" fill="#0d0611" stroke="#e5b95c" stroke-width="2" stroke-opacity="0.55"/>' +
          '<path d="M240 124 L444 148 L398 158 L266 138 Z" fill="#0d0611"/>' +
          '<path d="M276 126 C282 78 318 66 364 76 C386 80 398 96 398 128 Z" fill="#0d0611" stroke="#f2d179" stroke-width="1.5" stroke-opacity="0.45"/>' +
          '<line x1="392" y1="210" x2="438" y2="222" stroke="#f7f3f9" stroke-width="4"/>' +
          '<circle cx="440" cy="222" r="5" fill="#f2d179"/>' +
          '<path d="M442 214 C468 182 430 144 466 106 C488 82 462 46 476 22" stroke="#f2d179" stroke-width="12" opacity="0.16" stroke-linecap="round" fill="none"/>';
        return wrapSvg(id, body, '#1b0d24', '#401e3c', '#0e0713', '#e5b95c');

      case 'bacall':
        body =
          '<circle cx="256" cy="186" r="106" fill="#c97b97" opacity="0.18"/>' +
          '<circle cx="388" cy="196" r="100" fill="#e5b95c" opacity="0.16"/>' +
          /* Left classic leading-man silhouette */
          '<path d="M168 400 L182 288 C206 254 222 246 236 228 C222 204 226 168 248 152 L292 152 C308 168 310 202 296 224 L298 258 L322 400 Z" fill="#0d0611" stroke="#e5b95c" stroke-width="1.8" stroke-opacity="0.58"/>' +
          '<ellipse cx="268" cy="148" rx="52" ry="8" fill="#0d0611" transform="rotate(-6 268 148)"/>' +
          '<path d="M236 146 C242 110 264 102 290 110 C298 118 302 132 300 146 Z" fill="#0d0611"/>' +
          /* Right glamorous 1940s silhouette with sweeping waves */
          '<path d="M326 400 L348 292 C358 264 374 252 384 236 C364 218 364 176 384 156 C408 134 452 142 464 178 C478 218 468 264 494 294 L506 400 Z" fill="#120916" stroke="#c97b97" stroke-width="2" stroke-opacity="0.65"/>' +
          /* Intertwined film-noir golden ring motif */
          '<circle cx="320" cy="316" r="24" fill="none" stroke="#f2d179" stroke-width="2.5" opacity="0.72"/>' +
          '<path d="M320 278 L326 292 L341 292 L329 301 L334 316 L320 307 L306 316 L311 301 L299 292 L314 292 Z" fill="#f2d179" opacity="0.88" transform="translate(0,-128) scale(0.75) translate(106,42)"/>';
        return wrapSvg(id, body, '#1a0c21', '#481f42', '#100714', '#c97b97');

      case 'oscar':
        body =
          '<polygon points="320,38 220,400 420,400" fill="#f2d179" opacity="0.10"/>' +
          '<polygon points="320,38 110,400 190,400" fill="#e5b95c" opacity="0.06"/>' +
          '<polygon points="320,38 450,400 530,400" fill="#e5b95c" opacity="0.06"/>' +
          '<circle cx="320" cy="184" r="102" fill="#e5b95c" opacity="0.18"/>' +
          '<circle cx="320" cy="184" r="82" fill="none" stroke="#f2d179" stroke-width="1.2" stroke-dasharray="4 6" opacity="0.45"/>' +
          /* Stylized Golden Academy Statuette silhouette */
          '<ellipse cx="320" cy="336" rx="56" ry="12" fill="#180d1e" stroke="#e5b95c" stroke-width="2"/>' +
          '<rect x="278" y="302" width="84" height="34" rx="4" fill="#1b0e20" stroke="#e5b95c" stroke-width="1.5"/>' +
          '<rect x="292" y="314" width="56" height="8" rx="2" fill="#f2d179" opacity="0.72"/>' +
          '<circle cx="320" cy="112" r="21" fill="#f2d179"/>' +
          '<path d="M294 142 C294 134 346 134 346 142 L342 186 L332 232 L338 302 H302 L308 232 L298 186 Z" fill="url(#' + id + '-gold)"/>' +
          '<defs><linearGradient id="' + id + '-gold" x1="0" y1="0" x2="1" y2="0">' +
            '<stop offset="0%" stop-color="#9f7728"/><stop offset="45%" stop-color="#f2d179"/><stop offset="100%" stop-color="#9f7728"/>' +
          '</linearGradient></defs>' +
          '<line x1="320" y1="158" x2="320" y2="288" stroke="#fff3c9" stroke-width="2" opacity="0.6"/>' +
          /* Five-point laurel stars */
          '<path d="M210 186 L213 194 L222 194 L215 199 L218 208 L210 202 L202 208 L205 199 L198 194 L207 194 Z" fill="#f2d179" opacity="0.8"/>' +
          '<path d="M430 186 L433 194 L442 194 L435 199 L438 208 L430 202 L422 208 L425 199 L418 194 L427 194 Z" fill="#f2d179" opacity="0.8"/>';
        return wrapSvg(id, body, '#1a0e20', '#3f2238', '#120814', '#f2d179');

      case 'navy':
        body =
          '<circle cx="486" cy="108" r="32" fill="#dce4f5" opacity="0.72"/>' +
          '<path d="M0 248 Q90 228 180 248 T360 248 T540 248 T720 248 V400 H0 Z" fill="#18223d"/>' +
          '<path d="M0 278 Q80 262 160 278 T320 278 T480 278 T640 278 V400 H0 Z" fill="#101830"/>' +
          /* Classic naval cruiser silhouette */
          '<path d="M120 242 L486 242 L516 218 L438 216 L418 194 L344 194 L334 156 L312 156 L306 186 L262 186 L252 150 L236 150 L228 212 L156 212 L110 226 Z" fill="#0b1020" stroke="#7f92c2" stroke-width="1.5" stroke-opacity="0.6"/>' +
          '<line x1="244" y1="150" x2="244" y2="112" stroke="#7f92c2" stroke-width="2" opacity="0.6"/>' +
          '<line x1="322" y1="156" x2="322" y2="118" stroke="#7f92c2" stroke-width="2" opacity="0.6"/>' +
          /* Brass anchor emblem corner */
          '<g transform="translate(88 94) scale(0.75)" stroke="#e5b95c" stroke-width="3" fill="none" opacity="0.62">' +
            '<circle cx="0" cy="-24" r="8"/><line x1="0" y1="-16" x2="0" y2="28"/><line x1="-18" y1="-4" x2="18" y2="-4"/><path d="M-24 12 C-22 28 22 28 24 12"/>' +
          '</g>' +
          '<path d="M40 318 H180 M240 338 H420 M460 314 H590" stroke="#7f92c2" stroke-width="2" opacity="0.32" stroke-linecap="round"/>';
        return wrapSvg(id, body, '#0f162c', '#21294f', '#0d0c1c', '#7f92c2');

      case 'broadway':
        body =
          /* Velvet proscenium stage curtains & glowing marquee bulbs */
          '<polygon points="320,0 130,360 510,360" fill="#f2d179" opacity="0.14"/>' +
          '<path d="M0 0 H148 Q122 190 92 400 H0 Z" fill="#3a1228" stroke="#e5b95c" stroke-width="1.5" stroke-opacity="0.35"/>' +
          '<path d="M640 0 H492 Q518 190 548 400 H640 Z" fill="#3a1228" stroke="#e5b95c" stroke-width="1.5" stroke-opacity="0.35"/>' +
          '<path d="M0 0 Q160 88 320 42 Q480 88 640 0 Z" fill="#4f1a36"/>' +
          /* Glowing marquee frame */
          '<rect x="196" y="76" width="248" height="46" rx="6" fill="#180a1c" stroke="#f2d179" stroke-width="2.5"/>' +
          '<g fill="#f2d179">' +
            '<circle cx="212" cy="84" r="3"/><circle cx="236" cy="84" r="3"/><circle cx="260" cy="84" r="3"/><circle cx="284" cy="84" r="3"/><circle cx="308" cy="84" r="3"/><circle cx="332" cy="84" r="3"/><circle cx="356" cy="84" r="3"/><circle cx="380" cy="84" r="3"/><circle cx="404" cy="84" r="3"/><circle cx="428" cy="84" r="3"/>' +
            '<circle cx="212" cy="114" r="3"/><circle cx="236" cy="114" r="3"/><circle cx="260" cy="114" r="3"/><circle cx="284" cy="114" r="3"/><circle cx="308" cy="114" r="3"/><circle cx="332" cy="114" r="3"/><circle cx="356" cy="114" r="3"/><circle cx="380" cy="114" r="3"/><circle cx="404" cy="114" r="3"/><circle cx="428" cy="114" r="3"/>' +
          '</g>' +
          '<path d="M120 340 H520 L560 400 H80 Z" fill="#1b0c1e" stroke="#e5b95c" stroke-width="1.5" stroke-opacity="0.45"/>' +
          '<ellipse cx="320" cy="340" rx="88" ry="12" fill="#f2d179" opacity="0.28"/>' +
          /* Single actor silhouette in spotlight */
          '<circle cx="320" cy="212" r="14" fill="#0d0611"/>' +
          '<path d="M294 338 L300 242 L320 228 L340 242 L346 338 Z" fill="#0d0611"/>';
        return wrapSvg(id, body, '#1b0d28', '#3c1e45', '#100715', '#7f92c2');

      case 'high-sierra':
        body =
          '<circle cx="496" cy="96" r="28" fill="#f2d179" opacity="0.82"/>' +
          '<path d="M0 400 L0 250 L96 146 L184 218 L286 98 L382 204 L478 134 L574 226 L640 190 L640 400 Z" fill="#2d1a38"/>' +
          '<path d="M0 400 L0 296 L124 226 L236 286 L342 192 L446 274 L548 214 L640 268 L640 400 Z" fill="#170d1f"/>' +
          '<path d="M286 98 L244 152 L286 142 L314 158 Z" fill="#e5b95c" opacity="0.26"/>' +
          '<path d="M478 134 L450 166 L482 156 L504 170 Z" fill="#f2d179" opacity="0.24"/>' +
          /* Winding alpine hairpin highway + vintage coupe glow */
          '<path d="M180 400 C240 340 380 356 420 296" stroke="#b084b5" stroke-width="10" fill="none" opacity="0.22"/>' +
          '<circle cx="290" cy="340" r="16" fill="#f2d179" opacity="0.44"/>' +
          '<circle cx="290" cy="340" r="4" fill="#fff2c4"/>' +
          '<path d="M0 324 L640 358 L640 400 L0 400 Z" fill="#0d0712"/>';
        return wrapSvg(id, body, '#130b22', '#311a3e', '#0d0712', '#b084b5');

      case 'caine-mutiny':
        body =
          '<path d="M0 202 H640" stroke="#7f92c2" stroke-width="1.5" opacity="0.35"/>' +
          '<path d="M0 250 Q100 204 200 250 T400 250 T600 250 T800 250 V400 H0 Z" fill="#16213d"/>' +
          '<path d="M0 294 Q80 264 160 294 T320 294 T480 294 T640 294 V400 H0 Z" fill="#0d152a"/>' +
          /* Steel Naval Destroyer Bridge tilted slightly in rough seas */
          '<g transform="rotate(-4 320 220)">' +
            '<path d="M148 250 L492 250 L530 218 L430 214 L408 164 L330 164 L322 124 L298 124 L288 186 L236 186 L220 214 L132 222 Z" fill="#0c1020" stroke="#e5b95c" stroke-width="1.5" stroke-opacity="0.46"/>' +
            '<rect x="342" y="176" width="52" height="10" fill="#f2d179" opacity="0.65"/>' +
            '<line x1="310" y1="124" x2="310" y2="78" stroke="#7f92c2" stroke-width="2.5"/>' +
            '<line x1="286" y1="98" x2="334" y2="98" stroke="#7f92c2" stroke-width="2"/>' +
          '</g>' +
          /* Two brass court-martial steel spheres motif (iconic Queeg reference!) */
          '<circle cx="104" cy="112" r="14" fill="#e5b95c" opacity="0.65"/>' +
          '<circle cx="138" cy="118" r="14" fill="#b084b5" opacity="0.58"/>' +
          '<path d="M60 40 L20 180 M520 20 L460 190 M360 10 L310 150" stroke="#b9cbff" stroke-width="1.5" opacity="0.24"/>';
        return wrapSvg(id, body, '#10152a', '#28244a', '#0c0a18', '#e5b95c');

      case 'sabrina':
        body =
          /* Elegant Long Island champagne estate twilight & Art-Deco lines */
          '<circle cx="320" cy="154" r="90" fill="#e5b95c" opacity="0.22"/>' +
          '<path d="M84 400 V218 L184 186 L248 218 L320 174 L392 218 L456 186 L556 218 V400 Z" fill="#180d22" stroke="#e5b95c" stroke-width="1.2" stroke-opacity="0.34"/>' +
          '<g fill="#f2d179" opacity="0.55">' +
            '<rect x="130" y="256" width="16" height="28" rx="8"/><rect x="176" y="256" width="16" height="28" rx="8"/>' +
            '<rect x="312" y="232" width="16" height="32" rx="8"/>' +
            '<rect x="448" y="256" width="16" height="28" rx="8"/><rect x="494" y="256" width="16" height="28" rx="8"/>' +
          '</g>' +
          /* Sleek vintage coupe glass silhouette + golden effervescence */
          '<path d="M276 310 H364 L344 352 C336 368 304 368 296 352 Z" fill="none" stroke="#f2d179" stroke-width="2.5" opacity="0.82"/>' +
          '<line x1="320" y1="364" x2="320" y2="392" stroke="#f2d179" stroke-width="2.5"/>' +
          '<line x1="296" y1="392" x2="344" y2="392" stroke="#f2d179" stroke-width="2.5"/>' +
          '<circle cx="306" cy="300" r="3" fill="#f2d179" opacity="0.8"/>' +
          '<circle cx="324" cy="284" r="4" fill="#f2d179" opacity="0.68"/>' +
          '<circle cx="338" cy="264" r="2.5" fill="#f2d179" opacity="0.6"/>' +
          /* French Eiffel tower hint glowing softly in upper distance */
          '<path d="M320 44 L302 128 H338 Z" fill="none" stroke="#c97b97" stroke-width="1.5" opacity="0.45"/>';
        return wrapSvg(id, body, '#1b0f26', '#3d1f44', '#120816', '#f2d179');

      case 'harder-they-fall':
        body =
          /* Overhead boxing ring spotlight cone & dramatic horizontal ropes */
          '<polygon points="320,0 138,340 502,340" fill="#f2d179" opacity="0.16"/>' +
          '<rect x="276" y="18" width="88" height="14" rx="4" fill="#2c1733" stroke="#e5b95c" stroke-width="1.5"/>' +
          '<line x1="278" y1="32" x2="362" y2="32" stroke="#fff3c9" stroke-width="3"/>' +
          /* Boxing ring posts & taut ropes */
          '<rect x="74" y="158" width="12" height="190" fill="#120918"/>' +
          '<rect x="554" y="158" width="12" height="190" fill="#120918"/>' +
          '<line x1="80" y1="184" x2="560" y2="184" stroke="#e5b95c" stroke-width="3" opacity="0.65"/>' +
          '<line x1="80" y1="226" x2="560" y2="226" stroke="#c97b97" stroke-width="3" opacity="0.58"/>' +
          '<line x1="80" y1="268" x2="560" y2="268" stroke="#e5b95c" stroke-width="3" opacity="0.52"/>' +
          /* Heavy canvas mat + fedora journalist silhouette standing foreground */
          '<path d="M0 326 L640 326 L640 400 L0 400 Z" fill="#130918"/>' +
          '<ellipse cx="320" cy="316" rx="140" ry="18" fill="#e5b95c" opacity="0.14"/>' +
          '<circle cx="242" cy="196" r="14" fill="#0d0611"/>' +
          '<ellipse cx="242" cy="186" rx="28" ry="5" fill="#0d0611" transform="rotate(-5 242 186)"/>' +
          '<path d="M214 334 L218 228 L242 214 L266 228 L272 334 Z" fill="#0d0611" stroke="#e5b95c" stroke-width="1.2" stroke-opacity="0.45"/>' +
          /* Classic hanging microphone / press camera flash starburst */
          '<circle cx="430" cy="154" r="12" fill="#f2d179" opacity="0.72"/>' +
          '<path d="M430 120 V188 M396 154 H464 M408 132 L452 176 M452 132 L408 176" stroke="#f2d179" stroke-width="1.5" opacity="0.58"/>';
        return wrapSvg(id, body, '#160b1c', '#361a36', '#0d0612', '#e5b95c');

      case 'stage':
        body =
          '<polygon points="180,0 260,340 60,340" fill="#7f92c2" opacity="0.12"/>' +
          '<polygon points="460,0 580,340 380,340" fill="#e5b95c" opacity="0.12"/>' +
          '<path d="M0 0 H126 Q98 186 72 400 H0 Z" fill="#2c1230"/>' +
          '<path d="M640 0 H514 Q542 186 568 400 H640 Z" fill="#2c1230"/>' +
          '<path d="M100 326 H540 L592 400 H48 Z" fill="#180b1f" stroke="#7f92c2" stroke-opacity="0.4"/>' +
          /* Classic theater drama mask silhouettes */
          '<path d="M254 134 C296 134 316 172 308 214 C300 250 272 266 254 266 C236 266 208 250 200 214 C192 172 212 134 254 134 Z" fill="#1d112b" stroke="#7f92c2" stroke-width="2" opacity="0.88"/>' +
          '<path d="M228 182 Q238 172 248 182 M260 182 Q270 172 280 182 M234 226 Q254 244 274 226" stroke="#f2d179" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
          '<path d="M388 150 C428 150 446 186 438 224 C432 256 404 272 388 272 C372 272 344 256 338 224 C330 186 348 150 388 150 Z" fill="#261430" stroke="#e5b95c" stroke-width="2" opacity="0.88"/>' +
          '<path d="M364 196 Q374 188 384 196 M394 196 Q404 188 414 196 M370 242 Q388 228 406 242" stroke="#c97b97" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
        return wrapSvg(id, body, '#150e28', '#2f1c45', '#100818', '#7f92c2');

      case 'award':
        body =
          '<circle cx="320" cy="196" r="108" fill="#f2d179" opacity="0.16"/>' +
          '<path d="M320 68 L348 154 L438 154 L366 206 L392 292 L320 240 L248 292 L274 206 L202 154 L292 154 Z" fill="none" stroke="#f2d179" stroke-width="3" opacity="0.9"/>' +
          '<path d="M320 96 L338 154 L400 154 L350 190 L368 248 L320 212 L272 248 L290 190 L240 154 L302 154 Z" fill="#e5b95c" opacity="0.34"/>' +
          /* Delicate laurel arc branches */
          '<path d="M214 316 C168 264 162 178 206 116" fill="none" stroke="#e5b95c" stroke-width="2.5" stroke-dasharray="10 8" opacity="0.72"/>' +
          '<path d="M426 316 C472 264 478 178 434 116" fill="none" stroke="#e5b95c" stroke-width="2.5" stroke-dasharray="10 8" opacity="0.72"/>' +
          '<rect x="236" y="318" width="168" height="10" rx="5" fill="#e5b95c" opacity="0.55"/>';
        return wrapSvg(id, body, '#1b0f22', '#3f2238', '#120814', '#f2d179');

      case 'life':
        body =
          '<circle cx="484" cy="94" r="34" fill="#f2d179" opacity="0.46"/>' +
          /* Classic NYC brownstone / vintage streetlamp silhouette */
          '<rect x="0" y="138" width="168" height="262" fill="#180d22"/>' +
          '<rect x="46" y="176" width="28" height="44" fill="#e5b95c" opacity="0.35"/>' +
          '<rect x="98" y="176" width="28" height="44" fill="#e5b95c" opacity="0.22"/>' +
          '<rect x="46" y="250" width="28" height="44" fill="#c97b97" opacity="0.32"/>' +
          '<rect x="476" y="156" width="164" height="244" fill="#180d22"/>' +
          '<rect x="518" y="200" width="28" height="42" fill="#e5b95c" opacity="0.32"/>' +
          '<path d="M294 374 V142" stroke="#100816" stroke-width="8"/>' +
          '<path d="M276 142 H312 L306 112 H282 Z" fill="#f2d179" opacity="0.86"/>' +
          '<circle cx="294" cy="128" r="64" fill="#c97b97" opacity="0.22"/>' +
          /* Vintage fountain pen / pocket watch curve accent */
          '<circle cx="386" cy="252" r="44" fill="#1c0e24" stroke="#c97b97" stroke-width="2.5" opacity="0.8"/>' +
          '<line x1="386" y1="252" x2="386" y2="224" stroke="#f2d179" stroke-width="2.5" stroke-linecap="round"/>' +
          '<line x1="386" y1="252" x2="408" y2="262" stroke="#f2d179" stroke-width="2.5" stroke-linecap="round"/>';
        return wrapSvg(id, body, '#1a0e22', '#3c1b39', '#110815', '#c97b97');

      case 'film':
      default:
        body =
          /* Classic 35mm cinema film reel, filmstrip perforations & projector beam */
          '<polygon points="154,196 640,42 640,356" fill="#e5b95c" opacity="0.09"/>' +
          '<rect x="0" y="28" width="640" height="24" fill="#110817" opacity="0.85"/>' +
          '<rect x="0" y="348" width="640" height="24" fill="#110817" opacity="0.85"/>' +
          '<g fill="#b084b5" opacity="0.34">' +
            '<rect x="24" y="34" width="22" height="12" rx="2"/><rect x="74" y="34" width="22" height="12" rx="2"/><rect x="124" y="34" width="22" height="12" rx="2"/><rect x="174" y="34" width="22" height="12" rx="2"/><rect x="224" y="34" width="22" height="12" rx="2"/><rect x="274" y="34" width="22" height="12" rx="2"/><rect x="324" y="34" width="22" height="12" rx="2"/><rect x="374" y="34" width="22" height="12" rx="2"/><rect x="424" y="34" width="22" height="12" rx="2"/><rect x="474" y="34" width="22" height="12" rx="2"/><rect x="524" y="34" width="22" height="12" rx="2"/><rect x="574" y="34" width="22" height="12" rx="2"/>' +
            '<rect x="24" y="354" width="22" height="12" rx="2"/><rect x="74" y="354" width="22" height="12" rx="2"/><rect x="124" y="354" width="22" height="12" rx="2"/><rect x="174" y="354" width="22" height="12" rx="2"/><rect x="224" y="354" width="22" height="12" rx="2"/><rect x="274" y="354" width="22" height="12" rx="2"/><rect x="324" y="354" width="22" height="12" rx="2"/><rect x="374" y="354" width="22" height="12" rx="2"/><rect x="424" y="354" width="22" height="12" rx="2"/><rect x="474" y="354" width="22" height="12" rx="2"/><rect x="524" y="354" width="22" height="12" rx="2"/><rect x="574" y="354" width="22" height="12" rx="2"/>' +
          '</g>' +
          '<g transform="translate(292 200)">' +
            '<circle r="92" fill="#180c20" stroke="#b084b5" stroke-width="4" opacity="0.9"/>' +
            '<circle r="76" fill="none" stroke="#e5b95c" stroke-width="1.5" stroke-dasharray="6 8" opacity="0.5"/>' +
            '<circle cx="0" cy="-42" r="20" fill="#2d1736"/><circle cx="40" cy="-13" r="20" fill="#2d1736"/>' +
            '<circle cx="25" cy="34" r="20" fill="#2d1736"/><circle cx="-25" cy="34" r="20" fill="#2d1736"/>' +
            '<circle cx="-40" cy="-13" r="20" fill="#2d1736"/><circle r="14" fill="#e5b95c"/>' +
          '</g>' +
          '<path d="M380 282 L478 242 L486 260 L388 300 Z" fill="#140919" stroke="#e5b95c" stroke-width="1.2" stroke-opacity="0.48"/>';
        return wrapSvg(id, body, '#160c1f', '#351b40', '#100816', '#b084b5');
    }
  }

  /* Safe inline error handler for <img> tags (zero broken images ever!) */
  function handleImgError(imgEl, key) {
    if (!imgEl || !imgEl.parentNode) return;
    if (imgEl.getAttribute('data-fallback-applied') === '1') return;
    imgEl.setAttribute('data-fallback-applied', '1');
    var holder = document.createElement('div');
    holder.className = 'bogart-art-fallback ' + (imgEl.className || '');
    holder.innerHTML = buildSvg(key);
    var svg = holder.firstElementChild;
    if (svg) {
      svg.setAttribute('class', 'bogart-svg-art ' + (imgEl.className || ''));
      if (imgEl.alt) svg.setAttribute('aria-label', imgEl.alt);
    }
    imgEl.parentNode.replaceChild(holder.firstElementChild || holder, imgEl);
  }

  function buildImgOrSvg(ev, opts) {
    opts = opts || {};
    var key = safeKey(ev && ev.imageKey);
    var altText = opts.decorative
      ? ''
      : ((ev && ev.title ? ev.title : 'Humphrey Bogart') + (ev && ev.year ? ' (' + ev.year + ')' : ''));
    var extraClass = opts.className ? ' ' + escapeAttr(opts.className) : '';
    var loadingAttr = opts.eager === true ? 'eager' : 'lazy';
    var raster = RASTER_META[key];

    if (raster) {
      return (
        '<img src="assets/images/' + key + '.webp"' +
        ' alt="' + escapeAttr(altText) + '"' +
        ' width="' + raster.width + '"' +
        ' height="' + raster.height + '"' +
        ' class="bogart-art-img' + extraClass + '"' +
        ' style="width:100%;height:100%;display:block;object-fit:cover;"' +
        ' loading="' + loadingAttr + '"' +
        ' decoding="async"' +
        ' onerror="window.BogartTimeline.Artwork.handleImgError(this,&#39;' + key + '&#39;)"' +
        '/>'
      );
    }

    return buildSvg(key);
  }

  function getBackdropUrl() {
    return 'assets/images/backdrop-noir.webp';
  }

  function getCardImageHtml(event, opts) {
    return buildImgOrSvg(event, opts);
  }

  function getModalMediaHtml(event) {
    var ev = event || {};
    var key = safeKey(ev.imageKey);
    var mediaInner = buildImgOrSvg(ev, { eager: true, className: 'modal-poster-img' });

    var ribbonHtml = '';
    if (ev.oscarWinner) {
      ribbonHtml =
        '<div class="modal-media-ribbon modal-media-ribbon--oscar" aria-label="Óskarsverðlaunahafi" style="position:absolute;top:12px;left:12px;z-index:2;display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;font-size:10.5px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#1d1204;background:linear-gradient(135deg,#f8df96 0%,#e5b95c 55%,#c89634 100%);box-shadow:0 6px 18px rgba(0,0,0,0.48),0 0 14px rgba(229,185,92,0.42);">' +
          '<span class="ribbon-icon" aria-hidden="true">🏆</span> ÓSKARSVERÐLAUN' +
        '</div>';
    } else if (ev.oscarNominee) {
      ribbonHtml =
        '<div class="modal-media-ribbon modal-media-ribbon--nominee" aria-label="Óskarsverðlaunatilnefning" style="position:absolute;top:12px;left:12px;z-index:2;display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;font-size:10.5px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#f7e4b2;background:rgba(28,15,34,0.86);border:1px solid rgba(242,209,121,0.58);backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(0,0,0,0.45);">' +
          '<span class="ribbon-icon" aria-hidden="true">★</span> TILNEFNING' +
        '</div>';
    } else if (ev.signatureRole) {
      ribbonHtml =
        '<div class="modal-media-ribbon modal-media-ribbon--signature" aria-label="Lykilhlutverk" style="position:absolute;top:12px;left:12px;z-index:2;display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;font-size:10.5px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#1d1204;background:linear-gradient(135deg,#f2d179 0%,#e5b95c 100%);box-shadow:0 6px 18px rgba(0,0,0,0.48),0 0 12px rgba(229,185,92,0.34);">' +
          '<span class="ribbon-icon" aria-hidden="true">★</span> LYKILHLUTVERK' +
        '</div>';
    }

    var captionParts = [];
    if (ev.role) captionParts.push(ev.role);
    if (ev.year) captionParts.push(String(ev.year));
    var captionText = captionParts.length
      ? captionParts.join(' · ')
      : (ev.dateLabel || ev.subtitle || 'Humphrey Bogart');

    var frameClass = 'modal-poster-frame';
    if (key === 'bogart-portrait') frameClass += ' modal-poster-frame--portrait';
    if (ev.signatureRole) frameClass += ' modal-poster-frame--signature';
    if (ev.oscarWinner) frameClass += ' modal-poster-frame--oscar';

    return (
      '<figure class="' + frameClass + '" style="position:relative;margin:0;border-radius:10px;overflow:hidden;border:1px solid rgba(229,185,92,' + (ev.signatureRole || ev.oscarWinner ? '0.62' : '0.26') + ');background:#140b18;box-shadow:0 16px 38px rgba(4,1,8,0.68);">' +
        '<div class="modal-poster-media" style="position:relative;width:100%;aspect-ratio:' + (key === 'bogart-portrait' ? '4 / 5' : '16 / 10') + ';overflow:hidden;background:#120917;">' +
          mediaInner +
          '<div class="modal-poster-vignette" aria-hidden="true" style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 52%,rgba(8,3,12,0.58) 100%),linear-gradient(180deg,transparent 62%,rgba(14,7,19,0.88) 100%);"></div>' +
          ribbonHtml +
        '</div>' +
        '<figcaption class="modal-poster-caption" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;font-size:11.5px;letter-spacing:0.06em;text-transform:uppercase;color:#dfd4e5;background:rgba(20,11,24,0.92);border-top:1px solid rgba(255,255,255,0.1);">' +
          '<span style="color:#f2d179;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(ev.title || '') + '</span>' +
          '<span style="color:#baa8c5;flex-shrink:0;">' + escapeHtml(captionText) + '</span>' +
        '</figcaption>' +
      '</figure>'
    );
  }

  function getSupportedKeys() {
    return ALL_KEYS.slice();
  }

  window.BogartTimeline = window.BogartTimeline || {};
  window.BogartTimeline.Artwork = {
    getBackdropUrl: getBackdropUrl,
    getCardImageHtml: getCardImageHtml,
    getModalMediaHtml: getModalMediaHtml,
    getSupportedKeys: getSupportedKeys,
    getSvgFallbackHtml: function (key) { return buildSvg(key); },
    handleImgError: handleImgError
  };
})();
