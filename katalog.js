// Zufällige Songs aus dem ganzen Spotify-Katalog, passend zur gewählten Kategorie.
// Spotify nennt oft das Jahr eines Samplers oder Remasters, deshalb wird das Jahr mit MusicBrainz abgeglichen.
const rnd = list => list[Math.random() * list.length | 0];
const SPOTIFY_GENRES = { p: 'pop', r: 'rock', h: 'hip-hop', d: 'dance', g: 'german pop' };
const DECADE_YEARS = { alt: [1960, 1979], 80: [1980, 1989], 90: [1990, 1999], '00': [2000, 2009], 10: [2010, 2019], 20: [2020, new Date().getFullYear()] };
const plain = s => s.replace(/\s*[([].*?[)\]]/g, '').split(' - ')[0].trim();
const norm = s => plain(s).toLowerCase().replace(/[^a-z0-9äöüß]/g, '');

// Bekannt ist, was auf vielen Veröffentlichungen (Alben, Sampler) steht
const MIN_RELEASES = 8;

// Frühestes Erscheinungsjahr und Zahl der Veröffentlichungen, oder null
async function lookup(artist, title) {
  const quote = s => `"${s.replace(/["\\]/g, ' ')}"`;
  try {
    const res = await fetch(`https://musicbrainz.org/ws/2/recording?fmt=json&limit=50&query=${encodeURIComponent(`recording:${quote(title)} AND artist:${quote(artist)}`)}`, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const found = (await res.json()).recordings.filter(r => r.score >= 90 && norm(r.title) === norm(title));
    const years = found.map(r => parseInt(r['first-release-date'], 10)).filter(y => y > 1900);
    return years.length ? { year: Math.min(...years), releases: found.reduce((n, r) => n + (r.releases?.length || 0), 0) } : null;
  } catch { return null; }
}

async function randomSong(cats, used) {
  const decades = cats.filter(c => DECADE_YEARS[c]), genres = cats.filter(c => SPOTIFY_GENRES[c]);
  for (let tries = 0; tries < 6; tries++) {
    const [from, to] = DECADE_YEARS[rnd(decades.length ? decades : Object.keys(DECADE_YEARS))];
    const year = from + (Math.random() * (to - from + 1) | 0);
    const genre = genres.length ? rnd(genres) : null;
    const q = genre === 'r' ? `artist:"${rnd(ROCK_BANDS)}"` : `year:${year}` + (genre ? ` genre:"${SPOTIFY_GENRES[genre]}"` : '');
    // Nur die ersten Treffer: dort stehen die bekannteren Songs
    const res = await spApi(`/search?type=track&limit=10&q=${encodeURIComponent(q)}`);
    const hits = res.tracks.items.filter(t => t && !used.has(plain(t.name)) && !/karaoke|tribute|cover version/i.test(`${t.name} ${t.album.name}`));
    if (!hits.length) continue;
    const track = rnd(hits), artist = track.artists[0].name, title = plain(track.name);
    const known = await lookup(artist, title);
    if (!known || known.releases < MIN_RELEASES) continue; // zu unbekannt oder Jahr unsicher
    const y = Math.min(known.year, parseInt(track.album.release_date, 10));
    if (decades.length && !decades.some(d => y >= DECADE_YEARS[d][0] && y <= DECADE_YEARS[d][1])) continue;
    return { y, a: track.artists.map(a => a.name).join(', '), t: title, uri: track.uri };
  }
  return null; // dann kommt einer aus der Hitliste
}
