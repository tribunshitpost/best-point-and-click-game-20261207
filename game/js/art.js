// art.js — every background and character is painted here with canvas
// vector shapes: no external images. Palette: indigo dusk sky, warm amber
// lamps, teal awning — a Jakarta alley at midnight.
export function createArt() {
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function sky(ctx, t, dawn) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    if (dawn) {
      g.addColorStop(0, '#3a2a6b');
      g.addColorStop(0.55, '#c96a4a');
      g.addColorStop(1, '#ffd98a');
    } else {
      g.addColorStop(0, '#0d0a2e');
      g.addColorStop(0.55, '#241a4d');
      g.addColorStop(1, '#4a2a5e');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
    // stars
    if (!dawn) {
      ctx.fillStyle = 'rgba(255,255,220,0.85)';
      for (let i = 0; i < 70; i++) {
        const x = (i * 173 + 41) % 1280;
        const y = (i * 97 + 23) % 260;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i));
        ctx.globalAlpha = tw * 0.8;
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
      // moon
      ctx.fillStyle = '#ffeec2';
      ctx.beginPath(); ctx.arc(1120, 92, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,238,194,0.18)';
      ctx.beginPath(); ctx.arc(1120, 92, 52, 0, Math.PI * 2); ctx.fill();
    } else {
      // rising sun
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(640, 300, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,140,0.25)';
      ctx.beginPath(); ctx.arc(640, 300, 90, 0, Math.PI * 2); ctx.fill();
    }
  }

  function rain(ctx, drops) {
    ctx.strokeStyle = 'rgba(180,200,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const d of drops) {
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 3, d.y + 14);
    }
    ctx.stroke();
  }

  function alleyWalls(ctx) {
    // left and right alley walls
    ctx.fillStyle = '#1c1436';
    ctx.fillRect(0, 0, 90, 720);
    ctx.fillRect(1190, 0, 90, 720);
    ctx.fillStyle = '#2a1e4d';
    ctx.fillRect(0, 0, 8, 720);
    ctx.fillRect(1272, 0, 8, 720);
    // brick hints
    ctx.strokeStyle = 'rgba(255,200,120,0.08)';
    ctx.lineWidth = 1;
    for (let y = 40; y < 700; y += 46) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(90, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1190, y); ctx.lineTo(1280, y); ctx.stroke();
    }
    // wet cobble floor
    const g = ctx.createLinearGradient(0, 560, 0, 720);
    g.addColorStop(0, '#2c2148');
    g.addColorStop(1, '#17102e');
    ctx.fillStyle = g;
    ctx.fillRect(90, 560, 1100, 160);
    ctx.fillStyle = 'rgba(255,190,90,0.06)';
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.ellipse(180 + i * 85, 640 + (i % 3) * 22, 46, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function stringLights(ctx, t) {
    ctx.strokeStyle = '#3a2a55';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(90, 60);
    ctx.quadraticCurveTo(640, 150, 1190, 60);
    ctx.stroke();
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const x = 90 + u * 1100;
      const y = 60 + Math.sin(u * Math.PI) * 52;
      const glow = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.7);
      ctx.fillStyle = `rgba(255,190,90,${glow})`;
      ctx.beginPath(); ctx.arc(x, y + 8, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,190,90,${glow * 0.25})`;
      ctx.beginPath(); ctx.arc(x, y + 8, 14, 0, Math.PI * 2); ctx.fill();
    }
  }

  function hangingLamp(ctx, x, y, t) {
    ctx.strokeStyle = '#1a1030';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 90); ctx.lineTo(x, y - 18); ctx.stroke();
    const flick = 0.85 + 0.15 * Math.sin(t * 7 + x);
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 110);
    glow.addColorStop(0, `rgba(255,180,70,${0.22 * flick})`);
    glow.addColorStop(1, 'rgba(255,180,70,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c98a2e';
    ctx.beginPath();
    ctx.moveTo(x - 34, y - 18); ctx.lineTo(x + 34, y - 18);
    ctx.lineTo(x + 22, y + 6); ctx.lineTo(x - 22, y + 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,220,130,${0.95 * flick})`;
    ctx.beginPath(); ctx.arc(x, y + 2, 12, 0, Math.PI * 2); ctx.fill();
  }

  function awning(ctx) {
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(90, 120, 1100, 26);
    ctx.fillStyle = '#0d5c56';
    for (let x = 90; x < 1190; x += 55) {
      ctx.beginPath();
      ctx.moveTo(x, 146); ctx.lineTo(x + 55, 146);
      ctx.lineTo(x + 55, 168); ctx.lineTo(x + 27, 158); ctx.lineTo(x, 168);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#f5e9c8';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('W A R U N G   S E N J A', 640, 112);
    ctx.fillStyle = '#8fd6c9';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('kopi · cerita · tengah malam', 640, 140);
  }

  function counter(ctx) {
    // wooden counter
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(150, 470, 980, 22);
    ctx.fillStyle = '#6e4a26';
    ctx.fillRect(150, 492, 980, 96);
    ctx.fillStyle = '#4a2f16';
    ctx.fillRect(150, 492, 980, 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    for (let x = 180; x < 1130; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x, 584); ctx.stroke();
    }
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(150, 470, 980, 5);
  }

  function stoveAndKettle(ctx, S) {
    // stove
    ctx.fillStyle = '#2e2a33';
    rr(ctx, 210, 420, 130, 50, 8); ctx.fill();
    ctx.fillStyle = '#3d3742';
    ctx.fillRect(226, 404, 98, 16);
    if (S.flags.stoveOn) {
      const f = Math.random();
      ctx.fillStyle = 'rgba(255,140,40,0.9)';
      ctx.beginPath();
      ctx.moveTo(246, 404);
      ctx.quadraticCurveTo(258 + f * 8, 372, 276, 404);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,90,0.9)';
      ctx.beginPath();
      ctx.moveTo(256, 404);
      ctx.quadraticCurveTo(264, 384, 272, 404);
      ctx.closePath(); ctx.fill();
    }
    // brass kettle
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(275, 392, 26, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(249, 392, 52, 8);
    ctx.fillStyle = '#a8841c';
    ctx.beginPath(); ctx.moveTo(249, 392); ctx.lineTo(232, 372); ctx.lineTo(238, 366); ctx.lineTo(252, 384); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6d1a';
    ctx.fillRect(268, 360, 14, 8);
    if (S.flags.kettleBoiled) {
      ctx.strokeStyle = 'rgba(240,240,255,0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(236, 366);
      ctx.quadraticCurveTo(226, 330, 236, 300);
      ctx.quadraticCurveTo(246, 330, 236, 300);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(250, 360);
      ctx.quadraticCurveTo(244, 322, 254, 292);
      ctx.stroke();
    }
  }

  function coffeeJars(ctx) {
    ctx.fillStyle = 'rgba(210,180,140,0.85)';
    rr(ctx, 380, 420, 44, 50, 6); ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(384, 438, 36, 32);
    ctx.fillStyle = '#8a6d3a';
    ctx.fillRect(380, 414, 44, 8);
    ctx.fillStyle = '#f5e9c8';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KOPI', 402, 460);
    // cup stack
    ctx.fillStyle = '#f5ead0';
    for (let i = 0; i < 3; i++) {
      rr(ctx, 440 + i * 4, 448 - i * 12, 34, 12, 4); ctx.fill();
    }
  }

  function radio(ctx, S) {
    ctx.fillStyle = '#7a4a2a';
    rr(ctx, 900, 416, 120, 54, 8); ctx.fill();
    ctx.fillStyle = '#2e1c10';
    rr(ctx, 912, 426, 52, 34, 4); ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.arc(938, 443, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8d9ae';
    ctx.beginPath(); ctx.arc(992, 438, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(992, 462, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath(); ctx.arc(992, 438, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(992, 462, 5, 0, Math.PI * 2); ctx.fill();
    if (S.flags.radioTuned) {
      ctx.strokeStyle = 'rgba(255,200,90,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(938, 443, 10 + Math.sin(S.time * 4) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#8fd6c9';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('♪ keroncong senja ♪', 900, 402);
    }
    // antenna
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(1006, 420); ctx.lineTo(1030, 384); ctx.stroke();
  }

  function menuBoard(ctx) {
    ctx.fillStyle = '#241a12';
    rr(ctx, 560, 190, 210, 130, 8); ctx.fill();
    ctx.strokeStyle = '#c98a2e';
    ctx.lineWidth = 3;
    rr(ctx, 560, 190, 210, 130, 8); ctx.stroke();
    ctx.fillStyle = '#f5e9c8';
    ctx.textAlign = 'center';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('MENU MALAM INI', 665, 218);
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Kopi Tubruk .......... pahit', 665, 248);
    ctx.fillText('Kopi Gula Aren ....... manis', 665, 274);
    ctx.fillText('Kopi Susu ............ rindu', 665, 300);
    ctx.fillStyle = '#8fd6c9';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText('hanya untuk yang sudah tiada', 665, 322);
  }

  function door(ctx, label) {
    ctx.fillStyle = '#3a2418';
    rr(ctx, 1100, 240, 86, 230, 6); ctx.fill();
    ctx.fillStyle = '#4a2f1e';
    ctx.fillRect(1112, 252, 62, 206);
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(1118, 360, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5e9c8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 1143, 232);
  }

  function drawer(ctx) {
    ctx.fillStyle = '#4a2f16';
    rr(ctx, 1080, 470, 50, 22, 4); ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(1100, 478, 10, 5);
  }

  function ghostChair(ctx, S) {
    // empty chair for the visiting ghost
    ctx.fillStyle = '#3a2a1e';
    ctx.fillRect(760, 380, 12, 90);
    ctx.fillRect(836, 380, 12, 90);
    ctx.fillRect(754, 372, 100, 12);
    ctx.fillRect(754, 420, 100, 10);
    if (S.guest < 3) {
      ctx.fillStyle = 'rgba(255,210,120,0.10)';
      ctx.beginPath();
      ctx.ellipse(800, 400, 70, 60, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawRara(ctx, S) {
    const r = S.rara;
    const bobY = r.walking ? Math.abs(Math.sin(r.bob)) * 4 : 0;
    const x = r.x;
    const y = (r.y || 606) - bobY;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r.dir, 1);
    // legs (walking swing)
    const swing = r.walking ? Math.sin(r.bob) * 8 : 0;
    ctx.strokeStyle = '#2a1e3a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-4 + swing, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -34); ctx.lineTo(4 - swing, 0); ctx.stroke();
    // apron dress (teal)
    ctx.fillStyle = '#0f766e';
    ctx.beginPath();
    ctx.moveTo(-14, -78); ctx.lineTo(14, -78);
    ctx.lineTo(20, -30); ctx.lineTo(-20, -30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f5e9c8';
    ctx.fillRect(-14, -62, 28, 8);
    // arms
    ctx.strokeStyle = '#e8b48a';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-12, -72); ctx.lineTo(-18, -44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -72); ctx.lineTo(18, -44); ctx.stroke();
    // head + bun
    ctx.fillStyle = '#e8b48a';
    ctx.beginPath(); ctx.arc(0, -92, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1a12';
    ctx.beginPath(); ctx.arc(0, -96, 13, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -108, 6, 0, Math.PI * 2); ctx.fill();
    // hair tie
    ctx.fillStyle = '#c98a2e';
    ctx.fillRect(-3, -106, 6, 3);
    ctx.restore();
  }

  function drawGhost(ctx, S, kind) {
    const x = 800;
    const y = 470;
    const fade = S.endingFade !== undefined ? S.endingFade : 1;
    ctx.save();
    ctx.globalAlpha = 0.82 * fade;
    // glow
    const g = ctx.createRadialGradient(x, y - 60, 10, x, y - 60, 110);
    g.addColorStop(0, 'rgba(180,220,255,0.35)');
    g.addColorStop(1, 'rgba(180,220,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 120, y - 180, 240, 220);
    // body (translucent sheet)
    ctx.fillStyle = 'rgba(220,235,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(x - 34, y - 118);
    ctx.quadraticCurveTo(x - 40, y - 170, x, y - 172);
    ctx.quadraticCurveTo(x + 40, y - 170, x + 34, y - 118);
    ctx.lineTo(x + 26, y);
    ctx.quadraticCurveTo(x + 13, y - 12, x, y);
    ctx.quadraticCurveTo(x - 13, y - 12, x - 26, y);
    ctx.closePath(); ctx.fill();
    // face
    ctx.fillStyle = '#1a2a3a';
    ctx.beginPath(); ctx.arc(x - 11, y - 142, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 11, y - 142, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1a2a3a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y - 132, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    if (kind === 0) {
      // Pak Darma: cap + moustache
      ctx.fillStyle = '#5a3a1e';
      ctx.fillRect(x - 24, y - 168, 48, 10);
      ctx.beginPath(); ctx.ellipse(x, y - 168, 24, 8, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#1a2a3a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 8, y - 128); ctx.quadraticCurveTo(x, y - 124, x + 8, y - 128); ctx.stroke();
    } else if (kind === 1) {
      // Bu Lastri: kebaya sash + bun
      ctx.strokeStyle = '#c96a8a';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(x - 30, y - 120); ctx.lineTo(x + 30, y - 88); ctx.stroke();
      ctx.fillStyle = '#3a2a4a';
      ctx.beginPath(); ctx.arc(x, y - 172, 8, 0, Math.PI * 2); ctx.fill();
    } else {
      // Dimas: guitar
      ctx.strokeStyle = '#c98a2e';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 44, y - 60); ctx.lineTo(x + 20, y - 96); ctx.stroke();
      ctx.fillStyle = '#7a4a2a';
      ctx.beginPath(); ctx.ellipse(x - 40, y - 52, 16, 12, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a2a1a';
      ctx.beginPath(); ctx.arc(x, y - 168, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawOyen(ctx, S, x, y) {
    const purr = S.flags.oyenPurr ? Math.sin(S.time * 10) * 1.5 : 0;
    ctx.save();
    ctx.translate(x, y + purr);
    // tail up
    ctx.strokeStyle = '#e8821e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(26, -6); ctx.quadraticCurveTo(40, -26, 34, -40); ctx.stroke();
    // body
    ctx.fillStyle = '#e8821e';
    ctx.beginPath(); ctx.ellipse(0, -14, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
    // stripes
    ctx.strokeStyle = '#b45a10';
    ctx.lineWidth = 3;
    for (const sx of [-14, -4, 6]) {
      ctx.beginPath(); ctx.moveTo(sx, -26); ctx.lineTo(sx, -6); ctx.stroke();
    }
    // head
    ctx.beginPath(); ctx.arc(30, -28, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(20, -38); ctx.lineTo(23, -48); ctx.lineTo(28, -38); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(32, -38); ctx.lineTo(36, -48); ctx.lineTo(40, -38); ctx.closePath(); ctx.fill();
    // eyes (green, watching)
    ctx.fillStyle = '#7ee787';
    ctx.beginPath(); ctx.arc(26, -30, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(35, -30, 2.5, 0, Math.PI * 2); ctx.fill();
    // nose
    ctx.fillStyle = '#c96a8a';
    ctx.beginPath(); ctx.moveTo(31, -25); ctx.lineTo(35, -25); ctx.lineTo(33, -22); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function hotspotMarkers(ctx, hotspots, t) {
    for (const h of hotspots) {
      if (h.hidden) continue;
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const pulse = 0.45 + 0.3 * Math.sin(t * 2.4 + cx);
      const active = h.id === 'ghost' || h.hot;
      ctx.save();
      ctx.globalAlpha = h.hovered ? 0.95 : pulse;
      ctx.strokeStyle = '#ffd24d';
      ctx.lineWidth = h.hovered ? 3 : 2;
      ctx.beginPath(); ctx.arc(cx, cy, (h.hovered ? 26 : 20) + Math.sin(t * 2.4) * 2, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,210,77,0.18)';
      ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd24d';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(h.icon || '✦', cx, cy + 5);
      ctx.restore();
      void active;
    }
  }

  // ---- kitchen ----
  function drawKitchen(ctx, S) {
    sky(ctx, S.time, false);
    ctx.fillStyle = '#1c1436';
    ctx.fillRect(0, 0, 1280, 720);
    // tiled wall
    ctx.fillStyle = '#241a3d';
    ctx.fillRect(90, 0, 1100, 560);
    ctx.strokeStyle = 'rgba(255,200,120,0.07)';
    for (let y = 0; y < 560; y += 40) { ctx.beginPath(); ctx.moveTo(90, y); ctx.lineTo(1190, y); ctx.stroke(); }
    for (let x = 90; x < 1190; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke(); }
    ctx.fillStyle = '#2c2148';
    ctx.fillRect(90, 560, 1100, 160);
    hangingLamp(ctx, 640, 120, S.time);
    // shelves with jars
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(180, 240, 420, 14);
    ctx.fillRect(180, 360, 420, 14);
    const jars = [
      { x: 200, c: '#c96a2e', label: 'JAHE' },
      { x: 280, c: '#8a5a2a', label: 'GULA' },
      { x: 360, c: '#e8d9ae', label: 'SUSU' },
      { x: 440, c: '#4a7a5a', label: 'PANDAN' },
    ];
    jars.forEach((j) => {
      ctx.fillStyle = j.c;
      rr(ctx, j.x, 190, 56, 50, 6); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(j.x, 218, 56, 22);
      ctx.fillStyle = '#f5e9c8';
      ctx.font = '10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(j.label, j.x + 28, 232);
    });
    // second shelf jars
    ctx.fillStyle = '#7a5a3a';
    rr(ctx, 200, 310, 50, 50, 6); ctx.fill();
    ctx.fillStyle = '#c9a227';
    rr(ctx, 280, 310, 50, 50, 6); ctx.fill();
    ctx.fillStyle = '#e8d9ae';
    ctx.font = '10px Georgia, serif';
    ctx.fillText('TEH', 225, 340);
    ctx.fillText('REMPAH', 305, 340);
    // old photo on the wall
    const px = 760, py = 170;
    if (!S.flags.photoMoved) {
      ctx.fillStyle = '#6e4a26';
      ctx.fillRect(px - 8, py - 8, 116, 136);
      ctx.fillStyle = '#d9c9a8';
      ctx.fillRect(px, py, 100, 120);
      ctx.fillStyle = '#8a7a5a';
      ctx.beginPath(); ctx.arc(px + 50, py + 46, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a4a3a';
      ctx.fillRect(px + 24, py + 78, 52, 42);
      ctx.fillStyle = '#3a2a1a';
      ctx.font = 'italic 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Warung Senja, 1987', px + 50, py + 108);
    } else {
      // photo slid aside, keyhole behind
      ctx.fillStyle = '#6e4a26';
      ctx.fillRect(px + 96, py - 8, 116, 136);
      ctx.fillStyle = '#d9c9a8';
      ctx.fillRect(px + 104, py, 100, 120);
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(px - 40, py + 40, 60, 46);
      ctx.fillStyle = '#c9a227';
      ctx.beginPath(); ctx.arc(px - 10, py + 58, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(px - 13, py + 58, 6, 14);
      if (!S.flags.boxOpen) {
        ctx.fillStyle = '#c9a227';
        ctx.font = 'bold 22px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('🗝', px - 10, py + 40);
      }
    }
    // locked box on the counter (counter top at y=470)
    ctx.fillStyle = '#4a2f16';
    rr(ctx, 700, 400, 150, 70, 8); ctx.fill();
    ctx.fillStyle = '#6e4a26';
    ctx.fillRect(700, 400, 150, 16);
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(764, 428, 22, 26);
    ctx.beginPath(); ctx.arc(775, 436, 6, 0, Math.PI * 2); ctx.fill();
    if (S.flags.boxOpen) {
      ctx.fillStyle = '#c96a2e';
      rr(ctx, 720, 372, 110, 28, 6); ctx.fill();
      ctx.fillStyle = '#f5e9c8';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('GULA AREN', 775, 390);
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(764, 428, 22, 8);
    }
    // back door to stall
    door(ctx, 'KE WARUNG');
    // kitchen counter (Rara stands behind it, like at the stall)
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(150, 470, 900, 18);
    ctx.fillStyle = '#6e4a26';
    ctx.fillRect(150, 488, 900, 60);
    drawOyen(ctx, S, 980, 470);
  }

  // ---- rooftop / ending ----
  function drawRooftop(ctx, S) {
    sky(ctx, S.time, true);
    // rooftops silhouette
    ctx.fillStyle = '#2a1a44';
    ctx.fillRect(0, 480, 1280, 240);
    ctx.fillStyle = '#1c1236';
    for (let i = 0; i < 8; i++) {
      const x = i * 170;
      const h = 60 + ((i * 53) % 70);
      ctx.fillRect(x, 480 - h, 150, 260);
      ctx.fillRect(x + 20, 480 - h - 24, 40, 24);
    }
    // water tower
    ctx.fillStyle = '#241a3d';
    ctx.fillRect(1020, 300, 90, 180);
    ctx.beginPath(); ctx.ellipse(1065, 300, 60, 26, 0, Math.PI, 0); ctx.fill();
    // sign
    ctx.fillStyle = '#c98a2e';
    ctx.fillRect(90, 150, 300, 60);
    ctx.fillStyle = '#14102b';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('WARUNG SENJA', 240, 188);
    // ghosts fading, smiling
    if (S.guest >= 3) {
      S.endingFade = S.endingFade === undefined ? 1 : S.endingFade;
      for (let i = 0; i < 3; i++) {
        const gx = 480 + i * 160;
        ctx.save();
        ctx.globalAlpha = 0.7 * S.endingFade;
        ctx.fillStyle = 'rgba(220,235,255,0.9)';
        ctx.beginPath();
        ctx.moveTo(gx - 30, 470);
        ctx.quadraticCurveTo(gx - 36, 400, gx, 396);
        ctx.quadraticCurveTo(gx + 36, 400, gx + 30, 470);
        ctx.lineTo(gx + 22, 470);
        ctx.quadraticCurveTo(gx + 10, 458, gx, 470);
        ctx.quadraticCurveTo(gx - 10, 458, gx - 22, 470);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#1a2a3a';
        ctx.beginPath(); ctx.arc(gx - 9, 424, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(gx + 9, 424, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#1a2a3a';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(gx, 434, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.restore();
      }
    }
    // Rara + Oyen on the rooftop, standing on the roofline above the dialogue
    drawRara(ctx, { ...S, rara: { ...S.rara, x: 300, y: 500, dir: 1, walking: false, bob: 0 } });
    drawOyen(ctx, S, 380, 500);
  }

  function drawStall(ctx, S, hotspots) {
    sky(ctx, S.time, false);
    alleyWalls(ctx);
    rain(ctx, S.rain);
    awning(ctx);
    stringLights(ctx, S.time);
    hangingLamp(ctx, 640, 210, S.time);
    menuBoard(ctx);
    door(ctx, 'DAPUR');
    counter(ctx);
    stoveAndKettle(ctx, S);
    coffeeJars(ctx);
    radio(ctx, S);
    drawer(ctx);
    ghostChair(ctx, S);
    drawOyen(ctx, S, 560, 470);
    if (S.guest < 3) drawGhost(ctx, S, S.guest);
    drawRara(ctx, S);
    hotspotMarkers(ctx, hotspots, S.time);
  }

  function draw(ctx, S, hotspots) {
    ctx.clearRect(0, 0, 1280, 720);
    if (S.scene === 'stall') drawStall(ctx, S, hotspots);
    else if (S.scene === 'kitchen') {
      drawKitchen(ctx, S);
      drawRara(ctx, S);
      hotspotMarkers(ctx, hotspots, S.time);
    } else {
      drawRooftop(ctx, S);
    }
  }

  return { draw, drawGhost, drawOyen, drawRara };
}
