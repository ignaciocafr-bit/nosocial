// Ejecutar con:
// SUPABASE_URL="https://yjxmjorgxoesunsjjotb.supabase.co" SUPABASE_SERVICE_KEY="sb_secret_VNjx_LoNNPpMIMmkA8V7dw_XssLqQpB" node sync-clubs.mjs

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SERVICE_KEY');
  process.exit(1);
}

// Regiones principales del planeta (south, west, north, east)
// Puedes añadir o partir en cajas más pequeñas si una región da timeout
const REGIONS = [
  { name: 'España & Portugal', bbox: '35.9,-9.5,43.8,4.3' },
  { name: 'Europa Central (DE/FR/NL/BE/CH)', bbox: '42.3,-4.8,55.1,15.0' },
  { name: 'UK & Irlanda', bbox: '49.9,-10.5,58.7,1.8' },
  { name: 'Italia & Balcanes', bbox: '36.6,6.6,47.1,20.0' },
  { name: 'Europa del Este & Nórdicos', bbox: '44.0,15.0,65.0,32.0' },
  { name: 'EE.UU. Este', bbox: '24.5,-90.0,47.5,-66.9' },
  { name: 'EE.UU. Oeste & México', bbox: '14.5,-124.8,49.0,-90.0' },
  { name: 'Sudamérica Norte', bbox: '-15.0,-82.0,12.5,-34.0' },
  { name: 'Sudamérica Sur', bbox: '-56.0,-76.0,-15.0,-34.0' },
  { name: 'Japón & Corea', bbox: '30.0,124.0,45.5,146.0' },
  { name: 'Sudeste Asiático', bbox: '-10.0,95.0,23.0,126.0' },
  { name: 'Australia & NZ', bbox: '-47.0,112.0,-10.0,179.0' },
  { name: 'África Norte & Oriente Medio', bbox: '20.0,-17.0,38.0,55.0' },
  { name: 'África Subsahariana', bbox: '-35.0,-18.0,20.0,51.0' },
];

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

async function queryOverpass(bbox) {
  const query = `[out:json][timeout:60];nwr["amenity"="nightclub"](${bbox});out center 5000;`;
  const body = `data=${encodeURIComponent(query)}`;

  for (const url of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body,
      });
      if (res.ok) return await res.json();
    } catch {}
  }
  return null;
}

async function upsertClubs(rows) {
  const chunkSize = 500;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/clubs`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(chunk),
    });
    if (!res.ok) {
      const txt = await res.text();
      console.error('Error upsert:', res.status, txt);
    }
  }
}

async function run() {
  for (const region of REGIONS) {
    console.log(`→ Descargando ${region.name}...`);
    const data = await queryOverpass(region.bbox);
    if (!data?.elements) {
      console.log(`  [!] Fallo en ${region.name}, se salta.`);
      continue;
    }

    const rows = data.elements
      .map((el) => {
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        const tags = el.tags || {};
        const name = tags.name || tags['name:en'] || tags.brand;
        if (typeof lat !== 'number' || typeof lng !== 'number' || !name) return null;
        const street = tags['addr:street']
          ? `${tags['addr:street']} ${tags['addr:housenumber'] || ''}`.trim()
          : '';
        return {
          id: `osm-${el.type}-${el.id}`,
          name,
          address: street || null,
          city: tags['addr:city'] || null,
          country: tags['addr:country'] || null,
          lat,
          lng,
          source: 'osm',
          updated_at: new Date().toISOString(),
        };
      })
      .filter(Boolean);

    if (rows.length > 0) {
      await upsertClubs(rows);
      console.log(`  [OK] ${rows.length} clubes guardados de ${region.name}`);
    } else {
      console.log(`  [0] Sin resultados en ${region.name}`);
    }
    // Pausa breve para no saturar Overpass
    await new Promise((r) => setTimeout(r, 1500));
  }
  console.log('✓ Sincronización terminada.');
}

run();
