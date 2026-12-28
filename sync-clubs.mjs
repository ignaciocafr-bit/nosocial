const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_SERVICE_KEY = (process.env.SUPABASE_SERVICE_KEY || '').trim();

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SERVICE_KEY en el entorno.');
  process.exit(1);
}

const USER_AGENT = 'nosocial-sync/1.1 (github.com/ignaciocafr-bit/nosocial)';

const REGIONS = [
  { name: 'España & Portugal', bbox: '35.9,-9.5,43.8,4.3' },
  { name: 'Alemania & Austria', bbox: '46.3,5.8,55.1,17.2' },
  { name: 'Francia, Benelux & Suiza', bbox: '42.3,-4.8,53.6,10.5' },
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
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function buildAddress(tags = {}) {
  const parts = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean);
  return parts.length ? parts.join(' ') : null;
}

function normalizeElement(el) {
  const tags = el.tags || {};
  const name = (tags.name || '').trim();
  if (!name) return null;

  const lat = typeof el.lat === 'number' ? el.lat : el.center?.lat;
  const lng = typeof el.lon === 'number' ? el.lon : el.center?.lon;
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;

  return {
    id: `osm-${el.type}-${el.id}`,
    name,
    address: buildAddress(tags),
    city: tags['addr:city'] || tags['addr:town'] || null,
    country: tags['addr:country'] || null,
    lat,
    lng,
    source: 'osm',
    updated_at: new Date().toISOString(),
  };
}

async function queryOverpass(bbox) {
  const query = `[out:json][timeout:35];nwr["amenity"="nightclub"](${bbox});out center 2500;`;
  const body = `data=${encodeURIComponent(query)}`;

  for (const url of OVERPASS_ENDPOINTS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 40000);

      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            'User-Agent': USER_AGENT,
          },
          body,
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (res.status === 429 || res.status >= 500) {
          console.warn(`    [${url}] HTTP ${res.status} (intento ${attempt})`);
          await sleep(attempt * 5000);
          continue;
        }

        if (!res.ok) {
          console.warn(`    [${url}] HTTP ${res.status}`);
          break;
        }

        const data = await res.json();
        if (Array.isArray(data?.elements)) {
          return data.elements;
        }
      } catch (err) {
        clearTimeout(timer);
        console.warn(`    [${url}] error: ${err?.message || err}`);
        await sleep(attempt * 3000);
      }
    }
  }

  return null;
}

async function upsertClubs(rows) {
  const chunkSize = 250;
  let saved = 0;

  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/clubs?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(chunk),
    });

    if (!res.ok) {
      const detail = await res.text();
      throw new Error(`Error upsert ${res.status}: ${detail}`);
    }
    saved += chunk.length;
  }

  return saved;
}

async function run() {
  let totalSaved = 0;
  let regionsOk = 0;

  for (const region of REGIONS) {
    console.log(`→ Descargando ${region.name}...`);
    const elements = await queryOverpass(region.bbox);

    if (!elements) {
      console.log(`  [!] Fallo en ${region.name}, se salta.`);
      await sleep(3000);
      continue;
    }

    const deduped = new Map();
    for (const el of elements) {
      const row = normalizeElement(el);
      if (row) deduped.set(row.id, row);
    }

    const rows = Array.from(deduped.values());
    if (rows.length === 0) {
      console.log(`  [0] Sin resultados en ${region.name}.`);
      await sleep(2000);
      continue;
    }

    const saved = await upsertClubs(rows);
    totalSaved += saved;
    regionsOk += 1;
    console.log(`  [OK] ${saved} clubes guardados en ${region.name}.`);
    await sleep(3500);
  }

  console.log(`✓ Sincronización terminada. Regiones OK: ${regionsOk}/${REGIONS.length} | Total: ${totalSaved}`);

  if (totalSaved === 0) {
    console.error('No se guardó ningún club; se marca la ejecución como error.');
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
