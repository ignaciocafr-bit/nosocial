import React, { useEffect, useRef, useState } from 'react';

const DURATION_MS = 18000;
const W = 540; // Proporción 9:16 (se exporta a 1080x1920 escalando x2 o directo a 540x960)
const H = 960;

const SCENES = [
  { start: 0, end: 2500, label: '01 // INTRO', tag: 'NO//SOCIAL · ARCHIVE // SOUND' },
  { start: 2500, end: 6000, label: '02 // FEED', tag: 'FILTER BY ARCHIVE · SHOP ↗' },
  { start: 6000, end: 9500, label: '03 // COMMENTS', tag: 'ZERO NOISE · FULL CONTROL' },
  { start: 9500, end: 13000, label: '04 // MAP & RADIO', tag: 'EVENTS · LIVE RADIO' },
  { start: 13000, end: 16000, label: '05 // DMS & PROFILE', tag: 'DIRECT ARCHIVE · PRIVATE' },
  { start: 16000, end: 18000, label: '06 // OUTRO', tag: 'ENTER · INDEX.01' },
];

function drawCutBox(ctx, x, y, w, h, cut = 10) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

function renderFrame(ctx, tMs) {
  const t = ((tMs % DURATION_MS) + DURATION_MS) % DURATION_MS;
  const glitch = Math.sin(t * 0.045) > 0.92 || (t % 2500 < 90);

  // Fondo base
  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, W, H);

  // Grid sutil
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 36) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y < H; y += 36) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // Header fijo
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, W, 86);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.moveTo(0, 86); ctx.lineTo(W, 86); ctx.stroke();

  ctx.font = '900 22px monospace';
  ctx.fillStyle = '#f4f4f4';
  ctx.fillText('NO//SOCIAL', 24, 44);

  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.strokeRect(184, 24, 78, 24);
  ctx.font = '700 11px monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('INDEX.01', 195, 40);

  // Badge ALERTS
  const alertPulse = t >= 900 && t <= 3200;
  ctx.fillStyle = alertPulse ? '#f4f4f4' : '#050505';
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(W - 146, 22, 122, 28);
  ctx.strokeRect(W - 146, 22, 122, 28);
  ctx.fillStyle = alertPulse ? '#050505' : '#f4f4f4';
  ctx.font = '700 11px monospace';
  ctx.fillText('ALERTS [3]', W - 134, 40);

  // Radio bar
  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 86, W, 38);
  ctx.fillStyle = t >= 9500 && t <= 13500 ? '#ff003c' : '#f4f4f4';
  ctx.fillRect(24, 100, 8, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '700 11px monospace';
  ctx.fillText('NTS // DARK & ELECTRONIC · ON AIR', 42, 109);

  const scene = SCENES.find((s) => t >= s.start && t < s.end) || SCENES[0];
  const localP = (t - scene.start) / (scene.end - scene.start);

  // Contenido por escena
  if (t < 2500) {
    const zoom = 1 + localP * 0.08;
    ctx.save();
    ctx.translate(W / 2, 460);
    ctx.scale(zoom, zoom);
    ctx.textAlign = 'center';
    ctx.font = '900 54px monospace';
    ctx.fillStyle = 'rgba(0,240,255,0.65)';
    ctx.fillText('NO//SOCIAL', -3, 0);
    ctx.fillStyle = 'rgba(255,0,60,0.65)';
    ctx.fillText('NO//SOCIAL', 3, 0);
    ctx.fillStyle = '#f4f4f4';
    ctx.fillText('NO//SOCIAL', 0, 0);
    ctx.font = '700 15px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillText('UNDERGROUND ARCHIVE · MADRID', 0, 42);
    ctx.restore();
  } else if (t < 6000) {
    // Feed + archive tag + SHOP
    const cardY = 165 - localP * 24;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(28, cardY, W - 56, 520);
    ctx.strokeRect(28, cardY, W - 56, 520);

    ctx.fillStyle = '#141414';
    ctx.fillRect(28, cardY + 46, W - 56, 360);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.font = '900 64px monospace';
    ctx.fillText('FRAME_01', 64, cardY + 245);

    ctx.fillStyle = '#f4f4f4';
    ctx.font = '700 12px monospace';
    ctx.fillText('@PROD_LMG', 44, cardY + 30);

    // Tags
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.strokeRect(44, cardY + 424, 150, 28);
    ctx.fillText('RICK OWENS', 56, cardY + 442);

    ctx.fillStyle = '#f4f4f4';
    ctx.fillRect(204, cardY + 424, 88, 28);
    ctx.fillStyle = '#050505';
    ctx.fillText('SHOP ↗', 218, cardY + 442);

    // Comentarios colapsados
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.strokeRect(44, cardY + 468, 120, 32);
    ctx.fillStyle = '#f4f4f4';
    ctx.fillText('COMMENTS [2]', 56, cardY + 488);
  } else if (t < 9500) {
    // Comentarios abiertos -> borrar propio
    const cardY = 155;
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(28, cardY, W - 56, 560);
    ctx.strokeRect(28, cardY, W - 56, 560);

    ctx.fillStyle = '#121212';
    ctx.fillRect(28, cardY, W - 56, 250);
    ctx.fillStyle = '#f4f4f4';
    ctx.font = '700 13px monospace';
    ctx.fillText('COMMENTS [OPEN]', 46, cardY + 286);

    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.strokeRect(46, cardY + 306, W - 92, 54);
    ctx.fillText('@ANON  raw cut on 35mm', 60, cardY + 338);

    if (localP < 0.72) {
      ctx.strokeStyle = 'rgba(255,60,90,0.6)';
      ctx.strokeRect(46, cardY + 374, W - 92, 54);
      ctx.fillStyle = '#f4f4f4';
      ctx.fillText('@YOU   my comment test', 60, cardY + 406);
      ctx.fillStyle = '#ff5c77';
      ctx.fillText('DELETE', W - 122, cardY + 406);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillText('COMMENT DELETED BY AUTHOR', 46, cardY + 406);
    }
  } else if (t < 13000) {
    // Mapa invertido + eventos
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(28, 165, W - 56, 360);
    ctx.fillStyle = '#050505';
    ctx.font = '700 12px monospace';
    ctx.fillText('MAP // MADRID · BARCELONA', 44, 195);

    const pulseR = 10 + Math.sin(t * 0.01) * 4;
    ctx.beginPath();
    ctx.arc(275, 345, pulseR, 0, Math.PI * 2);
    ctx.fillStyle = '#050505';
    ctx.fill();

    ctx.fillStyle = '#0a0a0a';
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(28, 545, W - 56, 130);
    ctx.strokeRect(28, 545, W - 56, 130);
    ctx.fillStyle = '#f4f4f4';
    ctx.font = '900 16px monospace';
    ctx.fillText('NOCTURNE // 04', 46, 585);
    ctx.font = '700 12px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('MADRID · 01:00 - 06:00', 46, 616);
  } else if (t < 16000) {
    // DMs + Perfil privado
    ctx.fillStyle = '#0a0a0a';
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(28, 175, W - 56, 220);
    ctx.strokeRect(28, 175, W - 56, 220);
    ctx.fillStyle = '#f4f4f4';
    ctx.font = '700 12px monospace';
    ctx.fillText('DM // @USER · SHARED ENTRY', 46, 208);
    ctx.fillStyle = '#171717';
    ctx.fillRect(150, 228, 290, 135);
    ctx.fillStyle = '#f4f4f4';
    ctx.fillText('OPEN POST ↗', 168, 346);

    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(28, 420, W - 56, 235);
    ctx.strokeRect(28, 420, W - 56, 235);
    ctx.font = '900 22px monospace';
    ctx.fillText('@ARCHIVE_USER  [LOCK]', 46, 468);
    ctx.font = '700 12px monospace';
    ctx.fillText('MEMBER #001 / 042', 46, 504);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillText('PRIVATE ACCOUNT // FOLLOWERS ONLY', 46, 536);
  } else {
    // Outro loop
    ctx.textAlign = 'center';
    ctx.font = '900 44px monospace';
    ctx.fillStyle = '#f4f4f4';
    ctx.fillText('NO//SOCIAL', W / 2, 420);
    ctx.font = '700 14px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('INDEX.01 · ENTER ARCHIVE', W / 2, 462);
    ctx.strokeStyle = '#f4f4f4';
    ctx.strokeRect(W / 2 - 90, 500, 180, 44);
    ctx.fillStyle = '#f4f4f4';
    ctx.fillText('LOOP READY', W / 2, 528);
    ctx.textAlign = 'left';
  }

  // Glitch slice puntual
  if (glitch) {
    const sy = 140 + ((t * 7) % 580);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(0, sy, W, 8);
  }

  // Footer caption
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, H - 110, W, 110);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.moveTo(0, H - 110); ctx.lineTo(W, H - 110); ctx.stroke();

  drawCutBox(ctx, 28, H - 86, W - 56, 56, 8);
  ctx.fillStyle = '#f4f4f4';
  ctx.fill();
  ctx.fillStyle = '#050505';
  ctx.font = '900 15px monospace';
  ctx.fillText(scene.tag, 46, H - 52);
}

