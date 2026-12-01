// Formas geométricas de diagnóstico, no imágenes ni texturas de producción.
function courtroom(r) {
  r(0, 0, 640, 360, 0x302238);
  r(0, 44, 640, 171, 0x4c3042);
  r(0, 201, 640, 43, 0x613c42);
  r(0, 244, 640, 116, 0x33232a);
  for (let x = 0; x < 640; x += 106) {
    r(x + 10, 48, 63, 149, 0x382739);
    r(x + 13, 50, 57, 143, 0x573548);
    r(x + 18, 56, 47, 130, 0x513144);
    r(x + 85, 42, 9, 175, 0x75485a);
    r(x + 94, 42, 4, 175, 0x261c2c);
  }
  r(0, 40, 640, 8, 0x8c5861);
  r(0, 48, 640, 3, 0x342135);
  r(0, 199, 640, 4, 0xa66961);
  r(0, 220, 640, 5, 0x2b1d28);
  for (let y = 248; y < 360; y += 14) r(0, y, 640, 1, 0x4d3131);
  // Ventanal, estrado y emblema central.
  r(257, 64, 126, 122, 0x261d2d);
  r(264, 68, 112, 109, 0xa37060);
  r(270, 74, 100, 98, 0x72495a);
  for (let x = 274; x < 365; x += 19) r(x, 80, 14, 86, 0x855464);
  r(281, 154, 78, 55, 0x482939);
  r(241, 178, 158, 49, 0x472933);
  r(235, 174, 170, 8, 0xb9795f);
  r(247, 186, 146, 33, 0x6f413f);
  r(257, 192, 126, 21, 0x51323b);
  r(318, 94, 4, 43, 0xf2bc76);
  r(296, 105, 48, 3, 0xf2bc76);
  r(307, 136, 26, 3, 0xf2bc76);
  for (const x of [297, 339]) {
    r(x, 108, 2, 16, 0xf2bc76);
    r(x - 7, 122, 16, 3, 0xf2bc76);
    r(x - 4, 125, 10, 2, 0xf2bc76);
  }
  for (const x of [94, 538]) {
    r(x - 7, 88, 22, 27, 0x76484a);
    r(x, 92, 8, 15, 0xf3ba73);
    r(x - 3, 105, 14, 4, 0x39283a);
  }
}

function character(r, alias) {
  const dark = alias.endsWith('_dark');
  const woman = alias.startsWith('woman_');
  const skin = dark ? 0xa96956 : 0xe8ac89;
  const light = dark ? 0xc38563 : 0xffc6a0;
  const coat = woman ? 0x3f726e : 0x655379;
  const hair = dark ? 0x2c1e2c : 0x57373a;
  const ink = 0x211926;
  r(13, 99, 56, 9, 0x291f2c);
  r(12, 67, 58, 36, ink);
  r(19, 60, 44, 9, ink);
  r(16, 71, 50, 31, coat);
  r(22, 65, 38, 10, coat);
  r(34, 65, 14, 26, 0xd9bb9e);
  r(39, 75, 5, 17, woman ? 0x72414f : 0x9f5960);
  r(20, 16, 42, woman ? 53 : 42, ink);
  r(25, 11, 32, 13, ink);
  r(24, 22, 34, woman ? 42 : 34, hair);
  r(29, 26, 24, 31, skin);
  r(32, 29, 20, 22, light);
  r(29, 23, 25, 7, hair);
  r(35, 36, 3, 4, ink);
  r(46, 36, 3, 4, ink);
  r(39, 48, 8, 2, 0x863d42);
  r(36, 54, 10, 11, skin);
  if (woman) {
    r(25, 47, 3, 4, 0xeab56d);
    r(54, 47, 3, 4, 0xeab56d);
  }
}

export function drawPlaceholder(g, alias, w, h) {
  const r = (x, y, width, height, color) => {
    if (width > 0 && height > 0) g.rect(x, y, width, height).fill(color);
  };
  const ink = 0x2b1c2d;
  const gold = 0xe9b470;
  if (alias === 'court' || /^(man|woman)_/.test(alias)) {
    const [artWidth, artHeight] = alias === 'court' ? [640, 360] : [82, 116];
    const scale = Math.min(w / artWidth, h / artHeight);
    g.scale.set(scale);
    g.position.set((w - artWidth * scale) / 2, (h - artHeight * scale) / 2);
    if (alias === 'court') courtroom(r);
    else character(r, alias);
  } else if (alias === 'desk') {
    g.poly([0, 36, 45, 0, w - 45, 0, w, 36, w, h, 0, h]).fill(ink);
    g.poly([5, 35, 46, 4, w - 46, 4, w - 5, 35]).fill(0x8d514a);
    r(0, 38, w, 5, 0xbc7655);
    r(9, 46, w - 18, h - 50, 0x66383e);
    for (let x = 21; x < w - 80; x += 94) {
      r(x, 54, 86, h - 64, 0x8f5047);
      r(x + 3, 57, 80, h - 70, 0x59323a);
    }
  } else if (alias === 'book_closed') {
    r(5, 4, w - 10, h - 9, ink);
    r(9, 7, w - 18, h - 15, 0x325958);
    r(13, 9, 3, h - 20, gold);
    r(28, 13, 20, 2, gold);
    r(33, 18, 10, 2, gold);
    r(10, h - 10, w - 20, 3, 0xd2b48c);
  } else if (alias === 'letter_closed') {
    r(4, 4, w - 8, h - 9, ink);
    r(7, 6, w - 14, h - 15, 0xe2bc8b);
    g.poly([8, 7, w - 8, 7, w / 2, 22]).fill(0xf8d8a6);
    r(w / 2 - 5, 15, 10, 8, 0xa34652);
    r(w / 2 - 2, 16, 4, 3, 0xd26c63);
  } else if (alias === 'gavel') {
    g.poly([24, 15, 68, 32, 66, 38, 21, 22]).fill(ink);
    g.poly([25, 17, 65, 33, 64, 35, 23, 21]).fill(0xb97856);
    r(12, 9, 23, 19, ink);
    r(15, 7, 5, 23, 0xb57553);
    r(27, 7, 5, 23, 0xb57553);
    r(20, 11, 7, 15, 0x7f4a43);
  } else if (alias === 'gavel_base') {
    r(2, 3, w - 4, h - 4, ink);
    r(5, 3, w - 10, 4, 0xc28962);
    r(6, 7, w - 12, 4, 0x784637);
  } else {
    r(0, 0, w, h, ink);
    r(2, 2, w - 4, h - 4, 0xbe895d);
    r(6, 6, w - 12, h - 12, alias === 'book_open' ? 0xf4d7aa : 0x352638);
    if (alias === 'book_open') r(w / 2 - 1, 8, 2, h - 16, 0xc49166);
    if (alias.startsWith('bubble_')) {
      const x = alias.endsWith('left') ? w * 0.28 : alias.endsWith('right') ? w * 0.72 : w / 2;
      g.poly([x - 12, h - 3, x + 12, h - 3, x, h + 10]).fill(0xbe895d);
    }
  }
}
