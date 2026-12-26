import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Flame, PlusSquare, MessageSquare, User, Heart, Upload, Send,
  Tag, Lock, Sparkles, LogOut, Check, Search, X, MapPin, ExternalLink,
  Calendar, Plus, Edit3, Music, Camera, Play, Square, Volume2, VolumeX,
  Bookmark, ShoppingBag, Trash2, Share2, ArrowLeft, Film, Settings,
} from 'lucide-react';
import { supabase } from './supabaseClient';

const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
const LANG_STORAGE_KEY = 'nosocial_lang_v1';

const UI_TEXT = {
  es: {
    loading: 'CARGANDO ARCHIVE...',
    noMatches: 'SIN RESULTADOS',
    emptyArchive: 'ARCHIVE VACÍO',
    uploadFirst: 'SUBIR PRIMER ENTRY',
    loginRequired: 'INICIA SESIÓN EN PERFIL',
    selectMedia: 'SELECCIONAR IMAGEN / VÍDEO (MÁX. 50MB)',
    publish: 'PUBLICAR',
    uploading: 'SUBIENDO...',
    comments: 'COMMENTS',
    writeComment: 'ESCRIBIR COMMENT...',
    loginComment: 'ENTRA PARA COMENTAR',
    settings: 'AJUSTES',
    language: 'IDIOMA',
    followingList: 'SIGUIENDO A',
    noFollowing: 'AÚN NO SIGUES A NADIE',
    mediaAll: 'TODO',
    mediaImage: 'FOTO',
    mediaVideo: 'VÍDEO',
    allCities: 'TODAS LAS CIUDADES',
    sortTop: 'TOP',
    sortNew: 'RECIENTES',
    backProfile: 'VOLVER A MI PERFIL',
    logout: 'CERRAR SESIÓN',
    saveProfile: 'GUARDAR PERFIL',
    saving: 'GUARDANDO...',
    noOtherUsers: 'NO HAY OTROS USUARIOS',
    sendToDm: 'ENVIAR POR DM',
    close: 'CERRAR',
    tabFeed: 'Feed',
    tabMap: 'Mapa',
    tabUpload: 'Subir',
    tabDms: 'DMs',
    tabProfile: 'Perfil',
    compactCards: 'TARJETAS COMPACTAS EN DMs',
    autoMuteRadio: 'SILENCIAR RADIO AL INICIAR',
  },
  en: {
    loading: 'LOADING ARCHIVE...',
    noMatches: 'NO MATCHING ENTRIES',
    emptyArchive: 'ARCHIVE EMPTY',
    uploadFirst: 'UPLOAD FIRST ENTRY',
    loginRequired: 'LOGIN REQUIRED IN PROFILE',
    selectMedia: 'SELECT IMAGE / VIDEO (MAX 50MB)',
    publish: 'PUBLISH',
    uploading: 'UPLOADING...',
    comments: 'COMMENTS',
    writeComment: 'WRITE COMMENT...',
    loginComment: 'LOGIN TO COMMENT',
    settings: 'SETTINGS',
    language: 'LANGUAGE',
    followingList: 'FOLLOWING',
    noFollowing: 'NOT FOLLOWING ANYONE YET',
    mediaAll: 'ALL',
    mediaImage: 'IMAGE',
    mediaVideo: 'VIDEO',
    allCities: 'ALL CITIES',
    sortTop: 'TOP',
    sortNew: 'NEWEST',
    backProfile: 'BACK TO MY PROFILE',
    logout: 'LOGOUT',
    saveProfile: 'SAVE PROFILE',
    saving: 'SAVING...',
    noOtherUsers: 'NO OTHER USERS YET',
    sendToDm: 'SEND TO DM',
    close: 'CLOSE',
    tabFeed: 'Feed',
    tabMap: 'Map',
    tabUpload: 'Upload',
    tabDms: 'DMs',
    tabProfile: 'Profile',
    compactCards: 'COMPACT CARDS IN DMs',
    autoMuteRadio: 'MUTE RADIO ON START',
  },
  fr: {
    loading: 'CHARGEMENT ARCHIVE...',
    noMatches: 'AUCUN RÉSULTAT',
    emptyArchive: 'ARCHIVE VIDE',
    uploadFirst: 'PUBLIER LE PREMIER ENTRY',
    loginRequired: 'CONNEXION REQUISE DANS PROFIL',
    selectMedia: 'CHOISIR IMAGE / VIDÉO (MAX 50MB)',
    publish: 'PUBLIER',
    uploading: 'ENVOI...',
    comments: 'COMMENTS',
    writeComment: 'ÉCRIRE UN COMMENT...',
    loginComment: 'CONNECTEZ-VOUS',
    settings: 'PARAMÈTRES',
    language: 'LANGUE',
    followingList: 'ABONNEMENTS',
    noFollowing: 'AUCUN ABONNEMENT',
    mediaAll: 'TOUT',
    mediaImage: 'IMAGE',
    mediaVideo: 'VIDÉO',
    allCities: 'TOUTES LES VILLES',
    sortTop: 'TOP',
    sortNew: 'RÉCENTS',
    backProfile: 'RETOUR MON PROFIL',
    logout: 'DÉCONNEXION',
    saveProfile: 'ENREGISTRER PROFIL',
    saving: 'ENREGISTREMENT...',
    noOtherUsers: 'AUCUN AUTRE UTILISATEUR',
    sendToDm: 'ENVOYER EN DM',
    close: 'FERMER',
    tabFeed: 'Feed',
    tabMap: 'Carte',
    tabUpload: 'Publier',
    tabDms: 'DMs',
    tabProfile: 'Profil',
    compactCards: 'CARTES COMPACTES EN DMs',
    autoMuteRadio: 'COUPER RADIO AU DÉMARRAGE',
  },
};

const RADIO_STATIONS = [
  { id: 'nts-dark', name: 'NTS // DARK & ELECTRONIC', url: 'https://stream-relay-geo.ntslive.net/stream2' },
  { id: 'nts-main', name: 'NTS // EXP & SYNTH', url: 'https://stream-relay-geo.ntslive.net/stream' },
  { id: 'soma-drone', name: 'SOMA // DRONE & AMBIENT', url: 'https://ice1.somafm.com/dronezone-128-mp3' },
  { id: 'soma-dark', name: 'SOMA // DARK ELECTRO', url: 'https://ice1.somafm.com/cliqhop-128-mp3' },
  {
    id: 'es-under',
    name: 'ES // HIPHOP · REGGAETON · TRAP UNDER',
    url: 'https://zonarap.es/',
    externalUrl: 'https://zonarap.es/',
  },
];

const BRAND_LINKS = {
  'Rick Owens': 'https://www.rickowens.eu',
  'Rick Owens DRKSHDW': 'https://www.rickowens.eu',
  'Maison Margiela': 'https://www.maisonmargiela.com',
  'MM6 Maison Margiela': 'https://www.maisonmargiela.com',
  'Enfants Riches Déprimés': 'https://enfantsrichesdeprimes.com',
  'Boris Bidjan Saberi': 'https://borisbidjansaberi.com',
  'Guidi': 'https://guidi.it',
  'Ann Demeulemeester': 'https://anndemeulemeester.com',
  'Yohji Yamamoto': 'https://theshopyohjiyamamoto.com',
  'Number (N)ine': 'https://www.grailed.com/designers/number-n-ine',
  'Undercover': 'https://undercoverism.com',
  'Comme des Garçons': 'https://www.comme-des-garcons.com',
  'Kapital': 'https://www.kapital-webshop.jp',
  'Visvim': 'https://shop.visvim.com',
  'Hysteric Glamour': 'https://store.hystericglamour.jp',
  'Neighborhood': 'https://www.neighborhood.jp',
  'WTAPS': 'https://www.wtaps.com',
  'BAPE': 'https://eu.bape.com',
  'Cav Empt': 'https://www.cavempt.com',
  'Kiko Kostadinov': 'https://kikokostadinov.com',
  'Jean Paul Gaultier': 'https://fashion.jeanpaulgaultier.com',
  'Balenciaga': 'https://www.balenciaga.com',
  'Vetements': 'https://vetements.com',
  'Raf Simons': 'https://www.grailed.com/designers/raf-simons',
  'Helmut Lang': 'https://www.helmutlang.com',
  'Prada': 'https://www.prada.com',
  'Miu Miu': 'https://www.miumiu.com',
  'Saint Laurent': 'https://www.ysl.com',
  'Celine': 'https://www.celine.com',
  'Dior': 'https://www.dior.com',
  'Acne Studios': 'https://www.acnestudios.com',
  'Dries Van Noten': 'https://www.driesvannoten.com',
  'Vivienne Westwood': 'https://www.viviennewestwood.com',
  'Martine Rose': 'https://martine-rose.com',
  'Y/Project': 'https://www.yproject.fr',
  'Diesel': 'https://es.diesel.com',
  'Our Legacy': 'https://www.ourlegacy.com',
  'Dsquared2': 'https://www.dsquared2.com',
  'True Religion': 'https://www.truereligion.com',
  'Chrome Hearts': 'https://www.chromehearts.com',
  'Gallery Dept.': 'https://gallerydept.com',
  'Carhartt WIP': 'https://www.carhartt-wip.com',
  'Supreme': 'https://shop.supreme.com',
  'Palace': 'https://shop-eu.palaceskateboards.com',
  'Stüssy': 'https://eu.stussy.com',
  'Corteiz': 'https://www.crtz.xyz',
  'Timberland': 'https://www.timberland.es',
  'Harley-Davidson': 'https://www.harley-davidson.com',
  'New Rock': 'https://www.newrock.com',
  'Dr. Martens': 'https://www.drmartens.com',
  'Salomon': 'https://www.salomon.com',
  'Nike': 'https://www.nike.com/es',
  'Adidas': 'https://www.adidas.es',
  "Arc'teryx": 'https://arcteryx.com',
  'Stone Island': 'https://www.stoneisland.com',
  'C.P. Company': 'https://www.cpcompany.com',
  'Oakley': 'https://www.oakley.com',
  'Gentle Monster': 'https://www.gentlemonster.com',
  'Zara': 'https://www.zara.com/es',
};