export default function NoSocialPromo916() {
  const canvasRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [recording, setRecording] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let rafId;
    let startPerf = performance.now();

    const tick = (now) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        const currentElapsed = playing ? (now - startPerf) % DURATION_MS : elapsed;
        if (playing) setElapsed(currentElapsed);
        renderFrame(ctx, currentElapsed);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  function handleExportWebm() {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') return;
    setDownloadUrl('');
    setRecording(true);
    setPlaying(false);

    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      setDownloadUrl(URL.createObjectURL(blob));
      setRecording(false);
      setPlaying(true);
    };

    recorder.start();
    const t0 = performance.now();

    const recordLoop = (now) => {
      const dt = now - t0;
      const ctx = canvas.getContext('2d');
      renderFrame(ctx, Math.min(dt, DURATION_MS));
      setElapsed(Math.min(dt, DURATION_MS));
      if (dt < DURATION_MS) {
        requestAnimationFrame(recordLoop);
      } else {
        recorder.stop();
      }
    };

    requestAnimationFrame(recordLoop);
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#f4f4f4] font-mono flex flex-col items-center justify-center p-4 gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] uppercase tracking-widest">
        <button
          type="button"
          disabled={recording}
          onClick={() => setPlaying((p) => !p)}
          className="px-3 py-1.5 border border-white/30 bg-[#0a0a0a] hover:bg-[#f4f4f4] hover:text-[#050505] disabled:opacity-40"
        >
          {playing ? 'PAUSE' : 'PLAY'}
        </button>
        <button
          type="button"
          disabled={recording}
          onClick={handleExportWebm}
          className="px-3 py-1.5 bg-[#f4f4f4] text-[#050505] font-bold disabled:opacity-40"
        >
          {recording ? `RENDERING ${(elapsed / 1000).toFixed(1)}s / 18s` : 'EXPORT .WEBM (18s)'}
        </button>
        {downloadUrl && (
          <a
            href={downloadUrl}
            download="nosocial-promo-9x16.webm"
            className="px-3 py-1.5 border border-white/40 text-white hover:bg-white/10"
          >
            DOWNLOAD ↗
          </a>
        )}
      </div>

      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="w-full max-w-[360px] aspect-[9/16] border border-white/25 bg-[#050505]"
      />
    </div>
  );
}
