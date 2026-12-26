import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Flame, PlusSquare, MessageSquare, User, Heart, Disc3, Upload, Send,
  Tag, Lock, Sparkles, LogOut, Check, Search, X, MapPin, ExternalLink, Calendar, Plus,
} from 'lucide-react';
import { supabase } from './supabaseClient';

const DEFAULT_ARCHIVE_BRANDS = [
  'Rick Owens', 'Rick Owens DRKSHDW', 'Maison Margiela', 'MM6 Maison Margiela',
  'Enfants Riches Déprimés', 'Boris Bidjan Saberi', 'Carol Christian Poell',
  'Guidi', 'Ann Demeulemeester', 'Yohji Yamamoto', "Y's", 'Julius',
  'The Viridi-anne', 'Damir Doma', 'Thom Krom', 'Leon Emanuel Blanck',
  'Paul Harnden', 'Elena Dawson', 'Label Under Construction', 'm.a+', 'Layer-0',
  'Ziggy Chen', 'Uma Wang', 'Isaac Sellam', 'Number (N)ine', 'Undercover',
  'Comme des Garçons', 'Junya Watanabe', 'Issey Miyake', 'Kapital', 'Visvim',
  'Hysteric Glamour', 'Neighborhood', 'WTAPS', 'BAPE', 'Mastermind Japan',
  'Sacai', 'Kolor', 'Needles', 'Engineered Garments', 'Cav Empt', 'Wacko Maria',
  'Doublet', 'Kiko Kostadinov', 'Miharo Yasuhiro', 'Tornado Mart',
  'L.G.B. (Le Grande Bleu)', 'If Six Was Nine', 'Roen', 'Share Spirit', 'KMRii',
  '14th Addiction', 'Beauty:Beast', '20471120', 'Jean Paul Gaultier', 'Final Home',
  'Balenciaga', 'Vetements', 'Raf Simons', 'Helmut Lang', 'Prada', 'Miu Miu',
  'Saint Laurent', 'Celine', 'Dior', 'Dior Homme', 'Givenchy', 'Gucci', 'Fendi',
  'Louis Vuitton', 'Bottega Veneta', 'Loewe', 'Acne Studios', 'Jil Sander',
  'Dries Van Noten', 'Alexander McQueen', 'Vivienne Westwood', 'Burberry',
  'Versace', 'Dolce & Gabbana', 'Roberto Cavalli', 'Mugler', 'Jacquemus',
  'Martine Rose', 'Wales Bonner', 'Mowalola', 'Y/Project', 'Marine Serre',
  'Diesel', 'Our Legacy', 'Lemaire', 'Marni', 'Thom Browne', 'Kenzo', 'Lanvin',
  'Off-White', 'Alyx (1017 ALYX 9SM)', 'A-COLD-WALL*', 'Craig Green', 'Namacheko',
  'Ottolinger', 'Vaquera', 'Hood By Air', 'Fear of God', 'Essentials', 'Yeezy',
  'Yeezy Gap', 'Project G/R', 'Thug Club', 'Prototypes', 'No/Faith Studios',
  'Dsquared2', 'True Religion', "Robin's Jean", 'Rock Revival', 'Evisu',
  'B.B. Simon', 'Affliction', 'Ed Hardy', 'Von Dutch', 'Juicy Couture',
  'Chrome Hearts', 'Gallery Dept.', 'Amiri', 'RTA', 'Purple Brand', 'Ksubi',
  "Levi's", 'Wrangler', 'Lee', 'Carhartt', 'Carhartt WIP', 'Dickies', 'Supreme',
  'Palace', 'Stüssy', 'Golf Wang', 'Hellstar', 'Sp5der', 'Syna World', 'Corteiz',
  'Trapstar', 'Broken Planet', 'Denim Tears', 'Cactus Jack', 'Vlone', 'Revenge',
  'Brain Dead', 'Pleasures', 'FTP', 'Dime', 'Polar Skate Co.', 'Fucking Awesome',
  'Kith', 'Aime Leon Dore', 'Noah', 'Awake NY', 'Jaded London', 'Derschutze',
  'Timberland', 'Harley-Davidson', 'New Rock', 'Demonia', 'Dr. Martens',
  'Solovair', 'Rombaut', 'Buffalo', 'Moon Boot', 'UGG', 'Salomon', 'ROA', 'Hoka',
  'Nike', 'Nike ACG', 'Jordan', 'Adidas', 'Adidas Y-3', 'New Balance', 'Asics',
  'Puma', 'Reebok', 'Converse', 'Vans', 'On Running', 'Camperlab', 'Birkenstock',
  'Crocs', 'Suicoke', "Arc'teryx", 'Stone Island', 'C.P. Company', 'Acronym',
  'Enfin Levé', 'Post Archive Faction (PAF)', 'XLIM', 'San San Gear', 'Hyein Seo',
  'The North Face', 'Patagonia', 'Goldwin', 'And Wander', 'Snow Peak', 'Moncler',
  'Canada Goose', 'Helly Hansen', 'Barbour', 'Alpha Industries', 'Schott NYC',
  'Oakley', 'Gentle Monster', 'Kuboraum', 'Jacques Marie Mage', 'Cartier',
  "Goro's", 'Werkstatt:München', 'Parts of Four', 'TwoJeys', 'Vitaly', 'Ambush',
  'Porter Yoshida', 'Rimowa', 'Goyard', 'Hermès', 'Chanel', 'New Era',
  'Zara', 'COS', 'Uniqlo', 'H&M', 'Bershka', 'Vintage', 'Archive', 'Custom',
];