function getBrandShopUrl(brandName) {
  if (!brandName) return null;
  if (BRAND_LINKS[brandName]) return BRAND_LINKS[brandName];
  return `https://www.grailed.com/shop?query=${encodeURIComponent(brandName)}`;
}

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
  const [allRespects, setAllRespects] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [totalMembers, setTotalMembers] = useState(0);

  // Ajustes locales (idioma + preferencias)
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved && UI_TEXT[saved] ? saved : 'es';
    } catch {
      return 'es';
    }
  });
  const [compactDmCards, setCompactDmCards] = useState(false);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);

  const t = UI_TEXT[lang] || UI_TEXT.es;

  useEffect(() => {
    try { localStorage.setItem(LANG_STORAGE_KEY, lang); } catch {}
  }, [lang]);

  // Perfil de otro usuario & modal de post completo
  const [viewingProfileId, setViewingProfileId] = useState(null);
  const [selectedPostModal, setSelectedPostModal] = useState(null);
  const [sharePostTarget, setSharePostTarget] = useState(null);

  // Comentarios & respects de comentarios
  const [comments, setComments] = useState([]);
  const [commentRespects, setCommentRespects] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');

  // Radio Underground
  const audioRef = useRef(null);
  const [stationIndex, setStationIndex] = useState(0);
  const [isRadioPlaying, setIsRadioPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [radioError, setRadioError] = useState(false);

  // Perfil + edición + canción + pestaña Posts/Saved
  const [profileSubTab, setProfileSubTab] = useState('posts');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editBio, setEditBio] = useState('');
  const [editSong, setEditSong] = useState('');
  const [songResults, setSongResults] = useState([]);
  const [searchingSong, setSearchingSong] = useState(false);
  const [showSongDropdown, setShowSongDropdown] = useState(false);
  const [editBrands, setEditBrands] = useState(['', '', '']);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Buscador y filtros del feed
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedUsername, setSelectedUsername] = useState('');
  const [selectedFollowingUserId, setSelectedFollowingUserId] = useState('');
  const [tagSearch, setTagSearch] = useState('');
  const [sortMode, setSortMode] = useState('popular'); // 'popular' | 'new'
  const [mediaFilter, setMediaFilter] = useState('all'); // 'all' | 'image' | 'video'
  const [locationFilter, setLocationFilter] = useState('');

  // Eventos / Mapa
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

  // Auth
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState('');

  // Nuevo post + preview de media
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [archiveTag, setArchiveTag] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [postLocation, setPostLocation] = useState('');
  const [eventTag, setEventTag] = useState('');
  const [showEventSuggestions, setShowEventSuggestions] = useState(false);
  const [uploading, setUploading] = useState(false);

  // DMs, Likes, Guardados y Follows
  const [messages, setMessages] = useState([]);
  const [selectedDmUserId, setSelectedDmUserId] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [respectedIds, setRespectedIds] = useState([]);
  const [savedPostIds, setSavedPostIds] = useState([]);
  const [followsData, setFollowsData] = useState([]);
  const [feedMode, setFeedMode] = useState('all');

  const currentStation = RADIO_STATIONS[stationIndex];

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchProfile(currentUser.id);
        fetchSavedPosts(currentUser.id);
        fetchMyRespects(currentUser.id);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        fetchProfile(currentUser.id);
        fetchSavedPosts(currentUser.id);
        fetchMyRespects(currentUser.id);
      } else {
        setProfile(null);
        setSavedPostIds([]);
        setRespectedIds([]);
      }
    });
    fetchPosts(); fetchAllRespects(); fetchMessages(); fetchEvents(); fetchAllProfiles(); fetchFollows(); fetchComments(); fetchCommentRespects();
    return () => listener?.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    if (!file) { setPreviewUrl(''); return; }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function fetchAllRespects() {
    try {
      const { data } = await supabase.from('respects').select('post_id, user_id');
      if (data) setAllRespects(data);
    } catch (err) { console.error(err); }
  }

  async function fetchMyRespects(userId) {
    try {
      const { data } = await supabase.from('respects').select('post_id').eq('user_id', userId);
      if (data) setRespectedIds(data.map((r) => r.post_id));
    } catch (err) { console.error(err); }
  }

  const respectCountByPost = useMemo(() => {
    const map = {};
    allRespects.forEach((r) => { map[r.post_id] = (map[r.post_id] || 0) + 1; });
    return map;
  }, [allRespects]);

  function toggleRadio() {
    const audio = audioRef.current;
    if (!audio) return;
    setRadioError(false);
    if (isRadioPlaying) { audio.pause(); setIsRadioPlaying(false); return; }
    if (currentStation.externalUrl) { window.open(currentStation.externalUrl, '_blank', 'noopener,noreferrer'); return; }
    audio.src = currentStation.url;
    audio.muted = isMuted;
    audio.play().then(() => setIsRadioPlaying(true)).catch(() => { setRadioError(true); setIsRadioPlaying(false); });
  }

  function nextStation() {
    const nextIdx = (stationIndex + 1) % RADIO_STATIONS.length;
    const nextSt = RADIO_STATIONS[nextIdx];
    setStationIndex(nextIdx);
    setRadioError(false);
    if (audioRef.current && isRadioPlaying) {
      if (nextSt.externalUrl) { audioRef.current.pause(); setIsRadioPlaying(false); }
      else { audioRef.current.src = nextSt.url; audioRef.current.play().catch(() => setRadioError(true)); }
    }
  }

  function toggleMute() {
    const next = !isMuted;
    setIsMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
  }

  useEffect(() => {
    if (!isEditingProfile || !editSong.trim() || editSong.trim().length < 2) { setSongResults([]); return; }
    const timer = setTimeout(async () => {
      setSearchingSong(true);
      try {
        const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(editSong)}&entity=song&limit=6`);
        const data = await res.json();
        setSongResults(data.results || []);
      } catch (err) { console.error(err); } finally { setSearchingSong(false); }
    }, 350);
    return () => clearTimeout(timer);
  }, [editSong, isEditingProfile]);

  async function fetchAllProfiles() {
    try {
      const { data } = await supabase.from('profiles').select('id, username, avatar_url, member_number, bio, now_playing, favorite_brands, attended_events');
      if (data) setAllProfiles(data);
    } catch (err) { console.error(err); }
  }

  async function fetchComments() {
    try {
      const { data } = await supabase.from('comments').select('*').order('created_at', { ascending: true });
      if (data) setComments(data);
    } catch (err) { console.error(err); }
  }

  async function fetchCommentRespects() {
    try {
      const { data } = await supabase.from('comment_respects').select('comment_id, user_id');
      if (data) setCommentRespects(data);
    } catch (err) { console.error(err); }
  }

  async function handleAddComment(e, postId) {
    e.preventDefault();
    if (!user) { setSelectedPostModal(null); setActiveTab('profile'); return; }
    if (!newCommentText.trim()) return;
    const { error } = await supabase.from('comments').insert([{ post_id: postId, user_id: user.id, content: newCommentText.trim() }]);
    if (error) { alert('COMMENT ERROR: ' + error.message); return; }
    setNewCommentText('');
    await fetchComments();
  }

  async function toggleCommentRespect(commentId) {
    if (!user) { setSelectedPostModal(null); setActiveTab('profile'); return; }
    const exists = commentRespects.some((r) => r.comment_id === commentId && r.user_id === user.id);
    if (exists) {
      setCommentRespects((prev) => prev.filter((r) => !(r.comment_id === commentId && r.user_id === user.id)));
      await supabase.from('comment_respects').delete().match({ comment_id: commentId, user_id: user.id });
    } else {
      setCommentRespects((prev) => [...prev, { comment_id: commentId, user_id: user.id }]);
      await supabase.from('comment_respects').insert([{ comment_id: commentId, user_id: user.id }]);
    }
  }

  async function handleDeletePost(postId) {
    if (!user) return;
    if (!window.confirm('DELETE THIS ARCHIVE ENTRY?')) return;
    const { error } = await supabase.from('posts').delete().match({ id: postId, user_id: user.id });
    if (error) { alert('DELETE ERROR: ' + error.message); return; }
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setSelectedPostModal(null);
  }

  async function handleShareExternal(post) {
    const shareUrl = `${window.location.origin}/?post=${post.id}`;
    const shareData = { title: 'NO//SOCIAL', text: post.caption ? `${post.caption} — NO//SOCIAL` : 'NO//SOCIAL', url: shareUrl };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard) { await navigator.clipboard.writeText(shareUrl); alert('LINK COPIED'); }
    } catch (_) {}
  }

  async function sendPostToUserDM(post, targetUserId) {
    if (!user) { setSharePostTarget(null); setSelectedPostModal(null); setActiveTab('profile'); return; }
    if (!targetUserId) return;
    const { error } = await supabase.from('messages').insert([{ sender_id: user.id, receiver_id: targetUserId, content: `[POST:${post.id}]` }]);
    if (error) { alert('DM ERROR: ' + error.message); return; }
    setSelectedDmUserId(targetUserId);
    setSharePostTarget(null);
    setSelectedPostModal(null);
    await fetchMessages();
    setActiveTab('dms');
  }

  function openUserProfile(userId) {
    if (!userId) return;
    setSelectedPostModal(null);
    setIsEditingProfile(false);
    setShowSettingsPanel(false);
    setProfileSubTab('posts');
    setViewingProfileId(user && userId === user.id ? null : userId);
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function fetchSavedPosts(userId) {
    try {
      const { data } = await supabase.from('saved_posts').select('post_id').eq('user_id', userId);
      if (data) setSavedPostIds(data.map((r) => r.post_id));
    } catch (err) { console.error(err); }
  }

  async function toggleSavePost(postId) {
    if (!user) { setActiveTab('profile'); return; }
    const isSaved = savedPostIds.includes(postId);
    if (isSaved) {
      setSavedPostIds((prev) => prev.filter((id) => id !== postId));
      await supabase.from('saved_posts').delete().match({ user_id: user.id, post_id: postId });
    } else {
      setSavedPostIds((prev) => [...prev, postId]);
      await supabase.from('saved_posts').insert([{ user_id: user.id, post_id: postId }]);
    }
  }

  async function fetchFollows() {
    try {
      const { data } = await supabase.from('follows').select('follower_id, following_id');
      if (data) setFollowsData(data);
    } catch (err) { console.error(err); }
  }

  const myFollowingIds = useMemo(() => {
    if (!user) return [];
    return followsData.filter((f) => f.follower_id === user.id).map((f) => f.following_id);
  }, [followsData, user]);

  function getFollowerCount(userId) { return followsData.filter((f) => f.following_id === userId).length; }
  function getFollowingCount(userId) { return followsData.filter((f) => f.follower_id === userId).length; }

  async function toggleFollow(targetUserId) {
    if (!user) { setActiveTab('profile'); return; }
    if (!targetUserId || targetUserId === user.id) return;
    const isFollowing = myFollowingIds.includes(targetUserId);
    if (isFollowing) {
      setFollowsData((prev) => prev.filter((f) => !(f.follower_id === user.id && f.following_id === targetUserId)));
      if (selectedFollowingUserId === targetUserId) setSelectedFollowingUserId('');
      await supabase.from('follows').delete().match({ follower_id: user.id, following_id: targetUserId });
    } else {
      setFollowsData((prev) => [...prev, { follower_id: user.id, following_id: targetUserId }]);
      await supabase.from('follows').insert([{ follower_id: user.id, following_id: targetUserId }]);
    }
  }

  async function fetchProfile(userId) {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
      if (!error && data) {
        setProfile(data); setEditBio(data.bio || ''); setEditSong(data.now_playing || '');
        const b = Array.isArray(data.favorite_brands) ? data.favorite_brands : [];
        setEditBrands([b[0] || '', b[1] || '', b[2] || '']);
      }
      const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      if (count !== null) setTotalMembers(count);
    } catch (err) { console.error(err); }
  }

  async function handleAvatarUpload(e) {
    const avatarFile = e.target.files?.[0];
    if (!avatarFile || !user) return;
    setUploadingAvatar(true);
    try {
      const ext = avatarFile.name.split('.').pop();
      const fileName = `avatar-${user.id}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(fileName, avatarFile);
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from('media').getPublicUrl(fileName);
      const { error: updateError } = await supabase.from('profiles').update({ avatar_url: urlData.publicUrl }).eq('id', user.id);
      if (updateError) throw updateError;
      setProfile((prev) => ({ ...prev, avatar_url: urlData.publicUrl }));
    } catch (err) { alert('ERROR: ' + err.message); } finally { setUploadingAvatar(false); }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      const cleanBrands = editBrands.map((b) => b.trim()).filter(Boolean).slice(0, 3);
      const { error } = await supabase.from('profiles').update({ bio: editBio.trim(), now_playing: editSong.trim(), favorite_brands: cleanBrands }).eq('id', user.id);
      if (error) throw error;
      setProfile((prev) => ({ ...prev, bio: editBio.trim(), now_playing: editSong.trim(), favorite_brands: cleanBrands }));
      setIsEditingProfile(false);
    } catch (err) { alert('ERROR: ' + err.message); } finally { setSavingProfile(false); }
  }

  async function toggleAttendedEvent(eventTitle) {
    if (!user || !profile) { setActiveTab('profile'); return; }
    const current = Array.isArray(profile.attended_events) ? profile.attended_events : [];
    const updated = current.includes(eventTitle) ? current.filter((t) => t !== eventTitle) : [...current, eventTitle];
    const { error } = await supabase.from('profiles').update({ attended_events: updated }).eq('id', user.id);
    if (!error) setProfile((prev) => ({ ...prev, attended_events: updated }));
  }

  async function fetchPosts() {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('posts').select('*').order('created_at', { ascending: false });
      if (error) { alert('FETCH ERROR: ' + error.message); return; }
      if (data) setPosts(data);
    } catch (err) { alert('FETCH CATCH: ' + err.message); } finally { setLoading(false); }
  }

  async function fetchMessages() {
    try {
      const { data } = await supabase.from('messages').select('*').order('created_at', { ascending: true });
      if (data) setMessages(data);
    } catch (err) { console.error(err); }
  }

  async function fetchEvents() {
    try {
      const { data } = await supabase.from('events').select('*').order('city', { ascending: true });
      if (data) setEvents(data);
    } catch (err) { console.error(err); }
  }
    const cities = useMemo(() => ['Todas', ...Array.from(new Set(events.map((e) => e.city).filter(Boolean)))], [events]);

  const postLocations = useMemo(
    () => Array.from(new Set(posts.map((p) => p.location?.trim()).filter(Boolean))),
    [posts]
  );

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
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 19 }).addTo(map);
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
      const marker = window.L.circleMarker([ev.lat, ev.lng], { radius: 6, fillColor: '#000000', color: '#ffffff', weight: 1.5, opacity: 1, fillOpacity: 1 });
      marker.bindPopup(`
        <div style="font-family:monospace;color:#050505;min-width:170px;">
          <div style="font-weight:bold;font-size:12px;text-transform:uppercase;">${ev.title}</div>
          <div style="font-size:10px;opacity:.8;">${ev.venue} · ${ev.city}</div>
          <div style="font-size:10px;margin-top:4px;">${ev.schedule}</div>
          ${ev.genre ? `<div style="font-size:9px;opacity:.65;">${ev.genre}</div>` : ''}
          ${ev.ticket_url ? `<a href="${ev.ticket_url}" target="_blank" style="display:inline-block;margin-top:6px;padding:3px 8px;background:#050505;color:#ffffff;text-decoration:none;font-size:9px;text-transform:uppercase;">ENTRADAS ↗</a>` : ''}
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
    if (isNaN(latNum) || isNaN(lngNum)) { alert('COORDENADAS INVÁLIDAS'); return; }

    const { error } = await supabase.from('events').insert([{
      title: newEvent.title.trim(), venue: newEvent.venue.trim(), city: newEvent.city.trim(),
      schedule: newEvent.schedule.trim(), genre: newEvent.genre.trim() || null,
      lat: latNum, lng: lngNum, ticket_url: newEvent.ticket_url.trim() || null,
    }]);

    if (error) { alert('ERROR: ' + error.message); return; }
    setNewEvent({ title: '', venue: '', city: 'Madrid', schedule: '', genre: '', lat: '40.4168', lng: '-3.7038', ticket_url: '' });
    setShowAddEvent(false);
    await fetchEvents();
  }

  const allAvailableTags = useMemo(() => {
    const fromPosts = posts.map((p) => p.archive_tag?.trim()).filter(Boolean);
    return Array.from(new Set([...fromPosts, ...DEFAULT_ARCHIVE_BRANDS]));
  }, [posts]);

  const uploadTagSuggestions = useMemo(() => {
    const q = archiveTag.trim().toLowerCase();
    if (!q) return allAvailableTags;
    return allAvailableTags.filter((t) => t.toLowerCase().includes(q));
  }, [archiveTag, allAvailableTags]);

  const profilesById = useMemo(() => {
    const map = {};
    allProfiles.forEach((p) => { map[p.id] = p; });
    return map;
  }, [allProfiles]);

  const postsById = useMemo(() => {
    const map = {};
    posts.forEach((p) => { map[p.id] = p; });
    return map;
  }, [posts]);

  const dmRecipients = useMemo(() => {
    if (!user) return [];
    return allProfiles.filter((p) => p.id !== user.id);
  }, [allProfiles, user]);

  const followingProfiles = useMemo(
    () => myFollowingIds.map((id) => profilesById[id]).filter(Boolean),
    [myFollowingIds, profilesById]
  );

  useEffect(() => {
    if (!user) { setSelectedDmUserId(''); return; }
    if (!selectedDmUserId && dmRecipients.length > 0) setSelectedDmUserId(dmRecipients[0].id);
  }, [user, dmRecipients, selectedDmUserId]);

  const activeDmThread = useMemo(() => {
    if (!user || !selectedDmUserId) return [];
    return messages.filter(
      (m) =>
        (m.sender_id === user.id && m.receiver_id === selectedDmUserId) ||
        (m.sender_id === selectedDmUserId && m.receiver_id === user.id)
    );
  }, [messages, user, selectedDmUserId]);

  const searchQueryClean = tagSearch.trim().toLowerCase();
  const matchedUsers = useMemo(() => {
    if (!searchQueryClean || selectedTag || selectedUsername) return [];
    const q = searchQueryClean.replace(/^@/, '');
    return allProfiles.filter((p) => p.username?.toLowerCase().includes(q)).slice(0, 5);
  }, [searchQueryClean, allProfiles, selectedTag, selectedUsername]);

  const matchedBrands = useMemo(() => {
    if (!searchQueryClean || selectedTag || selectedUsername) return [];
    return allAvailableTags.filter((b) => b.toLowerCase().includes(searchQueryClean)).slice(0, 5);
  }, [searchQueryClean, allAvailableTags, selectedTag, selectedUsername]);

  const filteredPosts = useMemo(() => {
    let basePosts = feedMode === 'following' && user
      ? posts.filter((p) => myFollowingIds.includes(p.user_id) && p.user_id !== user.id)
      : posts;

    if (feedMode === 'following' && selectedFollowingUserId) {
      basePosts = basePosts.filter((p) => p.user_id === selectedFollowingUserId);
    }

    if (mediaFilter !== 'all') {
      basePosts = basePosts.filter((p) => (p.media_type || 'image') === mediaFilter);
    }

    if (locationFilter) {
      basePosts = basePosts.filter((p) => p.location?.toLowerCase() === locationFilter.toLowerCase());
    }

    if (selectedUsername) {
      basePosts = basePosts.filter((p) => {
        const uname = p.profiles?.username || profilesById[p.user_id]?.username;
        return uname?.toLowerCase() === selectedUsername.toLowerCase();
      });
    } else {
      const filter = (selectedTag || tagSearch).trim().toLowerCase();
      if (filter) {
        basePosts = basePosts.filter((p) => {
          const uname = p.profiles?.username || profilesById[p.user_id]?.username || '';
          return (
            p.archive_tag?.toLowerCase().includes(filter) ||
            uname.toLowerCase().includes(filter.replace(/^@/, '')) ||
            p.location?.toLowerCase().includes(filter) ||
            p.event_tag?.toLowerCase().includes(filter)
          );
        });
      }
    }

    const sorted = [...basePosts];
    if (sortMode === 'popular') {
      sorted.sort((a, b) => {
        const diff = (respectCountByPost[b.id] || 0) - (respectCountByPost[a.id] || 0);
        if (diff !== 0) return diff;
        return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      });
    } else {
      sorted.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }
    return sorted;
  }, [
    posts, feedMode, selectedFollowingUserId, mediaFilter, locationFilter,
    selectedTag, selectedUsername, tagSearch, myFollowingIds, user, profilesById,
    sortMode, respectCountByPost,
  ]);

  const savedPostsList = useMemo(() => posts.filter((p) => savedPostIds.includes(p.id)), [posts, savedPostIds]);

  const activeProfileId = viewingProfileId || user?.id || null;
  const activeProfile = viewingProfileId ? (profilesById[viewingProfileId] || null) : profile;
  const isOwnProfile = Boolean(user && activeProfileId === user.id && !viewingProfileId);
  const activeProfilePosts = useMemo(
    () => (activeProfileId ? posts.filter((p) => p.user_id === activeProfileId) : []),
    [posts, activeProfileId]
  );

  async function handleAuth(e) {
    e.preventDefault();
    setAuthError('');
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) { setAuthError(error.message); return; }
      if (data?.user) {
        const chosenUsername = username.trim() || email.split('@')[0];
        await supabase.from('profiles').insert([{ id: data.user.id, username: chosenUsername, bio: 'ARCHIVE // SOUND', now_playing: '', favorite_brands: [], attended_events: [] }]);
        await fetchProfile(data.user.id);
        await fetchAllProfiles();
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthError(error.message);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setProfile(null); setViewingProfileId(null); setIsEditingProfile(false); setShowSettingsPanel(false);
  }

  async function handleCreatePost(e) {
    e.preventDefault();
    if (!user) { setActiveTab('profile'); return; }
    if (!file) return;
    const isVideo = file.type.startsWith('video');
    if (isVideo && file.size > MAX_VIDEO_BYTES) { alert('VIDEO TOO LARGE (MAX 50MB)'); return; }
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('media').upload(fileName, file);
      if (uploadError) throw uploadError;
      const { data: publicUrlData } = supabase.storage.from('media').getPublicUrl(fileName);
      const { error: insertError } = await supabase.from('posts').insert([{
        user_id: user.id, media_url: publicUrlData.publicUrl, media_type: isVideo ? 'video' : 'image',
        caption, archive_tag: archiveTag.trim() || null, location: postLocation.trim() || null, event_tag: eventTag.trim() || null,
      }]);
      if (insertError) throw insertError;
      setFile(null); setPreviewUrl(''); setCaption(''); setArchiveTag(''); setPostLocation(''); setEventTag('');
      await fetchPosts();
      setActiveTab('feed');
    } catch (err) { alert('ERROR: ' + err.message); } finally { setUploading(false); }
  }

  async function toggleRespect(postId) {
    if (!user) { setActiveTab('profile'); return; }
    const already = respectedIds.includes(postId);
    if (already) {
      setRespectedIds(respectedIds.filter((id) => id !== postId));
      setAllRespects((prev) => prev.filter((r) => !(r.user_id === user.id && r.post_id === postId)));
      await supabase.from('respects').delete().match({ user_id: user.id, post_id: postId });
    } else {
      setRespectedIds([...respectedIds, postId]);
      setAllRespects((prev) => [...prev, { user_id: user.id, post_id: postId }]);
      await supabase.from('respects').insert([{ user_id: user.id, post_id: postId }]);
    }
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!user || !newMessage.trim() || !selectedDmUserId) return;
    const { error } = await supabase.from('messages').insert([{ sender_id: user.id, receiver_id: selectedDmUserId, content: newMessage.trim() }]);
    if (error) { alert('DM ERROR: ' + error.message); return; }
    setNewMessage('');
    await fetchMessages();
  }

  function openTagFeed(tag) {
    setSelectedUsername(''); setSelectedFollowingUserId(''); setSelectedTag(tag); setTagSearch(''); setActiveTab('feed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const displayName = profile?.username || (user ? user.email.split('@')[0] : 'GUEST');
  const activeDisplayName = activeProfile?.username || (isOwnProfile ? displayName : 'USER');
  const activeAttendedList = Array.isArray(activeProfile?.attended_events) ? activeProfile.attended_events : [];
  const activeFavBrandsList = Array.isArray(activeProfile?.favorite_brands) ? activeProfile.favorite_brands : [];
  const selectedDmRecipient = profilesById[selectedDmUserId];

  function renderPostCard(post, { compact = false } = {}) {
    const isRespected = respectedIds.includes(post.id);
    const respectTotal = respectCountByPost[post.id] || 0;
    const isSaved = savedPostIds.includes(post.id);
    const authorProfile = profilesById[post.user_id];
    const authorName = authorProfile?.username || 'anon';
    const postComments = comments.filter((c) => c.post_id === post.id);
    const isOwner = Boolean(user && post.user_id === user.id);

    return (
      <article key={post.id} className="border border-white/20 bg-[#0a0a0a]">
        <div className="px-3 py-2 flex items-center gap-2 border-b border-white/15">
          <button type="button" onClick={() => openUserProfile(post.user_id)} className="flex items-center gap-2 hover:underline">
            {authorProfile?.avatar_url ? (
              <img src={authorProfile.avatar_url} alt="" className="w-5 h-5 object-cover border border-white/30 grayscale" />
            ) : (
              <div className="w-5 h-5 bg-white/10 border border-white/20 flex items-center justify-center text-[9px] font-bold">{authorName[0].toUpperCase()}</div>
            )}
            <span className="text-[11px] font-bold tracking-widest uppercase">@{authorName}</span>
          </button>

          {user && post.user_id !== user.id && (
            <button
              type="button"
              onClick={() => toggleFollow(post.user_id)}
              className={`ml-auto px-2 py-0.5 text-[9px] uppercase tracking-widest border transition ${
                myFollowingIds.includes(post.user_id) ? 'border-[#f4f4f4] bg-[#f4f4f4] text-[#050505] font-bold' : 'border-white/30 text-white/70 hover:border-white hover:text-white'
              }`}
            >
              {myFollowingIds.includes(post.user_id) ? 'FOLLOWING' : 'FOLLOW'}
            </button>
          )}
          {isOwner && (
            <button type="button" onClick={() => handleDeletePost(post.id)} className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 text-[9px] uppercase tracking-widest border border-red-500/40 text-red-400 hover:bg-red-500/20">
              <Trash2 className="w-2.5 h-2.5" />DELETE
            </button>
          )}
          {post.is_locked && <Lock className="w-3 h-3 text-white/50" />}
        </div>

        {post.media_type === 'video' ? (
          <video src={post.media_url} controls playsInline preload="metadata" className="w-full max-h-[440px] object-cover bg-black" />
        ) : (
          <img src={post.media_url} alt={post.caption || 'post'} className="w-full max-h-[440px] object-cover bg-black" />
        )}

        <div className="p-3 space-y-2.5">
          <div className="flex flex-wrap gap-1.5 items-center">
            {post.archive_tag && (
              <>
                <button type="button" onClick={() => openTagFeed(post.archive_tag)} className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest px-2 py-0.5 border border-white/30 text-white/90 hover:bg-[#f4f4f4] hover:text-[#050505] transition">
                  <Tag className="w-2.5 h-2.5" />{post.archive_tag}
                </button>
                <a href={getBrandShopUrl(post.archive_tag)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest px-1.5 py-0.5 border border-white/20 text-white/60 hover:text-white hover:border-white transition">
                  <ShoppingBag className="w-2.5 h-2.5" />SHOP ↗
                </a>
              </>
            )}
            {post.location && (
              <button type="button" onClick={() => { setLocationFilter(post.location); setActiveTab('feed'); }} className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest px-2 py-0.5 border border-white/20 text-white/70 hover:border-white">
                <MapPin className="w-2.5 h-2.5" />{post.location}
              </button>
            )}
            {post.event_tag && (
              <button type="button" onClick={() => { setSelectedPostModal(null); setSelectedCity('Todas'); setEventSearch(post.event_tag); setActiveTab('map'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest px-2 py-0.5 border border-white/35 bg-white/5 text-white hover:bg-[#f4f4f4] hover:text-[#050505] transition">
                <Calendar className="w-2.5 h-2.5" />{post.event_tag}
              </button>
            )}
          </div>

          {post.caption && <p className="text-xs text-[#f4f4f4]/90 leading-relaxed">{post.caption}</p>}

          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button onClick={() => toggleRespect(post.id)} className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] px-2.5 py-1 border transition ${isRespected ? 'border-[#f4f4f4] bg-[#f4f4f4] text-[#050505] font-bold' : 'border-white/25 text-white/70 hover:border-white hover:text-white'}`}>
                <Heart className={`w-3 h-3 ${isRespected ? 'fill-current' : ''}`} />RESPECT [{respectTotal}]
              </button>
              <button onClick={() => toggleSavePost(post.id)} className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] px-2.5 py-1 border transition ${isSaved ? 'border-[#f4f4f4] bg-[#f4f4f4] text-[#050505] font-bold' : 'border-white/25 text-white/70 hover:border-white hover:text-white'}`}>
                <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-current' : ''}`} />{isSaved ? 'SAVED' : 'SAVE'}
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => { if (!user) { setSelectedPostModal(null); setActiveTab('profile'); return; } setSharePostTarget(post); }} className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest px-2 py-1 border border-white/25 text-white/75 hover:border-white hover:text-white">
                <Send className="w-2.5 h-2.5" />DM
              </button>
              <button type="button" onClick={() => handleShareExternal(post)} className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest px-2 py-1 border border-white/25 text-white/75 hover:border-white hover:text-white">
                <Share2 className="w-2.5 h-2.5" />SHARE
              </button>
            </div>
          </div>

          <div className="pt-2.5 mt-1 border-t border-white/15 space-y-2">
            <div className="text-[9px] uppercase tracking-[0.2em] text-white/45">{t.comments} [{postComments.length}]</div>
            {postComments.length > 0 && (
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {postComments.map((c) => {
                  const cAuthor = profilesById[c.user_id]?.username || 'anon';
                  const cRespectCount = commentRespects.filter((r) => r.comment_id === c.id).length;
                  const cRespectedByMe = Boolean(user && commentRespects.some((r) => r.comment_id === c.id && r.user_id === user.id));
                  return (
                    <div key={c.id} className="bg-[#050505] border border-white/10 px-2.5 py-1.5 flex items-start justify-between gap-2">
                      <div className="text-[11px] leading-snug min-w-0">
                        <button type="button" onClick={() => openUserProfile(c.user_id)} className="font-bold uppercase tracking-wider hover:underline mr-1.5">@{cAuthor}</button>
                        <span className="text-white/85 break-words">{c.content}</span>
                      </div>
                      <button type="button" onClick={() => toggleCommentRespect(c.id)} className={`shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] border transition ${cRespectedByMe ? 'border-[#f4f4f4] bg-[#f4f4f4] text-[#050505] font-bold' : 'border-white/20 text-white/60 hover:text-white'}`}>
                        <Heart className={`w-2.5 h-2.5 ${cRespectedByMe ? 'fill-current' : ''}`} />
                        <span>{cRespectCount}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            {!compact && (
              <form onSubmit={(e) => handleAddComment(e, post.id)} className="flex gap-1.5">
                <input type="text" placeholder={user ? t.writeComment : t.loginComment} disabled={!user} value={newCommentText} onChange={(e) => setNewCommentText(e.target.value)} className="flex-1 bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] focus:outline-none focus:border-white" />
                <button type="submit" disabled={!user} className="px-3 py-1.5 bg-[#f4f4f4] text-[#050505] text-[10px] font-bold uppercase tracking-widest disabled:opacity-30">POST</button>
              </form>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#f4f4f4] flex flex-col font-mono selection:bg-[#f4f4f4] selection:text-[#050505]">
      <audio ref={audioRef} preload="none" />

      <header className="sticky top-0 z-30 bg-[#050505] border-b border-white/25">
        <div className="px-4 py-2.5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <button onClick={() => { setSelectedTag(''); setSelectedUsername(''); setSelectedFollowingUserId(''); setTagSearch(''); setLocationFilter(''); setViewingProfileId(null); setActiveTab('feed'); }} className="text-base font-black tracking-[0.25em] uppercase">
              NO//SOCIAL
            </button>
            <span className="text-[9px] px-1.5 py-0.5 border border-white/30 text-white/70 tracking-widest uppercase">INDEX.01</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] tracking-widest text-white/60 uppercase">
            <span>@{displayName}</span>
          </div>
        </div>

        <div className="px-4 py-1.5 bg-[#0a0a0a] flex items-center justify-between gap-2 text-[10px] tracking-widest uppercase">
          <div className="flex items-center gap-2 min-w-0">
            <button onClick={toggleRadio} className={`shrink-0 px-2 py-0.5 border transition flex items-center gap-1 ${isRadioPlaying ? 'bg-[#f4f4f4] text-[#050505] border-[#f4f4f4] font-bold' : 'border-white/30 text-[#f4f4f4] hover:border-white'}`}>
              {isRadioPlaying ? <Square className="w-2.5 h-2.5 fill-current" /> : <Play className="w-2.5 h-2.5 fill-current" />}
              <span>{currentStation.externalUrl ? 'OPEN' : isRadioPlaying ? 'ON AIR' : 'PLAY'}</span>
            </button>
            <span className={`w-1.5 h-1.5 rounded-none shrink-0 ${isRadioPlaying ? 'bg-red-500 animate-pulse' : 'bg-white/20'}`} />
            <button onClick={nextStation} className="truncate text-white/80 hover:text-white text-left">
              {radioError ? 'SIGNAL LOST // RETRY' : currentStation.name}
            </button>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={nextStation} className="text-white/50 hover:text-white border border-white/15 px-1.5 py-0.5">CH+</button>
            <button onClick={toggleMute} className="text-white/70 hover:text-white">
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto px-4 py-5 pb-24">
        {activeTab === 'feed' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="grid grid-cols-2 border border-white/20">
                <button onClick={() => { setFeedMode('all'); setSelectedFollowingUserId(''); }} className={`py-1.5 text-[10px] uppercase tracking-[0.2em] font-bold transition ${feedMode === 'all' ? 'bg-[#f4f4f4] text-[#050505]' : 'text-white/50 hover:text-white'}`}>
                  ALL
                </button>
                <button onClick={() => setFeedMode('following')} className={`py-1.5 text-[10px] uppercase tracking-[0.2em] font-bold transition border-l border-white/20 ${feedMode === 'following' ? 'bg-[#f4f4f4] text-[#050505]' : 'text-white/50 hover:text-white'}`}>
                  FOLLOWING [{myFollowingIds.length}]
                </button>
              </div>

              {feedMode === 'following' && user && (
                <div className="border border-white/20 bg-[#0a0a0a] p-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-white/50">
                    <span>{t.followingList}</span>
                    {selectedFollowingUserId && (
                      <button type="button" onClick={() => setSelectedFollowingUserId('')} className="underline text-white">ALL</button>
                    )}
                  </div>
                  {followingProfiles.length === 0 ? (
                    <div className="text-[10px] text-white/40 uppercase py-1">{t.noFollowing}</div>
                  ) : (
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                      {followingProfiles.map((fp) => (
                        <button
                          key={fp.id}
                          type="button"
                          onClick={() => setSelectedFollowingUserId(selectedFollowingUserId === fp.id ? '' : fp.id)}
                          className={`shrink-0 inline-flex items-center gap-1.5 px-2 py-1 text-[10px] uppercase tracking-wider border transition ${
                            selectedFollowingUserId === fp.id ? 'bg-[#f4f4f4] text-[#050505] border-[#f4f4f4] font-bold' : 'border-white/25 text-white/80 hover:border-white'
                          }`}
                        >
                          <span>@{fp.username}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="SEARCH @USER, ARCHIVE TAG..."
                  value={selectedTag || selectedUsername ? (selectedTag || `@${selectedUsername}`) : tagSearch}
                  onChange={(e) => { setSelectedTag(''); setSelectedUsername(''); setTagSearch(e.target.value); }}
                  className="w-full bg-[#0a0a0a] border border-white/25 rounded-none pl-9 pr-8 py-2 text-[11px] tracking-wider uppercase focus:outline-none focus:border-white"
                />
                {(selectedTag || selectedUsername || tagSearch) && (
                  <button onClick={() => { setSelectedTag(''); setSelectedUsername(''); setTagSearch(''); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {(matchedUsers.length > 0 || matchedBrands.length > 0) && (
                <div className="border border-white/25 bg-[#0a0a0a] divide-y divide-white/10">
                  {matchedUsers.length > 0 && (
                    <div className="p-2 space-y-1">
                      <div className="text-[9px] uppercase tracking-[0.2em] text-white/40 px-1">USERS</div>
                      {matchedUsers.map((u) => (
                        <button key={u.id} type="button" onClick={() => openUserProfile(u.id)} className="w-full flex items-center gap-2 px-1.5 py-1.5 text-left text-[11px] uppercase tracking-wider hover:bg-[#f4f4f4] hover:text-[#050505] transition">
                          <span className="font-bold">@{u.username}</span>
                          <span className="ml-auto text-[9px] opacity-60">{getFollowerCount(u.id)} FOLLOWERS</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {matchedBrands.length > 0 && (
                    <div className="p-2 space-y-1">
                      <div className="text-[9px] uppercase tracking-[0.2em] text-white/40 px-1">ARCHIVE // SHOP</div>
                      {matchedBrands.map((b) => (
                        <div key={b} className="flex items-center justify-between gap-2 px-1.5 py-1 hover:bg-white/5">
                          <button type="button" onClick={() => openTagFeed(b)} className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-left truncate hover:underline">
                            <Tag className="w-2.5 h-2.5 shrink-0" /><span className="truncate">{b}</span>
                          </button>
                          <a href={getBrandShopUrl(b)} target="_blank" rel="noopener noreferrer" className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 text-[9px] uppercase tracking-widest border border-white/30 hover:bg-[#f4f4f4] hover:text-[#050505] transition">
                            <ShoppingBag className="w-2.5 h-2.5" />SHOP ↗
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* FILTROS RÁPIDOS: ORDEN + MEDIA + UBICACIÓN */}
              <div className="grid grid-cols-3 gap-1.5">
                <div className="grid grid-cols-2 border border-white/20">
                  <button type="button" onClick={() => setSortMode('popular')} className={`py-1 text-[9px] uppercase tracking-wider font-bold ${sortMode === 'popular' ? 'bg-[#f4f4f4] text-[#050505]' : 'text-white/60'}`}>{t.sortTop}</button>
                  <button type="button" onClick={() => setSortMode('new')} className={`py-1 text-[9px] uppercase tracking-wider font-bold border-l border-white/20 ${sortMode === 'new' ? 'bg-[#f4f4f4] text-[#050505]' : 'text-white/60'}`}>{t.sortNew}</button>
                </div>
                <select value={mediaFilter} onChange={(e) => setMediaFilter(e.target.value)} className="bg-[#0a0a0a] border border-white/20 px-2 py-1 text-[9px] uppercase tracking-wider focus:outline-none">
                  <option value="all">{t.mediaAll}</option>
                  <option value="image">{t.mediaImage}</option>
                  <option value="video">{t.mediaVideo}</option>
                </select>
                <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className="bg-[#0a0a0a] border border-white/20 px-2 py-1 text-[9px] uppercase tracking-wider focus:outline-none">
                  <option value="">{t.allCities}</option>
                  {postLocations.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
                </select>
              </div>
            </div>

            {loading ? (
              <p className="text-center text-white/40 text-[11px] tracking-widest uppercase py-16">{t.loading}</p>
            ) : filteredPosts.length === 0 ? (
              <div className="border border-white/20 p-8 text-center space-y-3 bg-[#0a0a0a]">
                <Sparkles className="w-5 h-5 mx-auto text-white/40" />
                <p className="text-xs tracking-widest uppercase text-white/70">
                  {selectedTag || selectedUsername || tagSearch || locationFilter || mediaFilter !== 'all' || feedMode === 'following' ? t.noMatches : t.emptyArchive}
                </p>
                {!(selectedTag || selectedUsername || tagSearch || locationFilter || mediaFilter !== 'all' || feedMode === 'following') && (
                  <button onClick={() => setActiveTab('upload')} className="mt-2 px-4 py-2 bg-[#f4f4f4] text-[#050505] text-[10px] font-bold uppercase tracking-[0.2em]">{t.uploadFirst}</button>
                )}
              </div>
            ) : (
              filteredPosts.map((post) => renderPostCard(post))
            )}
          </div>
        )}

        {activeTab === 'map' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/15 pb-2">
              <h2 className="text-xs uppercase tracking-[0.2em] font-bold">EVENTS // SPAIN</h2>
              <button onClick={() => setShowAddEvent(!showAddEvent)} className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest px-2.5 py-1 border border-white/30 hover:bg-[#f4f4f4] hover:text-[#050505] transition">
                <Plus className="w-3 h-3" />{showAddEvent ? t.close : 'ADD'}
              </button>
            </div>
            {showAddEvent && (
              <form onSubmit={handleAddEvent} className="border border-white/25 bg-[#0a0a0a] p-3 space-y-2">
                <input type="text" required placeholder="EVENT / CLUB NAME" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="VENUE" value={newEvent.venue} onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                  <input type="text" required placeholder="CITY" value={newEvent.city} onChange={(e) => setNewEvent({ ...newEvent, city: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="SCHEDULE" value={newEvent.schedule} onChange={(e) => setNewEvent({ ...newEvent, schedule: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                  <input type="text" placeholder="GENRE" value={newEvent.genre} onChange={(e) => setNewEvent({ ...newEvent, genre: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="LAT" value={newEvent.lat} onChange={(e) => setNewEvent({ ...newEvent, lat: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px]" />
                  <input type="text" required placeholder="LNG" value={newEvent.lng} onChange={(e) => setNewEvent({ ...newEvent, lng: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px]" />
                </div>
                <input type="url" placeholder="TICKET URL" value={newEvent.ticket_url} onChange={(e) => setNewEvent({ ...newEvent, ticket_url: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px]" />
                <button type="submit" className="w-full py-2 bg-[#f4f4f4] text-[#050505] font-bold text-[10px] uppercase tracking-[0.2em]">SAVE EVENT</button>
              </form>
            )}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" placeholder="FILTER EVENT, VENUE, CITY..." value={eventSearch} onChange={(e) => setEventSearch(e.target.value)} className="w-full bg-[#0a0a0a] border border-white/25 pl-9 pr-8 py-2 text-[11px] uppercase tracking-wider focus:outline-none focus:border-white" />
              {eventSearch && <button onClick={() => setEventSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"><X className="w-3.5 h-3.5" /></button>}
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {cities.map((city) => (
                <button key={city} onClick={() => setSelectedCity(city)} className={`shrink-0 px-2.5 py-1 text-[10px] uppercase tracking-widest border transition ${selectedCity === city ? 'bg-[#f4f4f4] text-[#050505] border-[#f4f4f4] font-bold' : 'border-white/20 text-white/60 hover:border-white hover:text-white'}`}>{city}</button>
              ))}
            </div>
            <div ref={mapContainerRef} style={{ filter: 'grayscale(100%) invert(100%) contrast(120%)' }} className="w-full h-72 border border-white/25 bg-[#0a0a0a] z-0" />
            <div className="space-y-2">
              {filteredEvents.map((ev) => {
                const hasAttended = activeAttendedList.includes(ev.title);
                return (
                  <div key={ev.id} className="border border-white/20 bg-[#0a0a0a] p-3 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-bold uppercase tracking-wider">{ev.title}</div>
                      <div className="text-[10px] text-white/60 uppercase">{ev.venue} // {ev.city}</div>
                      <div className="inline-flex items-center gap-1 text-[10px] text-white/80 uppercase"><Calendar className="w-2.5 h-2.5" />{ev.schedule}</div>
                    </div>
                    <div className="flex flex-col gap-1.5 items-end shrink-0">
                      {ev.ticket_url && <a href={ev.ticket_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#f4f4f4] text-[#050505] text-[9px] font-bold uppercase tracking-widest">TIX<ExternalLink className="w-2.5 h-2.5" /></a>}
                      <button type="button" onClick={() => toggleAttendedEvent(ev.title)} className={`inline-flex items-center gap-1 px-2 py-1 text-[9px] uppercase tracking-widest border transition ${hasAttended ? 'border-[#f4f4f4] bg-white/15 text-white font-bold' : 'border-white/25 text-white/50 hover:text-white'}`}>
                        <Check className="w-2.5 h-2.5" />{hasAttended ? 'ATTENDED' : 'MARK'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'upload' && (
          <form onSubmit={handleCreatePost} className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.2em] font-bold border-b border-white/15 pb-2">NEW ARCHIVE ENTRY</h2>
            {!user && <div className="p-3 border border-white/30 bg-white/5 text-[11px] uppercase">{t.loginRequired}</div>}
            <label className="block border border-dashed border-white/30 p-6 text-center cursor-pointer hover:border-white transition bg-[#0a0a0a]">
              <Upload className="w-5 h-5 mx-auto mb-2 text-white/60" />
              <span className="text-[11px] uppercase tracking-widest text-white/70 block">
                {file ? `${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)` : t.selectMedia}
              </span>
              <input type="file" accept="image/*,video/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>
            {file && previewUrl && (
              <div className="border border-white/20 bg-black overflow-hidden">
                {file.type.startsWith('video') ? <video src={previewUrl} controls playsInline preload="metadata" className="w-full max-h-64 object-cover" /> : <img src={previewUrl} alt="preview" className="w-full max-h-64 object-cover" />}
              </div>
            )}
            <input type="text" placeholder="CAPTION..." value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full bg-[#0a0a0a] border border-white/25 px-3 py-2 text-xs focus:outline-none focus:border-white" />
            <div className="relative">
              <input type="text" placeholder="ARCHIVE TAG // BRAND" value={archiveTag} onFocus={() => setShowTagSuggestions(true)} onBlur={() => setTimeout(() => setShowTagSuggestions(false), 150)} onChange={(e) => { setArchiveTag(e.target.value); setShowTagSuggestions(true); }} className="w-full bg-[#0a0a0a] border border-white/25 px-3 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-white" />
              {showTagSuggestions && uploadTagSuggestions.length > 0 && (
                <div className="absolute z-20 left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-[#0a0a0a] border border-white/30">
                  {uploadTagSuggestions.map((tag) => (
                    <button key={tag} type="button" onMouseDown={() => { setArchiveTag(tag); setShowTagSuggestions(false); }} className="w-full text-left px-3 py-2 text-[11px] uppercase tracking-wider text-white/80 hover:bg-[#f4f4f4] hover:text-[#050505] flex items-center gap-2 border-b border-white/10 last:border-0">
                      <Tag className="w-2.5 h-2.5" />{tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <input type="text" placeholder="LOCATION // CITY" value={postLocation} onChange={(e) => setPostLocation(e.target.value)} className="w-full bg-[#0a0a0a] border border-white/25 px-3 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-white" />
            <div className="relative">
              <input type="text" placeholder="TAG EVENT (OPTIONAL)" value={eventTag} onFocus={() => setShowEventSuggestions(true)} onBlur={() => setTimeout(() => setShowEventSuggestions(false), 150)} onChange={(e) => { setEventTag(e.target.value); setShowEventSuggestions(true); }} className="w-full bg-[#0a0a0a] border border-white/25 px-3 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-white" />
              {showEventSuggestions && (
                <div className="absolute z-20 left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-[#0a0a0a] border border-white/30">
                  {events.filter((ev) => !eventTag.trim() || ev.title.toLowerCase().includes(eventTag.trim().toLowerCase())).map((ev) => (
                    <button key={ev.id} type="button" onMouseDown={() => { setEventTag(ev.title); if (!postLocation.trim()) setPostLocation(ev.city); setShowEventSuggestions(false); }} className="w-full text-left px-3 py-2 text-[11px] uppercase tracking-wider text-white/80 hover:bg-[#f4f4f4] hover:text-[#050505] flex items-center justify-between border-b border-white/10 last:border-0">
                      <span className="truncate">{ev.title}</span><span className="text-[9px] opacity-60 shrink-0 ml-2">{ev.city}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="submit" disabled={uploading || !file || !user} className="w-full py-2.5 bg-[#f4f4f4] text-[#050505] font-bold text-[11px] uppercase tracking-[0.25em] disabled:opacity-30">
              {uploading ? t.uploading : t.publish}
            </button>
          </form>
        )}

        {activeTab === 'dms' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/15 pb-2">
              <h2 className="text-xs uppercase tracking-[0.2em] font-bold">DIRECT MESSAGES</h2>
              {selectedDmRecipient && <button type="button" onClick={() => openUserProfile(selectedDmRecipient.id)} className="text-[10px] uppercase tracking-widest text-white/70 hover:underline">TO @{selectedDmRecipient.username}</button>}
            </div>
            {user && dmRecipients.length > 0 && (
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {dmRecipients.map((u) => (
                  <button key={u.id} type="button" onClick={() => setSelectedDmUserId(u.id)} className={`shrink-0 px-2.5 py-1 text-[10px] uppercase tracking-widest border transition ${selectedDmUserId === u.id ? 'bg-[#f4f4f4] text-[#050505] border-[#f4f4f4] font-bold' : 'border-white/25 text-white/70 hover:border-white hover:text-white'}`}>
                    @{u.username}
                  </button>
                ))}
              </div>
            )}
            <div className="border border-white/20 p-3 h-80 overflow-y-auto space-y-2.5 bg-[#0a0a0a]">
              {!user ? (
                <p className="text-[11px] tracking-widest uppercase text-white/40 text-center py-12">{t.loginRequired}</p>
              ) : dmRecipients.length === 0 ? (
                <p className="text-[11px] tracking-widest uppercase text-white/40 text-center py-12">{t.noOtherUsers}</p>
              ) : activeDmThread.length === 0 ? (
                <p className="text-[11px] tracking-widest uppercase text-white/40 text-center py-12">NO MESSAGES WITH @{selectedDmRecipient?.username || 'USER'}</p>
              ) : (
                activeDmThread.map((msg) => {
                  const isMine = msg.sender_id === user.id;
                  const postMatch = typeof msg.content === 'string' ? msg.content.match(/^\[POST:([^\]]+)\]$/) : null;
                  const sharedPost = postMatch ? postsById[postMatch[1]] : null;
                  if (postMatch) {
                    if (!sharedPost) {
                      return <div key={msg.id} className={`text-[10px] uppercase tracking-widest p-2 max-w-[85%] border ${isMine ? 'ml-auto bg-[#f4f4f4]/15 border-white/30 text-white/70' : 'bg-[#050505] border-white/20 text-white/50'}`}>[DELETED ARCHIVE ENTRY]</div>;
                    }
                    const spAuthor = profilesById[sharedPost.user_id]?.username || 'anon';
                    return (
                      <button key={msg.id} type="button" onClick={() => setSelectedPostModal(sharedPost)} className={`block w-[78%] text-left border overflow-hidden transition hover:border-white ${isMine ? 'ml-auto border-[#f4f4f4]/70 bg-[#111]' : 'border-white/25 bg-[#050505]'}`}>
                        <div className="px-2 py-1 border-b border-white/15 flex items-center justify-between text-[9px] uppercase tracking-widest text-white/75">
                          <span className="font-bold">@{spAuthor}</span><span className="opacity-60">OPEN ↗</span>
                        </div>
                        {!compactDmCards && (
                          <div className="relative bg-black">
                            {sharedPost.media_type === 'video' ? (
                              <>
                                <video src={sharedPost.media_url} preload="metadata" playsInline className="w-full h-36 object-cover" />
                                <span className="absolute top-1.5 right-1.5 bg-black/75 p-0.5 border border-white/30"><Film className="w-3 h-3 text-white" /></span>
                              </>
                            ) : (
                              <img src={sharedPost.media_url} alt={sharedPost.caption || ''} className="w-full h-36 object-cover" />
                            )}
                          </div>
                        )}
                        {sharedPost.caption && <div className="px-2 py-1.5 text-[10px] text-white/85 truncate">{sharedPost.caption}</div>}
                      </button>
                    );
                  }
                  return <div key={msg.id} className={`text-xs p-2 max-w-[85%] break-words border ${isMine ? 'ml-auto bg-[#f4f4f4] text-[#050505] border-[#f4f4f4]' : 'bg-[#050505] text-[#f4f4f4] border-white/20'}`}>{msg.content}</div>;
                })
              )}
            </div>
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input type="text" placeholder={user && selectedDmRecipient ? `MESSAGE @${selectedDmRecipient.username}...` : t.loginRequired} disabled={!user || !selectedDmUserId} value={newMessage} onChange={(e) => setNewMessage(e.target.value)} className="flex-1 bg-[#0a0a0a] border border-white/25 px-3 py-2 text-xs focus:outline-none focus:border-white" />
              <button type="submit" disabled={!user || !selectedDmUserId} className="px-3 py-2 bg-[#f4f4f4] text-[#050505] disabled:opacity-30"><Send className="w-4 h-4" /></button>
            </form>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-5">
            {viewingProfileId && (
              <button type="button" onClick={() => setViewingProfileId(null)} className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest px-2.5 py-1 border border-white/30 hover:bg-[#f4f4f4] hover:text-[#050505]">
                <ArrowLeft className="w-3 h-3" />{t.backProfile}
              </button>
            )}

            {activeProfileId ? (
              <>
                <div className="border border-white/25 p-5 space-y-4 bg-[#0a0a0a]">
                  <div className="flex items-start gap-4">
                    <label className={`relative shrink-0 group ${isOwnProfile ? 'cursor-pointer' : ''}`}>
                      {activeProfile?.avatar_url ? (
                        <img src={activeProfile.avatar_url} alt="avatar" className="w-16 h-16 object-cover border border-white/40 grayscale" />
                      ) : (
                        <div className="w-16 h-16 bg-white/5 border border-white/30 flex items-center justify-center text-xl font-bold">{activeDisplayName[0]?.toUpperCase()}</div>
                      )}
                      {isOwnProfile && (
                        <>
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition"><Camera className="w-4 h-4 text-white" /></div>
                          <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={uploadingAvatar} />
                        </>
                      )}
                    </label>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-sm font-black uppercase tracking-widest truncate">@{activeDisplayName}</h2>
                        {isOwnProfile ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button onClick={() => { setShowSettingsPanel(!showSettingsPanel); setIsEditingProfile(false); }} className={`inline-flex items-center gap-1 px-2 py-1 text-[9px] uppercase tracking-widest border ${showSettingsPanel ? 'bg-[#f4f4f4] text-[#050505] border-[#f4f4f4] font-bold' : 'border-white/30 hover:border-white'}`}>
                              <Settings className="w-2.5 h-2.5" />{t.settings}
                            </button>
                            <button onClick={() => { setIsEditingProfile(!isEditingProfile); setShowSettingsPanel(false); }} className="inline-flex items-center gap-1 px-2 py-1 text-[9px] uppercase tracking-widest border border-white/30 hover:bg-[#f4f4f4] hover:text-[#050505]">
                              <Edit3 className="w-2.5 h-2.5" />{isEditingProfile ? t.close : 'EDIT'}
                            </button>
                          </div>
                        ) : user && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button type="button" onClick={() => { setSelectedDmUserId(activeProfileId); setActiveTab('dms'); }} className="px-2 py-1 text-[9px] uppercase tracking-widest border border-white/30 text-white/80 hover:border-white">DM</button>
                            <button type="button" onClick={() => toggleFollow(activeProfileId)} className={`px-2.5 py-1 text-[9px] uppercase tracking-widest border transition ${myFollowingIds.includes(activeProfileId) ? 'border-[#f4f4f4] bg-[#f4f4f4] text-[#050505] font-bold' : 'border-white/30 text-white/80 hover:border-white'}`}>
                              {myFollowingIds.includes(activeProfileId) ? 'FOLLOWING' : 'FOLLOW'}
                            </button>
                          </div>
                        )}
                      </div>

                      {activeProfile?.member_number && (
                        <div className="inline-flex items-center gap-1.5 mt-2 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] border border-white/40 bg-white/5 text-[#f4f4f4]">
                          <span className="w-1.5 h-1.5 bg-[#f4f4f4]"></span>
                          <span>MEMBER #{String(activeProfile.member_number).padStart(3, '0')} / {String(totalMembers || activeProfile.member_number).padStart(3, '0')}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-[10px] uppercase tracking-widest text-white/75">
                        <span><strong>{getFollowerCount(activeProfileId)}</strong> FOLLOWERS</span>
                        <span><strong>{getFollowingCount(activeProfileId)}</strong> FOLLOWING</span>
                      </div>
                    </div>
                  </div>

                  {showSettingsPanel && isOwnProfile && (
                    <div className="space-y-3 pt-3 border-t border-white/15">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-widest text-white/70">{t.language}</span>
                        <div className="flex gap-1">
                          {['es', 'en', 'fr'].map((code) => (
                            <button key={code} type="button" onClick={() => setLang(code)} className={`px-2.5 py-1 text-[10px] uppercase font-bold border ${lang === code ? 'bg-[#f4f4f4] text-[#050505] border-[#f4f4f4]' : 'border-white/25 text-white/70'}`}>
                              {code}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="flex items-center justify-between text-[10px] uppercase tracking-widest text-white/80 cursor-pointer">
                        <span>{t.compactCards}</span>
                        <input type="checkbox" checked={compactDmCards} onChange={(e) => setCompactDmCards(e.target.checked)} className="accent-white" />
                      </label>
                    </div>
                  )}

                  {!isEditingProfile && !showSettingsPanel && (
                    <div className="space-y-3 pt-1">
                      {activeProfile?.bio && <p className="text-xs text-white/85 whitespace-pre-line">{activeProfile.bio}</p>}
                      {activeProfile?.now_playing && (
                        <a href={`https://open.spotify.com/search/${encodeURIComponent(activeProfile.now_playing)}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 text-[11px] px-3 py-2 border border-white/25 bg-[#050505] hover:border-white transition uppercase tracking-wider">
                          <div className="flex items-center gap-2 min-w-0"><Music className="w-3.5 h-3.5 shrink-0" /><span className="truncate">{activeProfile.now_playing}</span></div>
                          <ExternalLink className="w-3 h-3 text-white/50 shrink-0" />
                        </a>
                      )}
                      {activeFavBrandsList.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {activeFavBrandsList.map((brand, i) => (
                            <button key={`${brand}-${i}`} type="button" onClick={() => openTagFeed(brand)} className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest px-2 py-0.5 border border-white/30 hover:bg-[#f4f4f4] hover:text-[#050505]">
                              <Tag className="w-2.5 h-2.5" />{brand}
                            </button>
                          ))}
                        </div>
                      )}
                      {activeAttendedList.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {activeAttendedList.map((evTitle) => (
                            <span key={evTitle} className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2 py-0.5 border border-white/25 bg-white/5"><Check className="w-2.5 h-2.5" />{evTitle}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {isEditingProfile && (
                    <form onSubmit={handleSaveProfile} className="space-y-3 pt-3 border-t border-white/15">
                      <textarea rows={2} value={editBio} onChange={(e) => setEditBio(e.target.value)} className="w-full bg-[#050505] border border-white/25 px-3 py-2 text-xs focus:outline-none focus:border-white" />
                      <div className="relative">
                        <input type="text" placeholder="TRACK..." value={editSong} onFocus={() => setShowSongDropdown(true)} onBlur={() => setTimeout(() => setShowSongDropdown(false), 180)} onChange={(e) => { setEditSong(e.target.value); setShowSongDropdown(true); }} className="w-full bg-[#050505] border border-white/25 px-3 py-2 text-xs focus:outline-none focus:border-white" />
                        {showSongDropdown && (searchingSong || songResults.length > 0) && (
                          <div className="absolute z-20 left-0 right-0 mt-1 max-h-56 overflow-y-auto bg-[#0a0a0a] border border-white/35">
                            {songResults.map((track) => {
                              const label = `${track.artistName} - ${track.trackName}`;
                              return (
                                <button key={track.trackId} type="button" onMouseDown={() => { setEditSong(label); setShowSongDropdown(false); }} className="w-full text-left px-2.5 py-2 hover:bg-[#f4f4f4] hover:text-[#050505] flex items-center gap-2.5 border-b border-white/10 last:border-0">
                                  <img src={track.artworkUrl60} alt="" className="w-8 h-8 object-cover shrink-0 grayscale" />
                                  <div className="min-w-0"><div className="text-[11px] font-bold truncate uppercase">{track.trackName}</div><div className="text-[9px] opacity-60 truncate uppercase">{track.artistName}</div></div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      {[0, 1, 2].map((idx) => (
                        <input key={idx} type="text" placeholder={`ARCHIVE #${idx + 1}`} value={editBrands[idx]} onChange={(e) => { const next = [...editBrands]; next[idx] = e.target.value; setEditBrands(next); }} className="w-full bg-[#050505] border border-white/25 px-3 py-1.5 text-xs uppercase focus:outline-none focus:border-white" />
                      ))}
                      <button type="submit" disabled={savingProfile} className="w-full py-2 bg-[#f4f4f4] text-[#050505] font-bold text-[10px] uppercase tracking-[0.2em] disabled:opacity-40">{savingProfile ? t.saving : t.saveProfile}</button>
                    </form>
                  )}

                  {isOwnProfile && (
                    <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2 border border-white/25 text-[10px] uppercase tracking-[0.2em] hover:bg-white/10">
                      <LogOut className="w-3.5 h-3.5" />{t.logout}
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <div className={`grid ${isOwnProfile ? 'grid-cols-2' : 'grid-cols-1'} border border-white/20`}>
                    <button onClick={() => setProfileSubTab('posts')} className={`py-2 text-[10px] uppercase tracking-[0.2em] font-bold transition ${profileSubTab === 'posts' ? 'bg-[#f4f4f4] text-[#050505]' : 'text-white/50 hover:text-white'}`}>ARCHIVE [{activeProfilePosts.length}]</button>
                    {isOwnProfile && (
                      <button onClick={() => setProfileSubTab('saved')} className={`py-2 text-[10px] uppercase tracking-[0.2em] font-bold transition border-l border-white/20 ${profileSubTab === 'saved' ? 'bg-[#f4f4f4] text-[#050505]' : 'text-white/50 hover:text-white'}`}>SAVED [{savedPostsList.length}]</button>
                    )}
                  </div>
                  {(() => {
                    const list = profileSubTab === 'posts' ? activeProfilePosts : savedPostsList;
                    return list.length === 0 ? (
                      <div className="border border-white/15 p-6 text-center text-[10px] uppercase tracking-widest text-white/40 bg-[#0a0a0a]">{t.emptyArchive}</div>
                    ) : (
                      <div className="grid grid-cols-3 gap-px bg-white/15 border border-white/15">
                        {list.map((p) => (
                          <button key={p.id} type="button" onClick={() => setSelectedPostModal(p)} className="aspect-square bg-[#050505] overflow-hidden relative group text-left">
                            {p.media_type === 'video' ? (
                              <>
                                <video src={p.media_url} preload="metadata" playsInline className="w-full h-full object-cover" />
                                <span className="absolute top-1 right-1 bg-black/75 p-0.5 border border-white/30"><Film className="w-3 h-3 text-white" /></span>
                              </>
                            ) : (
                              <img src={p.media_url} alt={p.caption || ''} className="w-full h-full object-cover" />
                            )}
                          </button>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </>
            ) : (
              <form onSubmit={handleAuth} className="border border-white/25 p-5 space-y-3 bg-[#0a0a0a]">
                <h2 className="text-xs uppercase tracking-[0.25em] font-bold">{isSignUp ? 'CREATE ACCOUNT' : 'ACCESS NO//SOCIAL'}</h2>
                {authError && <p className="text-[11px] text-red-400 border border-red-500/40 p-2">{authError}</p>}
                {isSignUp && <input type="text" placeholder="USERNAME" value={username} onChange={(e) => setUsername(e.target.value)} required className="w-full bg-[#050505] border border-white/25 px-3 py-2 text-xs uppercase focus:outline-none focus:border-white" />}
                <input type="email" placeholder="EMAIL" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-[#050505] border border-white/25 px-3 py-2 text-xs focus:outline-none focus:border-white" />
                <input type="password" placeholder="PASSWORD" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-[#050505] border border-white/25 px-3 py-2 text-xs focus:outline-none focus:border-white" />
                <button type="submit" className="w-full py-2.5 bg-[#f4f4f4] text-[#050505] font-bold text-[11px] uppercase tracking-[0.25em]">{isSignUp ? 'REGISTER' : 'ENTER'}</button>
                <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="w-full text-center text-[10px] uppercase tracking-widest text-white/50 hover:text-white pt-1">{isSignUp ? 'HAVE ACCOUNT? LOGIN' : 'NO ACCOUNT? REGISTER'}</button>
              </form>
            )}
          </div>
        )}
      </main>

      {sharePostTarget && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="w-full max-w-sm border border-white/30 bg-[#0a0a0a] p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-white/15 pb-2">
              <span className="text-xs font-bold uppercase tracking-widest">{t.sendToDm}</span>
              <button type="button" onClick={() => setSharePostTarget(null)} className="text-white/60 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            {dmRecipients.length === 0 ? (
              <p className="text-[11px] uppercase tracking-widest text-white/40 py-4 text-center">{t.noOtherUsers}</p>
            ) : (
              <div className="max-h-60 overflow-y-auto divide-y divide-white/10">
                {dmRecipients.map((u) => (
                  <button key={u.id} type="button" onClick={() => sendPostToUserDM(sharePostTarget, u.id)} className="w-full py-2.5 px-2 flex items-center justify-between text-left text-xs uppercase tracking-wider hover:bg-[#f4f4f4] hover:text-[#050505] transition">
                    <span>@{u.username}</span><Send className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {selectedPostModal && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-md space-y-2 my-auto">
            <div className="flex justify-end">
              <button type="button" onClick={() => setSelectedPostModal(null)} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#050505] border border-white/40 text-[10px] uppercase tracking-widest hover:bg-[#f4f4f4] hover:text-[#050505]">
                <X className="w-3.5 h-3.5" />{t.close}
              </button>
            </div>
            {renderPostCard(posts.find((p) => p.id === selectedPostModal.id) || selectedPostModal)}
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 inset-x-0 bg-[#050505] border-t border-white/25 z-30">
        <div className="max-w-md mx-auto flex justify-around py-3">
          <button onClick={() => { setViewingProfileId(null); setActiveTab('feed'); }} className={`flex flex-col items-center gap-1 text-[9px] tracking-widest uppercase ${activeTab === 'feed' ? 'text-[#f4f4f4] font-bold' : 'text-white/40'}`}><Flame className="w-4 h-4" />{t.tabFeed}</button>
          <button onClick={() => { setViewingProfileId(null); setActiveTab('map'); }} className={`flex flex-col items-center gap-1 text-[9px] tracking-widest uppercase ${activeTab === 'map' ? 'text-[#f4f4f4] font-bold' : 'text-white/40'}`}><MapPin className="w-4 h-4" />{t.tabMap}</button>
          <button onClick={() => { setViewingProfileId(null); setActiveTab('upload'); }} className={`flex flex-col items-center gap-1 text-[9px] tracking-widest uppercase ${activeTab === 'upload' ? 'text-[#f4f4f4] font-bold' : 'text-white/40'}`}><PlusSquare className="w-4 h-4" />{t.tabUpload}</button>
          <button onClick={() => { setViewingProfileId(null); setActiveTab('dms'); }} className={`flex flex-col items-center gap-1 text-[9px] tracking-widest uppercase ${activeTab === 'dms' ? 'text-[#f4f4f4] font-bold' : 'text-white/40'}`}><MessageSquare className="w-4 h-4" />{t.tabDms}</button>
          <button onClick={() => { setViewingProfileId(null); setActiveTab('profile'); }} className={`flex flex-col items-center gap-1 text-[9px] tracking-widest uppercase ${activeTab === 'profile' ? 'text-[#f4f4f4] font-bold' : 'text-white/40'}`}><User className="w-4 h-4" />{t.tabProfile}</button>
        </div>
      </nav>
    </div>
  );
}