export default function App() {
  const [activeTab, setActiveTab] = useState('feed');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [totalMembers, setTotalMembers] = useState(0);

  const [selectedTag, setSelectedTag] = useState('');
  const [tagSearch, setTagSearch] = useState('');

  const [events, setEvents] = useState([]);
  const [selectedCity, setSelectedCity] = useState('Todas');
  const [eventSearch, setEventSearch] = useState('');
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '', venue: '', city: 'Madrid', schedule: '',
    genre: '', lat: '40.4168', lng: '-3.7038', ticket_url: '',
  });
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState('');

  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [archiveTag, setArchiveTag] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [respectedIds, setRespectedIds] = useState([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) fetchProfile(currentUser.id);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) fetchProfile(currentUser.id);
      else setProfile(null);
    });
    fetchPosts(); fetchMessages(); fetchEvents();
    return () => listener?.subscription?.unsubscribe();
  }, []);

  async function fetchProfile(userId) {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
      if (!error && data) setProfile(data);
      const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      if (count !== null) setTotalMembers(count);
    } catch (err) { console.error(err); }
  }

  async function fetchPosts() {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('posts').select('*, profiles(username, now_playing)').order('created_at', { ascending: false });
      if (!error && data) setPosts(data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }

  async function fetchMessages() {
    try {
      const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: true });
      if (!error && data) setMessages(data);
    } catch (err) { console.error(err); }
  }

  async function fetchEvents() {
    try {
      const { data, error } = await supabase.from('events').select('*').order('city', { ascending: true });
      if (!error && data) setEvents(data);
    } catch (err) { console.error(err); }
  }

  const cities = useMemo(() => ['Todas', ...Array.from(new Set(events.map((e) => e.city).filter(Boolean)))], [events]);

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return events.filter((e) => {
      const matchCity = selectedCity === 'Todas' || e.city === selectedCity;
      const matchSearch = !q || e.title?.toLowerCase().includes(q) || e.venue?.toLowerCase().includes(q) || e.city?.toLowerCase().includes(q) || e.genre?.toLowerCase().includes(q);
      return matchCity && matchSearch;
    });
  }, [events, selectedCity, eventSearch]);

  useEffect(() => {
    if (activeTab !== 'map') {
      if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; markersLayerRef.current = null; }
      return;
    }
    if (!window.L || !mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = window.L.map(mapContainerRef.current, { center: [40.2, -3.7], zoom: 5 });
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap', maxZoom: 19,
      }).addTo(map);
      markersLayerRef.current = window.L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    layer.clearLayers();
    const validBounds = [];

    filteredEvents.forEach((ev) => {
      if (typeof ev.lat !== 'number' || typeof ev.lng !== 'number') return;
      validBounds.push([ev.lat, ev.lng]);
      const marker = window.L.circleMarker([ev.lat, ev.lng], {
        radius: 7, fillColor: '#111111', color: '#ffffff', weight: 2, opacity: 1, fillOpacity: 0.95,
      });
      marker.bindPopup(`
        <div style="font-family:monospace;color:#0e0d0c;min-width:170px;">
          <div style="font-weight:bold;font-size:13px;">${ev.title}</div>
          <div style="font-size:11px;opacity:.8;">${ev.venue} · ${ev.city}</div>
          <div style="font-size:11px;margin-top:4px;">${ev.schedule}</div>
          ${ev.genre ? `<div style="font-size:10px;opacity:.65;">${ev.genre}</div>` : ''}
          ${ev.ticket_url ? `<a href="${ev.ticket_url}" target="_blank" style="display:inline-block;margin-top:6px;padding:3px 8px;background:#0e0d0c;color:#ede6db;text-decoration:none;font-size:10px;text-transform:uppercase;">Entradas ↗</a>` : ''}
        </div>
      `);
      marker.addTo(layer);
    });

    if (validBounds.length > 0) {
      if (selectedCity === 'Todas' && !eventSearch.trim()) map.setView([40.2, -3.7], 5);
      else map.fitBounds(validBounds, { padding: [30, 30], maxZoom: 13 });
    }
  }, [activeTab, filteredEvents, selectedCity, eventSearch]);
    async function handleAddEvent(e) {
    e.preventDefault();
    if (!user) { setActiveTab('profile'); return; }
    const latNum = parseFloat(newEvent.lat);
    const lngNum = parseFloat(newEvent.lng);
    if (isNaN(latNum) || isNaN(lngNum)) { alert('Latitud o longitud inválida.'); return; }

    const { error } = await supabase.from('events').insert([{
      title: newEvent.title.trim(), venue: newEvent.venue.trim(), city: newEvent.city.trim(),
      schedule: newEvent.schedule.trim(), genre: newEvent.genre.trim() || null,
      lat: latNum, lng: lngNum, ticket_url: newEvent.ticket_url.trim() || null,
    }]);

    if (error) { alert('Error al añadir evento: ' + error.message); return; }
    setNewEvent({ title: '', venue: '', city: 'Madrid', schedule: '', genre: '', lat: '40.4168', lng: '-3.7038', ticket_url: '' });
    setShowAddEvent(false);
    await fetchEvents();
  }

  const allAvailableTags = useMemo(() => {
    const fromPosts = posts.map((p) => p.archive_tag?.trim()).filter(Boolean);
    return Array.from(new Set([...fromPosts, ...DEFAULT_ARCHIVE_BRANDS]));
  }, [posts]);

  // Sin límite .slice(): ahora muestra TODAS las marcas con scroll
  const uploadTagSuggestions = useMemo(() => {
    const q = archiveTag.trim().toLowerCase();
    if (!q) return allAvailableTags;
    return allAvailableTags.filter((t) => t.toLowerCase().includes(q));
  }, [archiveTag, allAvailableTags]);

  const filteredPosts = useMemo(() => {
    const filter = (selectedTag || tagSearch).trim().toLowerCase();
    if (!filter) return posts;
    return posts.filter((p) => p.archive_tag?.toLowerCase().includes(filter));
  }, [posts, selectedTag, tagSearch]);

  async function handleAuth(e) {
    e.preventDefault();
    setAuthError('');
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) { setAuthError(error.message); return; }
      if (data?.user) {
        const chosenUsername = username.trim() || email.split('@')[0];
        await supabase.from('profiles').insert([{ id: data.user.id, username: chosenUsername, bio: 'archive / sound', now_playing: 'Offline' }]);
        await fetchProfile(data.user.id);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthError(error.message);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setProfile(null);
  }

  async function handleCreatePost(e) {
    e.preventDefault();
    if (!user) { setActiveTab('profile'); return; }
    if (!file) return;
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: publicUrlData } = supabase.storage.from('media').getPublicUrl(fileName);
      const mediaType = file.type.startsWith('video') ? 'video' : 'image';
      const { error: insertError } = await supabase.from('posts').insert([{
        user_id: user.id, media_url: publicUrlData.publicUrl, media_type: mediaType,
        caption, archive_tag: archiveTag.trim() || null,
      }]);
      if (insertError) throw insertError;
      setFile(null); setCaption(''); setArchiveTag('');
      await fetchPosts();
      setActiveTab('feed');
    } catch (err) {
      alert('Error al publicar: ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  async function toggleRespect(postId) {
    if (!user) { setActiveTab('profile'); return; }
    const already = respectedIds.includes(postId);
    if (already) {
      setRespectedIds(respectedIds.filter((id) => id !== postId));
      await supabase.from('respects').delete().match({ user_id: user.id, post_id: postId });
    } else {
      setRespectedIds([...respectedIds, postId]);
      await supabase.from('respects').insert([{ user_id: user.id, post_id: postId }]);
    }
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!user || !newMessage.trim()) return;
    const { error } = await supabase.from('messages').insert([{ sender_id: user.id, receiver_id: user.id, content: newMessage.trim() }]);
    if (!error) { setNewMessage(''); fetchMessages(); }
  }

  function openTagFeed(tag) {
    setSelectedTag(tag); setTagSearch(''); setActiveTab('feed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const displayName = profile?.username || (user ? user.email.split('@')[0] : 'guest');

  return (
    <div className="min-h-screen bg-[#0e0d0c] text-[#ede6db] flex flex-col font-mono">
      <header className="sticky top-0 z-20 bg-[#0e0d0c]/90 backdrop-blur border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => { setSelectedTag(''); setTagSearch(''); setActiveTab('feed'); }} className="text-lg font-black tracking-widest uppercase">NO//SOCIAL</button>
          <span className="text-[10px] px-1.5 py-0.5 border border-white/20 text-white/60 uppercase">beta</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/50">
          <Disc3 className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
          <span>@{displayName}</span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto px-4 py-5 pb-24">
        {activeTab === 'feed' && (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" placeholder="Buscar archive tag o marca..." value={selectedTag || tagSearch}
                  onChange={(e) => { setSelectedTag(''); setTagSearch(e.target.value); }}
                  className="w-full bg-white/[0.04] border border-white/15 rounded pl-9 pr-8 py-2 text-xs focus:outline-none focus:border-white/40" />
                {(selectedTag || tagSearch) && (
                  <button onClick={() => { setSelectedTag(''); setTagSearch(''); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"><X className="w-3.5 h-3.5" /></button>
                )}
              </div>
              {selectedTag && (
                <div className="flex items-center justify-between px-3 py-2 rounded border border-white/20 bg-white/[0.05]">
                  <div className="flex items-center gap-2 text-xs">
                    <Tag className="w-3.5 h-3.5 text-white/70" />
                    <span className="font-bold uppercase tracking-wider">{selectedTag}</span>
                    <span className="text-[10px] text-white/50">({filteredPosts.length})</span>
                  </div>
                  <button onClick={() => setSelectedTag('')} className="text-[10px] uppercase tracking-wider text-white/60 hover:text-white underline">Ver todo</button>
                </div>
              )}
            </div>

            {loading ? (
              <p className="text-center text-white/40 text-sm py-12">Cargando archivo...</p>
            ) : filteredPosts.length === 0 ? (
              <div className="border border-white/10 rounded-lg p-6 text-center space-y-3 bg-white/[0.02]">
                <Sparkles className="w-6 h-6 mx-auto text-white/40" />
                <p className="text-sm text-white/70">{selectedTag || tagSearch ? `No hay posts con "${selectedTag || tagSearch}".` : 'El feed está vacío todavía.'}</p>
                {!(selectedTag || tagSearch) && (
                  <>
                    <p className="text-xs text-white/40">Inicia sesión en Perfil y sube la primera pieza o foto desde el botón +.</p>
                    <button onClick={() => setActiveTab('upload')} className="mt-2 px-4 py-2 bg-[#ede6db] text-[#0e0d0c] text-xs font-bold uppercase tracking-wider rounded">Subir primer post</button>
                  </>
                )}
              </div>
            ) : (
              filteredPosts.map((post) => {
                const isRespected = respectedIds.includes(post.id);
                return (
                  <article key={post.id} className="border border-white/10 bg-white/[0.02] rounded-lg overflow-hidden">
                    <div className="px-3 py-2 flex items-center justify-between border-b border-white/5">
                      <span className="text-xs font-bold text-white/90">@{post.profiles?.username || 'anon'}</span>
                      {post.is_locked && <Lock className="w-3.5 h-3.5 text-white/40" />}
                    </div>
                    {post.media_type === 'video' ? (
                      <video src={post.media_url} controls className="w-full max-h-[420px] object-cover bg-black" />
                    ) : (
                      <img src={post.media_url} alt={post.caption || 'post'} className="w-full max-h-[420px] object-cover bg-black" />
                    )}
                    <div className="p-3 space-y-2">
                      {post.archive_tag && (
                        <button type="button" onClick={() => openTagFeed(post.archive_tag)} className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider px-2 py-0.5 border border-white/20 text-white/80 hover:border-white hover:bg-white/10 rounded-sm transition">
                          <Tag className="w-3 h-3" />{post.archive_tag}
                        </button>
                      )}
                      {post.caption && <p className="text-sm text-[#ede6db]/90">{post.caption}</p>}
                      <div className="pt-1">
                        <button onClick={() => toggleRespect(post.id)} className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-wider px-2.5 py-1 rounded border transition ${isRespected ? 'border-[#ede6db] bg-[#ede6db] text-[#0e0d0c] font-bold' : 'border-white/15 text-white/60 hover:text-white'}`}>
                          <Heart className={`w-3.5 h-3.5 ${isRespected ? 'fill-current' : ''}`} />{isRespected ? 'Respected' : 'Respect'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'map' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm uppercase tracking-widest text-white/70 font-bold">Mapa & Fiestas</h2>
              <button onClick={() => setShowAddEvent(!showAddEvent)} className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2.5 py-1 border border-white/20 rounded hover:bg-white/10">
                <Plus className="w-3 h-3" />{showAddEvent ? 'Cerrar' : 'Añadir fiesta'}
              </button>
            </div>

            {showAddEvent && (
              <form onSubmit={handleAddEvent} className="border border-white/15 bg-white/[0.03] rounded-lg p-3 space-y-2">
                <input type="text" required placeholder="Nombre de la fiesta / club" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} className="w-full bg-white/[0.04] border border-white/15 rounded px-2.5 py-1.5 text-xs" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="Sala" value={newEvent.venue} onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })} className="w-full bg-white/[0.04] border border-white/15 rounded px-2.5 py-1.5 text-xs" />
                  <input type="text" required placeholder="Ciudad" value={newEvent.city} onChange={(e) => setNewEvent({ ...newEvent, city: e.target.value })} className="w-full bg-white/[0.04] border border-white/15 rounded px-2.5 py-1.5 text-xs" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="Cuándo (ej: Jueves)" value={newEvent.schedule} onChange={(e) => setNewEvent({ ...newEvent, schedule: e.target.value })} className="w-full bg-white/[0.04] border border-white/15 rounded px-2.5 py-1.5 text-xs" />
                  <input type="text" placeholder="Género" value={newEvent.genre} onChange={(e) => setNewEvent({ ...newEvent, genre: e.target.value })} className="w-full bg-white/[0.04] border border-white/15 rounded px-2.5 py-1.5 text-xs" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="Latitud" value={newEvent.lat} onChange={(e) => setNewEvent({ ...newEvent, lat: e.target.value })} className="w-full bg-white/[0.04] border border-white/15 rounded px-2.5 py-1.5 text-xs" />
                  <input type="text" required placeholder="Longitud" value={newEvent.lng} onChange={(e) => setNewEvent({ ...newEvent, lng: e.target.value })} className="w-full bg-white/[0.04] border border-white/15 rounded px-2.5 py-1.5 text-xs" />
                </div>
                <input type="url" placeholder="Link entradas (https://...)" value={newEvent.ticket_url} onChange={(e) => setNewEvent({ ...newEvent, ticket_url: e.target.value })} className="w-full bg-white/[0.04] border border-white/15 rounded px-2.5 py-1.5 text-xs" />
                <button type="submit" className="w-full py-2 bg-[#ede6db] text-[#0e0d0c] font-bold text-xs uppercase tracking-wider rounded">Guardar evento</button>
              </form>
            )}

            {/* Buscador de fiestas */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" placeholder="Buscar fiesta, sala, ciudad o género..." value={eventSearch} onChange={(e) => setEventSearch(e.target.value)} className="w-full bg-white/[0.04] border border-white/15 rounded pl-9 pr-8 py-2 text-xs focus:outline-none focus:border-white/40" />
              {eventSearch && (
                <button onClick={() => setEventSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"><X className="w-3.5 h-3.5" /></button>
              )}
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {cities.map((city) => (
                <button key={city} onClick={() => setSelectedCity(city)} className={`shrink-0 px-2.5 py-1 text-[10px] uppercase tracking-wider rounded border transition ${selectedCity === city ? 'bg-[#ede6db] text-[#0e0d0c] border-[#ede6db] font-bold' : 'border-white/15 text-white/60 hover:text-white'}`}>{city}</button>
              ))}
            </div>

            {/* Mapa oscuro sin API key */}
            <div ref={mapContainerRef} style={{ filter: 'invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%)' }} className="w-full h-72 rounded-lg overflow-hidden border border-white/15 bg-[#161412] z-0" />

            <div className="space-y-2.5">
              {filteredEvents.length === 0 ? (
                <p className="text-center text-xs text-white/40 py-6">No se encontraron fiestas.</p>
              ) : (
                filteredEvents.map((ev) => (
                  <div key={ev.id} className="border border-white/10 bg-white/[0.02] rounded-lg p-3 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-[#ede6db]">{ev.title}</div>
                      <div className="text-[11px] text-white/60">{ev.venue} · {ev.city}</div>
                      <div className="inline-flex items-center gap-1 text-[10px] text-emerald-300"><Calendar className="w-3 h-3" />{ev.schedule}</div>
                      {ev.genre && <div className="text-[10px] text-white/45">{ev.genre}</div>}
                    </div>
                    {ev.ticket_url && (
                      <a href={ev.ticket_url} target="_blank" rel="noopener noreferrer" className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#ede6db] text-[#0e0d0c] text-[10px] font-bold uppercase tracking-wider rounded">
                        Entradas<ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'upload' && (
          <form onSubmit={handleCreatePost} className="space-y-4">
            <h2 className="text-sm uppercase tracking-widest text-white/70 font-bold">Nuevo Archivo</h2>
            {!user && <div className="p-3 border border-amber-500/40 bg-amber-500/10 text-amber-200 text-xs rounded">Necesitas iniciar sesión en <strong>Perfil</strong> para publicar.</div>}
            <label className="block border border-dashed border-white/25 rounded-lg p-6 text-center cursor-pointer hover:border-white/50 transition">
              <Upload className="w-6 h-6 mx-auto mb-2 text-white/50" />
              <span className="text-xs text-white/70 block">{file ? file.name : 'Selecciona una foto o vídeo'}</span>
              <input type="file" accept="image/*,video/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>
            <input type="text" placeholder="Pie de foto..." value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/40" />
            <div className="relative">
              <input type="text" placeholder="Buscar o crear Archive Tag (ej: Rick Owens)" value={archiveTag}
                onFocus={() => setShowTagSuggestions(true)} onBlur={() => setTimeout(() => setShowTagSuggestions(false), 150)}
                onChange={(e) => { setArchiveTag(e.target.value); setShowTagSuggestions(true); }}
                className="w-full bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/40" />
              {showTagSuggestions && uploadTagSuggestions.length > 0 && (
                <div className="absolute z-10 left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-[#161412] border border-white/20 rounded shadow-lg">
                  {uploadTagSuggestions.map((tag) => (
                    <button key={tag} type="button" onMouseDown={() => { setArchiveTag(tag); setShowTagSuggestions(false); }} className="w-full text-left px-3 py-2 text-xs text-white/80 hover:bg-white/10 flex items-center gap-2 border-b border-white/5 last:border-0">
                      <Tag className="w-3 h-3 text-white/50" />{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="submit" disabled={uploading || !file || !user} className="w-full py-2.5 bg-[#ede6db] text-[#0e0d0c] font-bold text-xs uppercase tracking-widest rounded disabled:opacity-40">{uploading ? 'Subiendo...' : 'Publicar'}</button>
          </form>
        )}

        {activeTab === 'dms' && (
          <div className="space-y-4">
            <h2 className="text-sm uppercase tracking-widest text-white/70 font-bold">Mensajes Directos</h2>
            <div className="border border-white/10 rounded-lg p-3 h-72 overflow-y-auto space-y-2 bg-white/[0.02]">
              {messages.length === 0 ? (
                <p className="text-xs text-white/40 text-center py-8">Sin mensajes todavía.</p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className={`text-xs p-2 rounded max-w-[80%] ${user && msg.sender_id === user.id ? 'ml-auto bg-[#ede6db] text-[#0e0d0c]' : 'bg-white/10 text-[#ede6db]'}`}>{msg.content}</div>
                ))
              )}
            </div>
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input type="text" placeholder={user ? 'Escribe un mensaje...' : 'Inicia sesión primero'} disabled={!user} value={newMessage} onChange={(e) => setNewMessage(e.target.value)} className="flex-1 bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-xs focus:outline-none focus:border-white/40" />
              <button type="submit" disabled={!user} className="px-3 py-2 bg-[#ede6db] text-[#0e0d0c] rounded disabled:opacity-40"><Send className="w-4 h-4" /></button>
            </form>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-4">
            {user ? (
              <div className="border border-white/10 rounded-lg p-5 space-y-4 bg-white/[0.02]">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-base font-bold">@{displayName}</h2>
                    <p className="text-xs text-white/50">{user.email}</p>
                    {profile?.member_number && (
                      <div className="inline-flex items-center gap-1.5 mt-2 px-2 py-0.5 text-[10px] uppercase tracking-widest border border-white/25 bg-white/5 text-[#ede6db] rounded-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        <span>MEMBER #{String(profile.member_number).padStart(3, '0')} / {String(totalMembers || profile.member_number).padStart(3, '0')}</span>
                      </div>
                    )}
                  </div>
                  <Check className="w-5 h-5 text-emerald-400" />
                </div>
                <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2 border border-white/20 rounded text-xs uppercase tracking-wider hover:bg-white/10"><LogOut className="w-4 h-4" />Cerrar sesión</button>
              </div>
            ) : (
              <form onSubmit={handleAuth} className="border border-white/10 rounded-lg p-5 space-y-3 bg-white/[0.02]">
                <h2 className="text-sm uppercase tracking-widest font-bold">{isSignUp ? 'Crear cuenta' : 'Entrar a NO//SOCIAL'}</h2>
                {authError && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 p-2 rounded">{authError}</p>}
                {isSignUp && <input type="text" placeholder="Nombre de usuario" value={username} onChange={(e) => setUsername(e.target.value)} required className="w-full bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/40" />}
                <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/40" />
                <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/40" />
                <button type="submit" className="w-full py-2.5 bg-[#ede6db] text-[#0e0d0c] font-bold text-xs uppercase tracking-widest rounded">{isSignUp ? 'Registrarse' : 'Iniciar sesión'}</button>
                <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="w-full text-center text-xs text-white/50 hover:text-white pt-1">{isSignUp ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}</button>
              </form>
            )}
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-[#0e0d0c]/95 backdrop-blur border-t border-white/10">
        <div className="max-w-md mx-auto flex justify-around py-3">
          <button onClick={() => setActiveTab('feed')} className={`flex flex-col items-center gap-1 text-[10px] uppercase ${activeTab === 'feed' ? 'text-[#ede6db]' : 'text-white/40'}`}><Flame className="w-5 h-5" />Feed</button>
          <button onClick={() => setActiveTab('map')} className={`flex flex-col items-center gap-1 text-[10px] uppercase ${activeTab === 'map' ? 'text-[#ede6db]' : 'text-white/40'}`}><MapPin className="w-5 h-5" />Mapa</button>
          <button onClick={() => setActiveTab('upload')} className={`flex flex-col items-center gap-1 text-[10px] uppercase ${activeTab === 'upload' ? 'text-[#ede6db]' : 'text-white/40'}`}><PlusSquare className="w-5 h-5" />Subir</button>
          <button onClick={() => setActiveTab('dms')} className={`flex flex-col items-center gap-1 text-[10px] uppercase ${activeTab === 'dms' ? 'text-[#ede6db]' : 'text-white/40'}`}><MessageSquare className="w-5 h-5" />DMs</button>
          <button onClick={() => setActiveTab('profile')} className={`flex flex-col items-center gap-1 text-[10px] uppercase ${activeTab === 'profile' ? 'text-[#ede6db]' : 'text-white/40'}`}><User className="w-5 h-5" />Perfil</button>
        </div>
      </nav>
    </div>
  );
}
