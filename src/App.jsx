import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Calendar,
  Camera,
  Check,
  Edit3,
  ExternalLink,
  Film,
  Flame,
  Heart,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Music,
  Play,
  Plus,
  PlusSquare,
  RefreshCw,
  Search,
  Send,
  Settings,
  Share2,
  ShoppingBag,
  Sparkles,
  Square,
  Tag,
  Trash2,
  Upload,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { supabase } from './supabaseClient';
import NoSocialPromo916 from './NoSocialPromo916';

const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const LANG_STORAGE_KEY = 'nosocial_lang_v1';
const CUSTOM_BRANDS_STORAGE_KEY = 'nosocial_custom_brands_v1';
const OSM_CACHE_STORAGE_KEY = 'nosocial_osm_clubs_cache_v1';
const OSM_CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 días
const MOD_HANDLE = 'nosocial';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://lz4.overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const GLOBAL_CITY_PRESETS = [
  { label: 'MADRID', lat: 40.4168, lng: -3.7038, zoom: 13 },
  { label: 'BERLIN', lat: 52.52, lng: 13.405, zoom: 13 },
  { label: 'LONDON', lat: 51.5072, lng: -0.1276, zoom: 13 },
  { label: 'TOKYO', lat: 35.6762, lng: 139.6503, zoom: 13 },
  { label: 'NYC', lat: 40.7128, lng: -74.006, zoom: 13 },
  { label: 'PARIS', lat: 48.8566, lng: 2.3522, zoom: 13 },
  { label: 'BARCELONA', lat: 41.3874, lng: 2.1686, zoom: 13 },
];

// Fallback mínimo por ciudad para que el mapa no quede vacío si Overpass está caído/saturado
const FALLBACK_CITY_CLUBS = {
  BERLIN: [
    { id: 'fb-ber-1', title: 'Berghain / Panorama Bar', venue: 'Am Wriezener Bahnhof', city: 'Berlin', lat: 52.5111, lng: 13.443, source: 'fallback' },
    { id: 'fb-ber-2', title: 'Tresor', venue: 'Köpenicker Str. 70', city: 'Berlin', lat: 52.5105, lng: 13.4193, source: 'fallback' },
    { id: 'fb-ber-3', title: 'Watergate', venue: 'Falckensteinstr. 49', city: 'Berlin', lat: 52.4995, lng: 13.4472, source: 'fallback' },
    { id: 'fb-ber-4', title: 'Sisyphos', venue: 'Hauptstraße 15', city: 'Berlin', lat: 52.4961, lng: 13.4894, source: 'fallback' },
    { id: 'fb-ber-5', title: 'KitKatClub', venue: 'Köpenicker Str. 76', city: 'Berlin', lat: 52.5103, lng: 13.4216, source: 'fallback' },
  ],
  LONDON: [
    { id: 'fb-lon-1', title: 'Fabric', venue: '77A Charterhouse St', city: 'London', lat: 51.5197, lng: -0.1026, source: 'fallback' },
    { id: 'fb-lon-2', title: 'Ministry of Sound', venue: '103 Gaunt St', city: 'London', lat: 51.4979, lng: -0.0992, source: 'fallback' },
    { id: 'fb-lon-3', title: 'Fold', venue: 'Gillian St', city: 'London', lat: 51.4926, lng: 0.0329, source: 'fallback' },
  ],
  TOKYO: [
    { id: 'fb-tyo-1', title: 'WOMB', venue: '2-16 Maruyamacho', city: 'Tokyo', lat: 35.6562, lng: 139.6952, source: 'fallback' },
    { id: 'fb-tyo-2', title: 'Vent', venue: '3-18-19 Minami-Aoyama', city: 'Tokyo', lat: 35.6634, lng: 139.7131, source: 'fallback' },
  ],
  NYC: [
    { id: 'fb-nyc-1', title: 'Basement', venue: '52-19 Flushing Ave', city: 'New York', lat: 40.7135, lng: -73.9136, source: 'fallback' },
    { id: 'fb-nyc-2', title: 'Nowadays', venue: '56-06 Cooper Ave', city: 'New York', lat: 40.7016, lng: -73.9056, source: 'fallback' },
  ],
  PARIS: [
    { id: 'fb-par-1', title: 'Rex Club', venue: '5 Bd Poissonnière', city: 'Paris', lat: 48.871, lng: 2.3478, source: 'fallback' },
    { id: 'fb-par-2', title: 'Concrete / Dock B', venue: 'Pantin', city: 'Paris', lat: 48.895, lng: 2.404, source: 'fallback' },
  ],
  BARCELONA: [
    { id: 'fb-bcn-1', title: 'Razzmatazz', venue: 'C/ dels Almogàvers 122', city: 'Barcelona', lat: 41.3979, lng: 2.1912, source: 'fallback' },
    { id: 'fb-bcn-2', title: 'Moog', venue: "C/ de l'Arc del Teatre 3", city: 'Barcelona', lat: 41.3788, lng: 2.1763, source: 'fallback' },
  ],
  MADRID: [
    { id: 'fb-mad-1', title: 'Laster Club', venue: 'C/ de la Cruz 12', city: 'Madrid', lat: 40.4163, lng: -3.7024, source: 'fallback' },
    { id: 'fb-mad-2', title: 'Mondo Disko', venue: 'C/ de Alcalá 20', city: 'Madrid', lat: 40.4182, lng: -3.6997, source: 'fallback' },
  ],
};

const CYBERPUNK_STYLES = `
@keyframes cp-glitch-skew {
  0%, 92%, 100% {
    transform: translate(0, 0) skew(0deg);
    clip-path: inset(0 0 0 0);
  }
  93% {
    transform: translate(-3px, 0) skew(-2deg);
    clip-path: inset(12% 0 62% 0);
  }
  95% {
    transform: translate(3px, -1px) skew(2deg);
    clip-path: inset(58% 0 14% 0);
  }
  97% {
    transform: translate(-1px, 1px) skew(0deg);
    clip-path: inset(30% 0 38% 0);
  }
}

@keyframes cp-rgb-pulse {
  0%, 100% {
    text-shadow: -1.5px 0 rgba(0, 240, 255, 0.7), 1.5px 0 rgba(255, 0, 60, 0.7);
  }
  50% {
    text-shadow: 1.5px 0 rgba(0, 240, 255, 0.85), -1.5px 0 rgba(255, 0, 60, 0.85);
  }
}

@keyframes cp-tab-in {
  0% {
    opacity: 0;
    transform: translateY(6px) skewX(-1.5deg);
    filter: contrast(1.4);
  }
  100% {
    opacity: 1;
    transform: translateY(0) skewX(0deg);
    filter: contrast(1);
  }
}

.cp-brand-glitch:hover {
  animation: cp-rgb-pulse 0.22s steps(2, end) infinite;
}

.cp-btn-cut {
  position: relative;
  clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
  transition: transform 0.12s steps(2, end), box-shadow 0.15s ease;
}

.cp-btn-cut:hover:not(:disabled) {
  animation: cp-glitch-skew 0.38s steps(2, end) 1;
  box-shadow: -2px 0 0 #00f0ff, 2px 0 0 #ff003c;
}

.cp-tab-enter {
  animation: cp-tab-in 0.22s steps(5, end) both;
}
`;

const DEFAULT_ARCHIVE_BRANDS = [
  'Rick Owens', 'Rick Owens DRKSHDW', 'Maison Margiela', 'MM6 Maison Margiela',
  'Enfants Riches Déprimés', 'Boris Bidjan Saberi', 'Guidi', 'Ann Demeulemeester',
  'Yohji Yamamoto', 'Number (N)ine', 'Undercover', 'Comme des Garçons',
  'Kapital', 'Visvim', 'Neighborhood', 'WTAPS', 'Cav Empt', 'Kiko Kostadinov',
  'Jean Paul Gaultier', 'Balenciaga', 'Vetements', 'Raf Simons', 'Helmut Lang',
  'Prada', 'Miu Miu', 'Saint Laurent', 'Celine', 'Dior', 'Acne Studios',
  'Dsquared2', 'Chrome Hearts', 'Carhartt WIP', 'Timberland', 'Harley-Davidson',
  'New Rock', 'Salomon', 'Nike', 'Adidas', "Arc'teryx", 'Stone Island',
  'C.P. Company', 'Zara', 'Archive', 'Custom', 'Song for the Mute', 'Post Archive Faction',
  'Hamcus', 'Julius', 'Damir Doma', 'Carol Christian Poell', 'Lemaire', 'Our Legacy',
  'Jil Sander', 'Bottega Veneta', 'Loewe', 'Givenchy', 'Alexander McQueen', 'Ottolinger',
  'Dion Lee', 'Marine Serre', 'Y/Project', 'Feng Chen Wang', 'Affix', 'Heliot Emil',
];

const BRAND_LINKS = {
  'Rick Owens': 'https://www.rickowens.eu',
  'Rick Owens DRKSHDW': 'https://www.rickowens.eu',
  'Maison Margiela': 'https://www.maisonmargiela.com',
  'MM6 Maison Margiela': 'https://www.maisonmargiela.com',
  'Enfants Riches Déprimés': 'https://enfantsrichesdeprimes.com',
  'Balenciaga': 'https://www.balenciaga.com',
  'Vetements': 'https://vetements.com',
  'Dsquared2': 'https://www.dsquared2.com',
  'Timberland': 'https://www.timberland.es',
  'Harley-Davidson': 'https://www.harley-davidson.com',
  'Zara': 'https://www.zara.com/es',
};

function getBrandShopUrl(brandName) {
  if (!brandName) return null;
  if (BRAND_LINKS[brandName]) return BRAND_LINKS[brandName];
  return `https://www.grailed.com/shop?query=${encodeURIComponent(brandName)}`;
}

const RADIO_STATIONS = [
  { id: 'nts-dark', name: 'NTS // DARK ELECTRONIC', url: 'https://stream-relay-geo.ntslive.net/stream2' },
  { id: 'nts-exp', name: 'NTS // EXP & SYNTH', url: 'https://stream-relay-geo.ntslive.net/stream' },
  { id: 'soma-drone', name: 'SOMA // DRONE & DARK AMBIENT', url: 'https://ice1.somafm.com/dronezone-128-mp3' },
  { id: 'soma-deepspace', name: 'SOMA // DEEP SPACE ONE', url: 'https://ice1.somafm.com/deepspaceone-128-mp3' },
  { id: 'soma-defcon', name: 'SOMA // DEF CON INDUSTRIAL', url: 'https://ice1.somafm.com/defcon-128-mp3' },
  { id: 'soma-cliqhop', name: 'SOMA // IDM & GLITCH', url: 'https://ice1.somafm.com/cliqhop-128-mp3' },
  { id: 'dublab', name: 'DUBLAB // ELECTRONIC & LAB', url: 'https://dublab.out.airtime.pro/dublab_a' },
];

const TRANSLATIONS = {
  es: {
    comments: 'COMMENTS',
    writeComment: 'ESCRIBIR COMMENT...',
    loginComment: 'ENTRA PARA COMENTAR',
    followingList: 'SIGUIENDO A',
    noFollowing: 'AÚN NO SIGUES A NADIE',
    sortTop: 'TOP',
    sortNew: 'RECIENTES',
    mediaAll: 'TODO',
    mediaImage: 'FOTO',
    mediaVideo: 'VÍDEO',
    allCities: 'TODAS CIUDADES',
    loading: 'CARGANDO ARCHIVE...',
    noMatches: 'SIN RESULTADOS',
    emptyArchive: 'ARCHIVE VACÍO',
    uploadFirst: 'SUBIR PRIMER ENTRY',
    close: 'CERRAR',
    loginRequired: 'INICIA SESIÓN EN PERFIL',
    selectMedia: 'SELECCIONAR FOTO O VÍDEO (MAX 50MB)',
    uploading: 'SUBIENDO...',
    publish: 'PUBLICAR',
    noOtherUsers: 'NO HAY OTROS USUARIOS',
    backProfile: 'VOLVER A MI PERFIL',
    settings: 'AJUSTES',
    language: 'IDIOMA',
    compactCards: 'TARJETAS DM COMPACTAS',
    saving: 'GUARDANDO...',
    saveProfile: 'GUARDAR PERFIL',
    logout: 'CERRAR SESIÓN',
    sendToDm: 'ENVIAR POR DM',
    privateAccountTitle: 'CUENTA PRIVADA // SOLO FOLLOWERS',
    privateAccountDesc: 'SIGUE ESTA CUENTA PARA VER SU ARCHIVE.',
    privateAccountToggle: 'CUENTA PRIVADA (SOLO FOLLOWERS)',
    tabFeed: 'FEED',
    tabMap: 'MAPA',
    tabUpload: 'SUBIR',
    tabDms: 'DMS',
    tabProfile: 'PERFIL',
    alerts: 'ALERTS',
    noAlerts: 'SIN NOTIFICACIONES',
    markAllRead: 'MARCAR LEÍDO',
  },
  en: {
    comments: 'COMMENTS',
    writeComment: 'WRITE COMMENT...',
    loginComment: 'LOGIN TO COMMENT',
    followingList: 'FOLLOWING',
    noFollowing: 'NOT FOLLOWING ANYONE YET',
    sortTop: 'TOP',
    sortNew: 'NEWEST',
    mediaAll: 'ALL',
    mediaImage: 'PHOTO',
    mediaVideo: 'VIDEO',
    allCities: 'ALL CITIES',
    loading: 'LOADING ARCHIVE...',
    noMatches: 'NO MATCHES',
    emptyArchive: 'ARCHIVE EMPTY',
    uploadFirst: 'UPLOAD FIRST ENTRY',
    close: 'CLOSE',
    loginRequired: 'LOGIN REQUIRED IN PROFILE',
    selectMedia: 'SELECT PHOTO OR VIDEO (MAX 50MB)',
    uploading: 'UPLOADING...',
    publish: 'PUBLISH',
    noOtherUsers: 'NO OTHER USERS YET',
    backProfile: 'BACK TO MY PROFILE',
    settings: 'SETTINGS',
    language: 'LANGUAGE',
    compactCards: 'COMPACT DM CARDS',
    saving: 'SAVING...',
    saveProfile: 'SAVE PROFILE',
    logout: 'LOGOUT',
    sendToDm: 'SEND TO DM',
    privateAccountTitle: 'PRIVATE ACCOUNT // FOLLOWERS ONLY',
    privateAccountDesc: 'FOLLOW THIS ACCOUNT TO VIEW ITS ARCHIVE.',
    privateAccountToggle: 'PRIVATE ACCOUNT (FOLLOWERS ONLY)',
    tabFeed: 'FEED',
    tabMap: 'MAP',
    tabUpload: 'UPLOAD',
    tabDms: 'DMS',
    tabProfile: 'PROFILE',
    alerts: 'ALERTS',
    noAlerts: 'NO NOTIFICATIONS',
    markAllRead: 'MARK READ',
  },
  fr: {
    comments: 'COMMENTS',
    writeComment: 'ÉCRIRE UN COMMENT...',
    loginComment: 'CONNECTEZ-VOUS',
    followingList: 'ABONNEMENTS',
    noFollowing: 'AUCUN ABONNEMENT',
    sortTop: 'TOP',
    sortNew: 'RÉCENTS',
    mediaAll: 'TOUT',
    mediaImage: 'PHOTO',
    mediaVideo: 'VIDÉO',
    allCities: 'TOUTES VILLES',
    loading: 'CHARGEMENT ARCHIVE...',
    noMatches: 'AUCUN RÉSULTAT',
    emptyArchive: 'ARCHIVE VIDE',
    uploadFirst: 'PUBLIER LE PREMIER ENTRY',
    close: 'FERMER',
    loginRequired: 'CONNEXION REQUISE DANS PROFIL',
    selectMedia: 'CHOISIR PHOTO OU VIDÉO (MAX 50MO)',
    uploading: 'ENVOI...',
    publish: 'PUBLIER',
    noOtherUsers: 'AUCUN AUTRE UTILISATEUR',
    backProfile: 'RETOUR MON PROFIL',
    settings: 'PARAMÈTRES',
    language: 'LANGUE',
    compactCards: 'CARTES DM COMPACTES',
    saving: 'ENREGISTREMENT...',
    saveProfile: 'ENREGISTRER PROFIL',
    logout: 'DÉCONNEXION',
    sendToDm: 'ENVOYER EN DM',
    privateAccountTitle: 'COMPTE PRIVÉ // ABONNÉS',
    privateAccountDesc: 'SUIVEZ CE COMPTE POUR VOIR SES ARCHIVES.',
    privateAccountToggle: 'COMPTE PRIVÉ (ABONNÉS)',
    tabFeed: 'FEED',
    tabMap: 'CARTE',
    tabUpload: 'PUBLIER',
    tabDms: 'DMS',
    tabProfile: 'PROFIL',
    alerts: 'ALERTS',
    noAlerts: 'AUCUNE NOTIFICATION',
    markAllRead: 'TOUT LU',
  },
};

function VideoPosterThumbnail({ src, alt = '' }) {
  const [posterUrl, setPosterUrl] = useState('');

  useEffect(() => {
    let cancelled = false;
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = src;

    const captureFrame = () => {
      if (cancelled) return;
      try {
        const w = video.videoWidth;
        const h = video.videoHeight;
        if (!w || !h) return;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(video, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (!cancelled) setPosterUrl(dataUrl);
      } catch {}
    };

    const onLoadedMetadata = () => {
      const targetTime = Math.min(0.15, (video.duration || 1) * 0.05);
      video.currentTime = targetTime;
    };

    video.addEventListener('loadedmetadata', onLoadedMetadata, { once: true });
    video.addEventListener('seeked', captureFrame, { once: true });

    return () => {
      cancelled = true;
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('seeked', captureFrame);
      video.src = '';
    };
  }, [src]);

  if (posterUrl) {
    return <img src={posterUrl} alt={alt} className="w-full h-full object-cover" />;
  }

  return (
    <video
      src={`${src}#t=0.15`}
      muted
      playsInline
      preload="metadata"
      className="w-full h-full object-cover pointer-events-none"
    />
  );
}

function FeedVideoPlayer({ src, className = 'w-full max-h-[440px] object-cover bg-black', showMuteToggle = true }) {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || typeof IntersectionObserver === 'undefined') return;

    videoEl.muted = isMuted;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            videoEl.muted = isMuted;
            videoEl.play().catch(() => {});
          } else {
            videoEl.pause();
          }
        });
      },
      { threshold: [0, 0.55, 0.85] }
    );

    observer.observe(videoEl);
    return () => {
      observer.disconnect();
      videoEl.pause();
    };
  }, [src, isMuted]);

  function handleToggleSound(e) {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted) videoRef.current.play().catch(() => {});
    }
  }

  return (
    <div className="relative bg-black">
      <video ref={videoRef} src={src} loop playsInline muted={isMuted} preload="metadata" className={className} />
      {showMuteToggle && (
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={isMuted ? 'Activar sonido' : 'Silenciar vídeo'}
          className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-2 py-1 bg-[#050505]/85 border border-white/35 text-[9px] uppercase tracking-widest text-[#f4f4f4] hover:bg-[#f4f4f4] hover:text-[#050505] transition"
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          <span>{isMuted ? 'MUTED' : 'SOUND'}</span>
        </button>
      )}
    </div>
  );
}

export default function App() {
  const showPromoStudio =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('promo') === '1';

  if (showPromoStudio) {
    return <NoSocialPromo916 />;
  }

  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved && TRANSLATIONS[saved] ? saved : 'es';
    } catch {
      return 'es';
    }
  });
  const t = TRANSLATIONS[lang] || TRANSLATIONS.es;

  useEffect(() => {
    try { localStorage.setItem(LANG_STORAGE_KEY, lang); } catch {}
  }, [lang]);

  const [customBrands, setCustomBrands] = useState(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_BRANDS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try { localStorage.setItem(CUSTOM_BRANDS_STORAGE_KEY, JSON.stringify(customBrands)); } catch {}
  }, [customBrands]);

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [allProfiles, setAllProfiles] = useState([]);
  const [viewingProfileId, setViewingProfileId] = useState(null);
  const [profileSubTab, setProfileSubTab] = useState('posts');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [compactDmCards, setCompactDmCards] = useState(false);

  const [followModal, setFollowModal] = useState({ open: false, type: 'followers', profileId: null });

  const [isPrivateAccount, setIsPrivateAccount] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  const [editBio, setEditBio] = useState('');
  const [editSong, setEditSong] = useState('');
  const [editBrands, setEditBrands] = useState(['', '', '']);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [songResults, setSongResults] = useState([]);
  const [searchingSong, setSearchingSong] = useState(false);
  const [showSongDropdown, setShowSongDropdown] = useState(false);

  const [activeTab, setActiveTab] = useState('feed');
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');

  const [posts, setPosts] = useState([]);
  const [postBrandsMap, setPostBrandsMap] = useState({});
  const [feedMode, setFeedMode] = useState('all');
  const [selectedFollowingUserId, setSelectedFollowingUserId] = useState('');
  const [mediaFilter, setMediaFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [sortMode, setSortMode] = useState('popular');
  const [tagSearch, setTagSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedUsername, setSelectedUsername] = useState('');

  const [allRespects, setAllRespects] = useState([]);
  const [respectedIds, setRespectedIds] = useState([]);
  const [savedPostIds, setSavedPostIds] = useState([]);
  const [comments, setComments] = useState([]);
  const [commentRespects, setCommentRespects] = useState([]);
  const [openCommentsByPost, setOpenCommentsByPost] = useState({});
  const [commentDraftByPost, setCommentDraftByPost] = useState({});
  const [follows, setFollows] = useState([]);

  const [showAlertsDrawer, setShowAlertsDrawer] = useState(false);
  const [alertsSeenAt, setAlertsSeenAt] = useState(() => {
    try {
      return localStorage.getItem('nosocial_alerts_seen_v1') || '1970-01-01T00:00:00.000Z';
    } catch {
      return '1970-01-01T00:00:00.000Z';
    }
  });

  const [messages, setMessages] = useState([]);
  const [selectedDmUserId, setSelectedDmUserId] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [sharePostTarget, setSharePostTarget] = useState(null);
  const [selectedPostModal, setSelectedPostModal] = useState(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [brandInput, setBrandInput] = useState('');
  const [postLocation, setPostLocation] = useState('');
  const [eventTag, setEventTag] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [showEventSuggestions, setShowEventSuggestions] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [events, setEvents] = useState([]);
  const [osmClubs, setOsmClubs] = useState([]);
  const [loadingClubs, setLoadingClubs] = useState(false);
  const [clubsStatus, setClubsStatus] = useState('IDLE');
  const [showClubsLayer, setShowClubsLayer] = useState(true);
  const [mapZoom, setMapZoom] = useState(12);
  const [selectedCity, setSelectedCity] = useState('Todas');
  const [eventSearch, setEventSearch] = useState('');
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [geocodingEvent, setGeocodingEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '', venue: '', street: '', city: 'Madrid', country: 'Spain',
    schedule: '', genre: '', ticket_url: '',
  });

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [authError, setAuthError] = useState('');

  const audioRef = useRef(null);
  const [stationIndex, setStationIndex] = useState(0);
  const [isRadioPlaying, setIsRadioPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [radioError, setRadioError] = useState(false);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const overpassAbortRef = useRef(null);
  const overpassCacheRef = useRef(new Map());
  const moveTimerRef = useRef(null);

  const currentStation = RADIO_STATIONS[stationIndex] || RADIO_STATIONS[0];

  const isModerator = useMemo(() => {
    const uname = (profile?.username || '').toLowerCase();
    return uname === MOD_HANDLE;
  }, [profile]);

  // Cargar caché persistente de OSM al iniciar
  useEffect(() => {
    try {
      const raw = localStorage.getItem(OSM_CACHE_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const now = Date.now();
      Object.entries(parsed || {}).forEach(([key, entry]) => {
        if (entry && Array.isArray(entry.data) && now - (entry.ts || 0) < OSM_CACHE_TTL_MS) {
          overpassCacheRef.current.set(key, entry.data);
        }
      });
    } catch {}
  }, []);

  function saveOsmCacheEntry(key, data) {
    overpassCacheRef.current.set(key, data);
    try {
      const raw = localStorage.getItem(OSM_CACHE_STORAGE_KEY);
      const store = raw ? JSON.parse(raw) : {};
      store[key] = { ts: Date.now(), data: data.slice(0, 120) };
      const keys = Object.keys(store);
      if (keys.length > 40) {
        delete store[keys[0]];
      }
      localStorage.setItem(OSM_CACHE_STORAGE_KEY, JSON.stringify(store));
    } catch {}
  }

  useEffect(() => {
    if (!profile) return;
    setEditBio(profile.bio || '');
    setEditSong(profile.now_playing || '');
    const favs = Array.isArray(profile.favorite_brands) ? profile.favorite_brands : [];
    setEditBrands([favs[0] || '', favs[1] || '', favs[2] || '']);
    if (typeof profile.is_private === 'boolean') setIsPrivateAccount(profile.is_private);
  }, [profile]);

  useEffect(() => {
    if (!file) { setPreviewUrl(''); return; }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const q = editSong.trim();
    if (!isEditingProfile || q.length < 2) { setSongResults([]); return; }
    const timer = setTimeout(async () => {
      setSearchingSong(true);
      try {
        const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=6`);
        const data = await res.json();
        setSongResults(Array.isArray(data?.results) ? data.results : []);
      } catch {
        setSongResults([]);
      } finally {
        setSearchingSong(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [editSong, isEditingProfile]);

  async function syncUserProfile(authUser, explicitUsername = '') {
    if (!authUser) return null;
    const metaUsername = (explicitUsername || authUser.user_metadata?.username || '').trim();
    const { data: existing, error: selErr } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (selErr) throw selErr;

    if (!existing) {
      const chosen = metaUsername || authUser.email.split('@')[0];
      const { data: created, error: upErr } = await supabase
        .from('profiles')
        .upsert([{
          id: authUser.id,
          username: chosen,
          bio: 'ARCHIVE // SOUND',
          now_playing: '',
          favorite_brands: [],
          attended_events: [],
          is_private: false,
        }], { onConflict: 'id' })
        .select()
        .single();

      if (upErr) throw upErr;

      setProfile(created);
      setAllProfiles((prev) => [...prev.filter((p) => p.id !== created.id), created]);
      return created;
    }

    const emailPrefix = authUser.email?.split('@')[0]?.toLowerCase();
    if (
      metaUsername &&
      existing.username?.toLowerCase() === emailPrefix &&
      metaUsername.toLowerCase() !== emailPrefix
    ) {
      const { data: updated, error: updErr } = await supabase
        .from('profiles')
        .update({ username: metaUsername })
        .eq('id', authUser.id)
        .select()
        .single();

      if (updErr) throw updErr;

      setProfile(updated);
      setAllProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      return updated;
    }

    setProfile(existing);
    return existing;
  }

  async function fetchAllProfiles() {
    const { data, error } = await supabase.from('profiles').select('*');
    if (!error && Array.isArray(data)) setAllProfiles(data);
  }

  async function fetchPostBrands() {
    const { data, error } = await supabase.from('post_brands').select('post_id, brand_name');
    if (error || !Array.isArray(data)) return;
    const map = {};
    data.forEach((row) => {
      if (!row?.post_id || !row?.brand_name) return;
      if (!map[row.post_id]) map[row.post_id] = [];
      if (!map[row.post_id].includes(row.brand_name)) map[row.post_id].push(row.brand_name);
    });
    setPostBrandsMap(map);
  }

  async function fetchPosts() {
    setLoading(true);
    setDbError('');
    try {
      const joinRes = await supabase
        .from('posts')
        .select('*, profiles(username, avatar_url, is_private)')
        .order('created_at', { ascending: false });

      if (!joinRes.error) {
        setPosts(Array.isArray(joinRes.data) ? joinRes.data : []);
        return;
      }

      const fallbackRes = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (fallbackRes.error) {
        setDbError(fallbackRes.error.message || 'Error al cargar posts');
        setPosts([]);
      } else {
        setPosts(Array.isArray(fallbackRes.data) ? fallbackRes.data : []);
      }
    } catch (err) {
      setDbError(err?.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  }

  async function fetchEvents() {
    const { data } = await supabase.from('events').select('*').order('city', { ascending: true });
    if (Array.isArray(data)) setEvents(data);
  }

  async function fetchRespects(currentUserId = user?.id) {
    const { data } = await supabase.from('respects').select('*');
    if (Array.isArray(data)) {
      setAllRespects(data);
      if (currentUserId) setRespectedIds(data.filter((r) => r.user_id === currentUserId).map((r) => r.post_id));
    }
  }

  async function fetchSavedPosts(currentUserId = user?.id) {
    if (!currentUserId) { setSavedPostIds([]); return; }
    const { data } = await supabase.from('saved_posts').select('post_id').eq('user_id', currentUserId);
    if (Array.isArray(data)) setSavedPostIds(data.map((s) => s.post_id));
  }

  async function fetchComments() {
    const { data } = await supabase.from('comments').select('*').order('created_at', { ascending: true });
    if (Array.isArray(data)) setComments(data);
  }

  async function fetchCommentRespects() {
    const { data } = await supabase.from('comment_respects').select('comment_id, user_id');
    if (Array.isArray(data)) setCommentRespects(data);
  }

  async function fetchFollows() {
    const { data } = await supabase.from('follows').select('*');
    if (Array.isArray(data)) setFollows(data);
  }

  async function fetchMessages(currentUserId = user?.id) {
    if (!currentUserId) { setMessages([]); return; }
    const { data } = await supabase
      .from('messages')
      .select('*')
      .or(`sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`)
      .order('created_at', { ascending: true });
    if (Array.isArray(data)) setMessages(data);
  }

  useEffect(() => {
    let mounted = true;
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      const currentUser = session?.user || null;
      if (!mounted) return;
      setUser(currentUser);
      await Promise.all([
        fetchAllProfiles(),
        fetchPosts(),
        fetchPostBrands(),
        fetchEvents(),
        fetchRespects(currentUser?.id),
        fetchSavedPosts(currentUser?.id),
        fetchComments(),
        fetchCommentRespects(),
        fetchFollows(),
        fetchMessages(currentUser?.id),
      ]);
      if (currentUser) {
        try { await syncUserProfile(currentUser); } catch {}
      }
    }
    init();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const currentUser = session?.user || null;
      setUser(currentUser);
      if (currentUser) {
        await Promise.all([
          syncUserProfile(currentUser).catch(() => {}),
          fetchRespects(currentUser.id),
          fetchSavedPosts(currentUser.id),
          fetchMessages(currentUser.id),
        ]);
      } else {
        setProfile(null);
        setRespectedIds([]);
        setSavedPostIds([]);
        setMessages([]);
      }
    });

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  function toggleRadio() {
    if (currentStation.externalUrl) {
      window.open(currentStation.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    setRadioError(false);
    if (isRadioPlaying) {
      audio.pause();
      setIsRadioPlaying(false);
    } else {
      audio.src = currentStation.url;
      audio.muted = isMuted;
      audio.play().then(() => setIsRadioPlaying(true)).catch(() => setRadioError(true));
    }
  }

  function nextStation() {
    const nextIdx = (stationIndex + 1) % RADIO_STATIONS.length;
    setStationIndex(nextIdx);
    setRadioError(false);
    const nextSt = RADIO_STATIONS[nextIdx];
    const audio = audioRef.current;
    if (!audio) return;
    if (nextSt.externalUrl) { audio.pause(); setIsRadioPlaying(false); return; }
    if (isRadioPlaying) { audio.src = nextSt.url; audio.play().catch(() => setRadioError(true)); }
  }

  function toggleMute() {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audioRef.current) audioRef.current.muted = nextMuted;
  }

  function formatPostDate(createdAt) {
    if (!createdAt) return '';
    const d = new Date(createdAt);
    if (Number.isNaN(d.getTime())) return '';
    const locale = lang === 'en' ? 'en-GB' : lang === 'fr' ? 'fr-FR' : 'es-ES';
    return d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  }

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

  function getPostBrands(post) {
    const fromJoin = postBrandsMap[post.id] || [];
    const list = [...fromJoin];
    if (post.archive_tag && !list.includes(post.archive_tag)) {
      list.unshift(post.archive_tag);
    }
    return list;
  }

  const notifications = useMemo(() => {
    if (!user) return [];
    const items = [];
    const myPostIds = new Set(posts.filter((p) => p.user_id === user.id).map((p) => p.id));

    allRespects.forEach((r, idx) => {
      if (r.user_id !== user.id && myPostIds.has(r.post_id)) {
        const actor = profilesById[r.user_id]?.username || 'anon';
        items.push({
          id: `res-${r.post_id}-${r.user_id}-${idx}`,
          type: 'respect',
          actorId: r.user_id,
          actorName: actor,
          postId: r.post_id,
          text: `RESPECTED YOUR ENTRY`,
          createdAt: r.created_at || postsById[r.post_id]?.created_at || '1970-01-01T00:00:00.000Z',
        });
      }
    });

    comments.forEach((c) => {
      if (c.user_id !== user.id && myPostIds.has(c.post_id)) {
        const actor = profilesById[c.user_id]?.username || 'anon';
        items.push({
          id: `com-${c.id}`,
          type: 'comment',
          actorId: c.user_id,
          actorName: actor,
          postId: c.post_id,
          text: `COMMENTED: "${c.content}"`,
          createdAt: c.created_at || '1970-01-01T00:00:00.000Z',
        });
      }
    });

    follows.forEach((f, idx) => {
      if (f.following_id === user.id && f.follower_id !== user.id) {
        const actor = profilesById[f.follower_id]?.username || 'anon';
        items.push({
          id: `fol-${f.follower_id}-${idx}`,
          type: 'follow',
          actorId: f.follower_id,
          actorName: actor,
          text: `STARTED FOLLOWING YOU`,
          createdAt: f.created_at || '1970-01-01T00:00:00.000Z',
        });
      }
    });

    messages.forEach((m) => {
      if (m.receiver_id === user.id && m.sender_id !== user.id) {
        const actor = profilesById[m.sender_id]?.username || 'anon';
        const isPost = typeof m.content === 'string' && /^\[POST:[^\]]+\]$/.test(m.content);
        items.push({
          id: `dm-${m.id}`,
          type: 'dm',
          actorId: m.sender_id,
          actorName: actor,
          text: isPost ? `SENT AN ARCHIVE ENTRY IN DM` : `DM: "${m.content}"`,
          createdAt: m.created_at || '1970-01-01T00:00:00.000Z',
        });
      }
    });

    return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 30);
  }, [user, posts, allRespects, comments, follows, messages, profilesById, postsById]);

  const unreadAlertsCount = useMemo(() => {
    const seenTs = new Date(alertsSeenAt).getTime() || 0;
    return notifications.filter((n) => (new Date(n.createdAt).getTime() || 0) > seenTs).length;
  }, [notifications, alertsSeenAt]);

  function markAlertsRead() {
    const nowIso = new Date().toISOString();
    setAlertsSeenAt(nowIso);
    try { localStorage.setItem('nosocial_alerts_seen_v1', nowIso); } catch {}
  }

  const myFollowingIds = useMemo(
    () => (user ? follows.filter((f) => f.follower_id === user.id).map((f) => f.following_id) : []),
    [follows, user]
  );

  function getFollowerCount(profileId) { return follows.filter((f) => f.following_id === profileId).length; }
  function getFollowingCount(profileId) { return follows.filter((f) => f.follower_id === profileId).length; }

  const followModalUsers = useMemo(() => {
    if (!followModal.open || !followModal.profileId) return [];
    const ids = followModal.type === 'followers'
      ? follows.filter((f) => f.following_id === followModal.profileId).map((f) => f.follower_id)
      : follows.filter((f) => f.follower_id === followModal.profileId).map((f) => f.following_id);
    return Array.from(new Set(ids)).map((id) => profilesById[id] || { id, username: 'anon' });
  }, [followModal, follows, profilesById]);

  function openUserProfile(targetUserId) {
    setFollowModal({ open: false, type: 'followers', profileId: null });
    setShowAlertsDrawer(false);
    setSelectedPostModal(null);
    setViewingProfileId(targetUserId === user?.id ? null : targetUserId);
    setProfileSubTab('posts');
    setIsEditingProfile(false);
    setShowSettingsPanel(false);
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function toggleFollow(targetUserId) {
    if (!user || targetUserId === user.id) return;
    const exists = myFollowingIds.includes(targetUserId);
    if (exists) {
      setFollows((prev) => prev.filter((f) => !(f.follower_id === user.id && f.following_id === targetUserId)));
      if (selectedFollowingUserId === targetUserId) setSelectedFollowingUserId('');
      await supabase.from('follows').delete().match({ follower_id: user.id, following_id: targetUserId });
    } else {
      setFollows((prev) => [...prev, { follower_id: user.id, following_id: targetUserId, created_at: new Date().toISOString() }]);
      await supabase.from('follows').insert([{ follower_id: user.id, following_id: targetUserId }]);
    }
  }

  async function handleTogglePrivateAccount() {
    if (!user) { setActiveTab('profile'); return; }
    const nextValue = !isPrivateAccount;
    setSavingPrivacy(true);
    setIsPrivateAccount(nextValue);
    try {
      const { error } = await supabase.from('profiles').update({ is_private: nextValue }).eq('id', user.id);
      if (error) throw error;
      setProfile((prev) => (prev ? { ...prev, is_private: nextValue } : prev));
      setAllProfiles((prev) => prev.map((p) => (p.id === user.id ? { ...p, is_private: nextValue } : p)));
    } catch (err) {
      setIsPrivateAccount(!nextValue);
      alert('PRIVACY ERROR: ' + err.message);
    } finally {
      setSavingPrivacy(false);
    }
  }

  async function toggleSavePost(postId) {
    if (!user) { setActiveTab('profile'); return; }
    const exists = savedPostIds.includes(postId);
    if (exists) {
      setSavedPostIds((prev) => prev.filter((id) => id !== postId));
      await supabase.from('saved_posts').delete().match({ user_id: user.id, post_id: postId });
    } else {
      setSavedPostIds((prev) => [...prev, postId]);
      await supabase.from('saved_posts').insert([{ user_id: user.id, post_id: postId }]);
    }
  }

  async function handleDeletePost(postId) {
    const targetPost = posts.find((p) => p.id === postId);
    const canDelete = Boolean(user && (targetPost?.user_id === user.id || isModerator));
    if (!canDelete) return;
    if (!window.confirm(isModerator && targetPost?.user_id !== user.id ? 'MOD // DELETE THIS ENTRY FROM ANOTHER ACCOUNT?' : 'DELETE THIS ARCHIVE ENTRY?')) return;

    const query = isModerator
      ? supabase.from('posts').delete().eq('id', postId)
      : supabase.from('posts').delete().match({ id: postId, user_id: user.id });

    const { error } = await query;
    if (error) { alert('DELETE ERROR: ' + error.message); return; }
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (selectedPostModal?.id === postId) setSelectedPostModal(null);
  }

  function toggleCommentsDrawer(postId) {
    setOpenCommentsByPost((prev) => ({ ...prev, [postId]: !prev[postId] }));
  }

  async function handleAddComment(e, postId) {
    e.preventDefault();
    const draft = (commentDraftByPost[postId] || '').trim();
    if (!user || !draft) return;
    const { data, error } = await supabase
      .from('comments')
      .insert([{ post_id: postId, user_id: user.id, content: draft }])
      .select()
      .single();
    if (!error && data) {
      setComments((prev) => [...prev, data]);
      setCommentDraftByPost((prev) => ({ ...prev, [postId]: '' }));
      setOpenCommentsByPost((prev) => ({ ...prev, [postId]: true }));
    }
  }

  async function handleDeleteComment(comment) {
    const canDelete = Boolean(user && (comment.user_id === user.id || isModerator));
    if (!canDelete) return;
    const query = isModerator
      ? supabase.from('comments').delete().eq('id', comment.id)
      : supabase.from('comments').delete().match({ id: comment.id, user_id: user.id });

    const { error } = await query;
    if (error) { alert('COMMENT DELETE ERROR: ' + error.message); return; }
    setComments((prev) => prev.filter((c) => c.id !== comment.id));
    setCommentRespects((prev) => prev.filter((r) => r.comment_id !== comment.id));
  }

  async function toggleCommentRespect(commentId) {
    if (!user) { setActiveTab('profile'); return; }
    const exists = commentRespects.some((r) => r.comment_id === commentId && r.user_id === user.id);
    if (exists) {
      setCommentRespects((prev) => prev.filter((r) => !(r.comment_id === commentId && r.user_id === user.id)));
      await supabase.from('comment_respects').delete().match({ comment_id: commentId, user_id: user.id });
    } else {
      setCommentRespects((prev) => [...prev, { comment_id: commentId, user_id: user.id }]);
      await supabase.from('comment_respects').insert([{ comment_id: commentId, user_id: user.id }]);
    }
  }

  async function sendPostToUserDM(post, receiverId) {
    if (!user || !receiverId) return;
    const { data, error } = await supabase
      .from('messages')
      .insert([{ sender_id: user.id, receiver_id: receiverId, content: `[POST:${post.id}]` }])
      .select()
      .single();
    if (!error && data) {
      setMessages((prev) => [...prev, data]);
      setSelectedDmUserId(receiverId);
      setSharePostTarget(null);
      setSelectedPostModal(null);
      setActiveTab('dms');
    }
  }

  async function handleShareExternal(post) {
    const shareUrl = `${window.location.origin}/?post=${post.id}`;
    const text = post.caption ? `${post.caption} — NO//SOCIAL` : 'NO//SOCIAL ARCHIVE';
    if (navigator.share) {
      try { await navigator.share({ title: 'NO//SOCIAL', text, url: shareUrl }); return; } catch {}
    }
    try { await navigator.clipboard.writeText(shareUrl); alert('LINK COPIED'); } catch {}
  }

  async function toggleAttendedEvent(eventTitle) {
    if (!user) { setActiveTab('profile'); return; }
    const current = Array.isArray(profile?.attended_events) ? profile.attended_events : [];
    const next = current.includes(eventTitle) ? current.filter((item) => item !== eventTitle) : [...current, eventTitle];
    const { error } = await supabase.from('profiles').update({ attended_events: next }).eq('id', user.id);
    if (!error) {
      setProfile((prev) => ({ ...(prev || {}), attended_events: next }));
      setAllProfiles((prev) => prev.map((p) => (p.id === user.id ? { ...p, attended_events: next } : p)));
    }
  }

  async function handleAvatarUpload(e) {
    const avatarFile = e.target.files?.[0];
    if (!avatarFile || !user) return;
    setUploadingAvatar(true);
    try {
      const ext = avatarFile.name.split('.').pop();
      const fileName = `avatar-${user.id}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('media').upload(fileName, avatarFile);
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from('media').getPublicUrl(fileName);
      const { error: dbErr } = await supabase.from('profiles').update({ avatar_url: pub.publicUrl }).eq('id', user.id);
      if (dbErr) throw dbErr;
      setProfile((prev) => ({ ...(prev || {}), avatar_url: pub.publicUrl }));
      setAllProfiles((prev) => prev.map((p) => (p.id === user.id ? { ...p, avatar_url: pub.publicUrl } : p)));
    } catch (err) {
      alert('AVATAR ERROR: ' + err.message);
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    const cleanBrands = editBrands.map((b) => b.trim()).filter(Boolean).slice(0, 3);
    const { error } = await supabase
      .from('profiles')
      .update({ bio: editBio.trim(), now_playing: editSong.trim(), favorite_brands: cleanBrands })
      .eq('id', user.id);
    setSavingProfile(false);
    if (!error) {
      setProfile((prev) => ({ ...(prev || {}), bio: editBio.trim(), now_playing: editSong.trim(), favorite_brands: cleanBrands }));
      setAllProfiles((prev) => prev.map((p) => (p.id === user.id ? { ...p, bio: editBio.trim(), now_playing: editSong.trim(), favorite_brands: cleanBrands } : p)));
      setIsEditingProfile(false);
    }
  }

  const respectCountByPost = useMemo(() => {
    const map = {};
    allRespects.forEach((r) => { map[r.post_id] = (map[r.post_id] || 0) + 1; });
    return map;
  }, [allRespects]);

  function canViewUserContent(targetUserId, postAuthorMeta = null) {
    if (!targetUserId) return true;
    if (user && targetUserId === user.id) return true;
    const targetProfile = profilesById[targetUserId] || postAuthorMeta;
    if (!targetProfile) return true;
    if (!targetProfile.is_private) return true;
    return Boolean(user && myFollowingIds.includes(targetUserId));
  }

  const cities = useMemo(() => ['Todas', ...Array.from(new Set(events.map((e) => e.city).filter(Boolean)))], [events]);
  const postLocations = useMemo(() => Array.from(new Set(posts.map((p) => p.location?.trim()).filter(Boolean))), [posts]);

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return events.filter((e) => {
      const matchCity = selectedCity === 'Todas' || e.city === selectedCity;
      const matchSearch = !q || e.title?.toLowerCase().includes(q) || e.venue?.toLowerCase().includes(q) || e.address_line?.toLowerCase().includes(q) || e.city?.toLowerCase().includes(q) || e.genre?.toLowerCase().includes(q);
      return matchCity && matchSearch;
    });
  }, [events, selectedCity, eventSearch]);

  const filteredOsmClubs = useMemo(() => {
    if (!showClubsLayer) return [];
    const q = eventSearch.trim().toLowerCase();
    if (!q) return osmClubs;
    return osmClubs.filter((c) =>
      c.title?.toLowerCase().includes(q) ||
      c.venue?.toLowerCase().includes(q) ||
      c.city?.toLowerCase().includes(q)
    );
  }, [osmClubs, showClubsLayer, eventSearch]);

  async function fetchGlobalClubsInBounds(bounds, { force = false, presetLabel = '' } = {}) {
    if (!bounds) return;
    const south = bounds.getSouth().toFixed(2);
    const west = bounds.getWest().toFixed(2);
    const north = bounds.getNorth().toFixed(2);
    const east = bounds.getEast().toFixed(2);
    const key = `${south},${west},${north},${east}`;

    if (!force && overpassCacheRef.current.has(key)) {
      const cached = overpassCacheRef.current.get(key);
      if (cached.length > 0) {
        setOsmClubs(cached);
        setClubsStatus(`CACHE (${cached.length})`);
        return;
      }
    }

    if (overpassAbortRef.current) overpassAbortRef.current.abort();
    const controller = new AbortController();
    overpassAbortRef.current = controller;

    setLoadingClubs(true);
    setClubsStatus('SCANNING OSM...');

    const query = `[out:json][timeout:18];nwr["amenity"="nightclub"](${south},${west},${north},${east});out center 180;`;
    const body = `data=${encodeURIComponent(query)}`;

    try {
      let data = null;
      let lastStatus = '';

      for (const endpoint of OVERPASS_ENDPOINTS) {
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
            body,
            signal: controller.signal,
          });
          lastStatus = `${res.status}`;
          if (res.ok) {
            data = await res.json();
            break;
          }
        } catch (err) {
          if (err?.name === 'AbortError') throw err;
          lastStatus = 'NET_ERR';
        }
      }

      if (!data) {
        const fb = presetLabel && FALLBACK_CITY_CLUBS[presetLabel] ? FALLBACK_CITY_CLUBS[presetLabel] : [];
        if (fb.length > 0) {
          setOsmClubs(fb);
          setClubsStatus(`FALLBACK (${fb.length}) // OSM ${lastStatus}`);
        } else {
          setClubsStatus(`OSM DOWN (${lastStatus || 'ERR'})`);
        }
        return;
      }

      const parsed = (data?.elements || [])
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
            title: name,
            venue: street || 'NIGHTCLUB',
            city: tags['addr:city'] || presetLabel || 'GLOBAL',
            lat,
            lng,
            source: 'osm',
          };
        })
        .filter(Boolean);

      if (parsed.length > 0) {
        saveOsmCacheEntry(key, parsed);
        setOsmClubs(parsed);
        setClubsStatus(`OSM OK (${parsed.length})`);
      } else {
        const fb = presetLabel && FALLBACK_CITY_CLUBS[presetLabel] ? FALLBACK_CITY_CLUBS[presetLabel] : [];
        setOsmClubs(fb);
        setClubsStatus(fb.length ? `FALLBACK (${fb.length})` : '0 CLUBS IN AREA');
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        const fb = presetLabel && FALLBACK_CITY_CLUBS[presetLabel] ? FALLBACK_CITY_CLUBS[presetLabel] : [];
        if (fb.length > 0) {
          setOsmClubs(fb);
          setClubsStatus(`FALLBACK (${fb.length})`);
        } else {
          setClubsStatus('OSM ERR');
        }
      }
    } finally {
      setLoadingClubs(false);
    }
  }

  function jumpToMapPreset(preset) {
    setSelectedCity('Todas');
    setEventSearch('');
    const map = mapInstanceRef.current;
    if (!map) return;
    const targetZoom = Math.max(preset.zoom, 13);
    map.setView([preset.lat, preset.lng], targetZoom, { animate: false });
    setMapZoom(targetZoom);
    const fb = FALLBACK_CITY_CLUBS[preset.label];
    if (fb) {
      setOsmClubs(fb);
      setClubsStatus(`LOADING ${preset.label}...`);
    }
    fetchGlobalClubsInBounds(map.getBounds(), { force: true, presetLabel: preset.label });
  }

  async function jumpToSearchedCity(e) {
    e?.preventDefault?.();
    const q = eventSearch.trim();
    if (!q || !mapInstanceRef.current) return;
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`);
      const data = await res.json();
      if (Array.isArray(data) && data[0]) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        mapInstanceRef.current.setView([lat, lng], 13, { animate: false });
        setMapZoom(13);
        fetchGlobalClubsInBounds(mapInstanceRef.current.getBounds(), { force: true, presetLabel: q.toUpperCase() });
      }
    } catch {}
  }

  useEffect(() => {
    if (activeTab !== 'map') {
      if (moveTimerRef.current) clearTimeout(moveTimerRef.current);
      if (overpassAbortRef.current) overpassAbortRef.current.abort();
      if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; markersLayerRef.current = null; }
      return;
    }
    if (!window.L || !mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = window.L.map(mapContainerRef.current, { center: [40.4168, -3.7038], zoom: 12 });
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 19 }).addTo(map);
      markersLayerRef.current = window.L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      setMapZoom(12);
      setTimeout(() => {
        if (mapInstanceRef.current) {
          fetchGlobalClubsInBounds(mapInstanceRef.current.getBounds(), { presetLabel: 'MADRID' });
        }
      }, 250);

      map.on('moveend', () => {
        const z = map.getZoom();
        setMapZoom(z);
        if (moveTimerRef.current) clearTimeout(moveTimerRef.current);
        moveTimerRef.current = setTimeout(() => {
          if (z >= 11) {
            fetchGlobalClubsInBounds(map.getBounds());
          } else {
            setClubsStatus('ZOOM >= 11 FOR OSM');
          }
        }, 650);
      });
    }

    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    layer.clearLayers();

    const validBounds = [];

    filteredEvents.forEach((ev) => {
      if (typeof ev.lat !== 'number' || typeof ev.lng !== 'number') return;
      validBounds.push([ev.lat, ev.lng]);
      const marker = window.L.circleMarker([ev.lat, ev.lng], {
        radius: 6,
        fillColor: '#000000',
        color: '#ffffff',
        weight: 2,
        opacity: 1,
        fillOpacity: 1,
      });
      const addrLine = ev.address_line ? `<div style="font-size:10px;opacity:.85;">${ev.address_line}</div>` : '';
      marker.bindPopup(`<div style="font-family:monospace;color:#050505;min-width:170px;"><div style="font-size:9px;opacity:.6;text-transform:uppercase;">EVENT // COMMUNITY</div><div style="font-weight:bold;font-size:12px;text-transform:uppercase;">${ev.title}</div><div style="font-size:10px;opacity:.8;">${ev.venue} · ${ev.city}</div>${addrLine}<div style="font-size:10px;margin-top:4px;">${ev.schedule}</div>${ev.ticket_url ? `<a href="${ev.ticket_url}" target="_blank" style="display:inline-block;margin-top:6px;padding:3px 8px;background:#050505;color:#ffffff;text-decoration:none;font-size:9px;text-transform:uppercase;">ENTRADAS ↗</a>` : ''}</div>`);
      marker.addTo(layer);
    });

    filteredOsmClubs.forEach((club) => {
      const marker = window.L.circleMarker([club.lat, club.lng], {
        radius: 5,
        fillColor: '#00f0ff',
        color: '#050505',
        weight: 1.2,
        opacity: 0.95,
        fillOpacity: 0.9,
      });
      marker.bindPopup(`<div style="font-family:monospace;color:#050505;min-width:160px;"><div style="font-size:9px;opacity:.6;text-transform:uppercase;">CLUB // ${club.source === 'fallback' ? 'INDEX' : 'GLOBAL OSM'}</div><div style="font-weight:bold;font-size:11px;text-transform:uppercase;">${club.title}</div><div style="font-size:10px;opacity:.8;">${club.venue}</div><div style="font-size:9px;opacity:.65;margin-top:2px;">${club.city}</div></div>`);
      marker.addTo(layer);
    });

    if (selectedCity !== 'Todas' && validBounds.length > 0) {
      map.fitBounds(validBounds, { padding: [30, 30], maxZoom: 13 });
    }
  }, [activeTab, filteredEvents, filteredOsmClubs, selectedCity]);

  async function geocodeStreetAddress(street, city, country) {
    const query = [street, city, country].map((s) => (s || '').trim()).filter(Boolean).join(', ');
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
    );
    if (!res.ok) throw new Error('GEOCODER UNAVAILABLE');
    const data = await res.json();
    if (!Array.isArray(data) || !data[0]) throw new Error('DIRECCIÓN NO ENCONTRADA');
    return {
      lat: parseFloat(data[0].lat),
      lng: parseFloat(data[0].lon),
    };
  }

  async function handleAddEvent(e) {
    e.preventDefault();
    if (!user) { setActiveTab('profile'); return; }
    setGeocodingEvent(true);
    try {
      const { lat, lng } = await geocodeStreetAddress(newEvent.street, newEvent.city, newEvent.country);
      const payload = {
        title: newEvent.title.trim(),
        venue: newEvent.venue.trim(),
        address_line: newEvent.street.trim(),
        city: newEvent.city.trim(),
        schedule: newEvent.schedule.trim(),
        genre: newEvent.genre.trim() || null,
        lat,
        lng,
        ticket_url: newEvent.ticket_url.trim() || null,
      };

      let { error } = await supabase.from('events').insert([payload]);
      if (error && /address_line/i.test(error.message || '')) {
        const { address_line, ...fallbackPayload } = payload;
        const retry = await supabase.from('events').insert([fallbackPayload]);
        error = retry.error;
      }

      if (error) { alert('ERROR: ' + error.message); return; }

      setNewEvent({
        title: '', venue: '', street: '', city: 'Madrid', country: 'Spain',
        schedule: '', genre: '', ticket_url: '',
      });
      setShowAddEvent(false);
      await fetchEvents();
    } catch (err) {
      alert(err?.message || 'ERROR AL GEOCODIFICAR DIRECCIÓN');
    } finally {
      setGeocodingEvent(false);
    }
  }

  const allAvailableTags = useMemo(() => {
    const fromPosts = posts.flatMap((p) => getPostBrands(p));
    return Array.from(new Set([...fromPosts, ...customBrands, ...DEFAULT_ARCHIVE_BRANDS]));
  }, [posts, postBrandsMap, customBrands]);

  const uploadTagSuggestions = useMemo(() => {
    const q = brandInput.trim().toLowerCase();
    const base = q
      ? allAvailableTags.filter((tag) => tag.toLowerCase().includes(q))
      : allAvailableTags;
    return base.filter((tag) => !selectedBrands.some((s) => s.toLowerCase() === tag.toLowerCase())).slice(0, 25);
  }, [brandInput, allAvailableTags, selectedBrands]);

  function addBrandChip(rawName) {
    const clean = (rawName || '').trim();
    if (!clean) return;
    const exists = selectedBrands.some((b) => b.toLowerCase() === clean.toLowerCase());
    if (!exists) {
      setSelectedBrands((prev) => [...prev, clean]);
    }
    if (!allAvailableTags.some((b) => b.toLowerCase() === clean.toLowerCase())) {
      setCustomBrands((prev) => [clean, ...prev]);
    }
    setBrandInput('');
    setShowTagSuggestions(false);
  }

  function removeBrandChip(brandName) {
    setSelectedBrands((prev) => prev.filter((b) => b !== brandName));
  }

  const dmRecipients = useMemo(() => (user ? allProfiles.filter((p) => p.id !== user.id) : []), [allProfiles, user]);
  const followingProfiles = useMemo(() => myFollowingIds.map((id) => profilesById[id]).filter(Boolean), [myFollowingIds, profilesById]);

  useEffect(() => {
    if (!user) { setSelectedDmUserId(''); return; }
    if (!selectedDmUserId && dmRecipients.length > 0) setSelectedDmUserId(dmRecipients[0].id);
  }, [user, dmRecipients, selectedDmUserId]);

  const activeDmThread = useMemo(() => {
    if (!user || !selectedDmUserId) return [];
    return messages.filter((m) => (m.sender_id === user.id && m.receiver_id === selectedDmUserId) || (m.sender_id === selectedDmUserId && m.receiver_id === user.id));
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
    let basePosts = posts.filter((p) => canViewUserContent(p.user_id, p.profiles));
    if (feedMode === 'following' && user) basePosts = basePosts.filter((p) => myFollowingIds.includes(p.user_id) && p.user_id !== user.id);
    if (feedMode === 'following' && selectedFollowingUserId) basePosts = basePosts.filter((p) => p.user_id === selectedFollowingUserId);
    if (mediaFilter !== 'all') basePosts = basePosts.filter((p) => (p.media_type || 'image') === mediaFilter);
    if (locationFilter) basePosts = basePosts.filter((p) => p.location?.toLowerCase() === locationFilter.toLowerCase());

    if (selectedUsername) {
      basePosts = basePosts.filter((p) => (p.profiles?.username || profilesById[p.user_id]?.username)?.toLowerCase() === selectedUsername.toLowerCase());
    } else {
      const filter = (selectedTag || tagSearch).trim().toLowerCase();
      if (filter) {
        basePosts = basePosts.filter((p) => {
          const uname = p.profiles?.username || profilesById[p.user_id]?.username || '';
          const postBrands = getPostBrands(p);
          return postBrands.some((b) => b.toLowerCase().includes(filter)) || uname.toLowerCase().includes(filter.replace(/^@/, '')) || p.location?.toLowerCase().includes(filter) || p.event_tag?.toLowerCase().includes(filter);
        });
      }
    }

    const sorted = [...basePosts];
    if (sortMode === 'popular') {
      sorted.sort((a, b) => (respectCountByPost[b.id] || 0) - (respectCountByPost[a.id] || 0) || new Date(b.created_at || 0) - new Date(a.created_at || 0));
    } else {
      sorted.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }
    return sorted;
  }, [posts, postBrandsMap, feedMode, selectedFollowingUserId, mediaFilter, locationFilter, selectedTag, selectedUsername, tagSearch, myFollowingIds, user, profilesById, sortMode, respectCountByPost]);

  const savedPostsList = useMemo(
    () => posts.filter((p) => savedPostIds.includes(p.id) && canViewUserContent(p.user_id, p.profiles)),
    [posts, savedPostIds, user, profilesById, myFollowingIds]
  );

  const activeProfileId = viewingProfileId || user?.id || null;
  const activeProfile = viewingProfileId ? (profilesById[viewingProfileId] || null) : profile;
  const isOwnProfile = Boolean(user && activeProfileId === user.id && !viewingProfileId);
  const canViewActiveProfile = isOwnProfile || canViewUserContent(activeProfileId);

  const activeProfilePosts = useMemo(
    () => (activeProfileId && canViewActiveProfile ? posts.filter((p) => p.user_id === activeProfileId) : []),
    [posts, activeProfileId, canViewActiveProfile]
  );

  async function handleAuth(e) {
    e.preventDefault();
    setAuthError('');
    try {
      if (isSignUp) {
        const chosenUsername = username.trim();
        if (!chosenUsername) { setAuthError('ESCRIBE UN USERNAME'); return; }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username: chosenUsername } },
        });
        if (error) { setAuthError(error.message); return; }
        if (data?.user) {
          setUser(data.user);
          await syncUserProfile(data.user, chosenUsername);
          await fetchAllProfiles();
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) { setAuthError(error.message); return; }
        if (data?.user) {
          await syncUserProfile(data.user);
          await fetchAllProfiles();
        }
      }
    } catch (err) {
      setAuthError('PROFILE: ' + (err?.message || 'ERROR AL GUARDAR PERFIL'));
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setProfile(null); setViewingProfileId(null); setIsEditingProfile(false); setShowSettingsPanel(false); setShowAlertsDrawer(false); setFollowModal({ open: false, type: 'followers', profileId: null });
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

      const finalBrands = [...selectedBrands];
      if (brandInput.trim() && !finalBrands.some((b) => b.toLowerCase() === brandInput.trim().toLowerCase())) {
        finalBrands.push(brandInput.trim());
      }

      const { data: createdPost, error: insertError } = await supabase
        .from('posts')
        .insert([{
          user_id: user.id,
          media_url: publicUrlData.publicUrl,
          media_type: isVideo ? 'video' : 'image',
          caption,
          archive_tag: finalBrands[0] || null,
          location: postLocation.trim() || null,
          event_tag: eventTag.trim() || null,
        }])
        .select()
        .single();
      if (insertError) throw insertError;

      if (createdPost && finalBrands.length > 0) {
        const pivotRows = finalBrands.map((brand_name) => ({ post_id: createdPost.id, brand_name }));
        await supabase.from('post_brands').insert(pivotRows).catch(() => {});
        setPostBrandsMap((prev) => ({ ...prev, [createdPost.id]: finalBrands }));
      }

      setFile(null); setPreviewUrl(''); setCaption(''); setSelectedBrands([]); setBrandInput(''); setPostLocation(''); setEventTag('');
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
      setAllRespects((prev) => [...prev, { user_id: user.id, post_id: postId, created_at: new Date().toISOString() }]);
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

  const displayName = profile?.username || (user ? user.user_metadata?.username || 'USER' : 'GUEST');
  const activeDisplayName = activeProfile?.username || (isOwnProfile ? displayName : 'USER');
  const activeAttendedList = Array.isArray(activeProfile?.attended_events) ? activeProfile.attended_events : [];
  const activeFavBrandsList = Array.isArray(activeProfile?.favorite_brands) ? activeProfile.favorite_brands : [];
  const selectedDmRecipient = profilesById[selectedDmUserId];

  function renderPostCard(post, { compact = false } = {}) {
    const isRespected = respectedIds.includes(post.id);
    const isSaved = savedPostIds.includes(post.id);
    const authorProfile = profilesById[post.user_id] || post.profiles;
    const authorName = authorProfile?.username || 'anon';
    const postComments = comments.filter((c) => c.post_id === post.id);
    const isCommentsOpen = Boolean(openCommentsByPost[post.id]);
    const canDeletePost = Boolean(user && (post.user_id === user.id || isModerator));
    const postBrands = getPostBrands(post);

    return (
      <article key={post.id} className="border border-white/20 bg-[#0a0a0a]">
        <div className="px-3 py-2 flex items-center gap-2 border-b border-white/15">
          <button type="button" onClick={() => openUserProfile(post.user_id)} className="flex items-center gap-2 hover:underline min-w-0">
            {authorProfile?.avatar_url ? (
              <img src={authorProfile.avatar_url} alt="" className="w-5 h-5 object-cover border border-white/30 shrink-0" />
            ) : (
              <div className="w-5 h-5 bg-white/10 border border-white/20 flex items-center justify-center text-[9px] font-bold shrink-0">{authorName[0].toUpperCase()}</div>
            )}
            <span className="text-[11px] font-bold tracking-widest uppercase truncate">@{authorName}</span>
          </button>
          {authorProfile?.is_private && <Lock className="w-3 h-3 text-white/60 shrink-0" />}
          {post.created_at && <span className="text-[9px] tracking-widest uppercase text-white/45 shrink-0">{formatPostDate(post.created_at)}</span>}
          {user && post.user_id !== user.id && (
            <button type="button" onClick={() => toggleFollow(post.user_id)} className={`ml-auto px-2 py-0.5 text-[9px] uppercase tracking-widest border transition shrink-0 ${myFollowingIds.includes(post.user_id) ? 'border-[#f4f4f4] bg-[#f4f4f4] text-[#050505] font-bold' : 'border-white/30 text-white/70 hover:border-white hover:text-white'}`}>
              {myFollowingIds.includes(post.user_id) ? 'FOLLOWING' : 'FOLLOW'}
            </button>
          )}
          {canDeletePost && (
            <button type="button" onClick={() => handleDeletePost(post.id)} className={`${user && post.user_id !== user.id ? '' : 'ml-auto'} inline-flex items-center gap-1 px-2 py-0.5 text-[9px] uppercase tracking-widest border border-red-500/40 text-red-400 hover:bg-red-500/20 shrink-0`}>
              <Trash2 className="w-2.5 h-2.5" />DELETE
            </button>
          )}
          {post.is_locked && <Lock className="w-3 h-3 text-white/50 shrink-0" />}
        </div>

        {post.media_type === 'video' ? (
          <FeedVideoPlayer src={post.media_url} className="w-full max-h-[440px] object-cover bg-black" />
        ) : (
          <img src={post.media_url} alt={post.caption || 'post'} className="w-full max-h-[440px] object-cover bg-black" />
        )}

        <div className="p-3 space-y-2.5">
          <div className="flex flex-wrap gap-1.5 items-center">
            {postBrands.map((brand) => (
              <React.Fragment key={brand}>
                <button type="button" onClick={() => openTagFeed(brand)} className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest px-2 py-0.5 border border-white/30 text-white/90 hover:bg-[#f4f4f4] hover:text-[#050505] transition">
                  <Tag className="w-2.5 h-2.5" />{brand}
                </button>
                <a href={getBrandShopUrl(brand)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest px-1.5 py-0.5 border border-white/20 text-white/60 hover:text-white hover:border-white transition">
                  <ShoppingBag className="w-2.5 h-2.5" />SHOP ↗
                </a>
              </React.Fragment>
            ))}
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
                <Heart className={`w-3 h-3 ${isRespected ? 'fill-current' : ''}`} />RESPECT
              </button>
              <button onClick={() => toggleSavePost(post.id)} className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] px-2.5 py-1 border transition ${isSaved ? 'border-[#f4f4f4] bg-[#f4f4f4] text-[#050505] font-bold' : 'border-white/25 text-white/70 hover:border-white hover:text-white'}`}>
                <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-current' : ''}`} />{isSaved ? 'SAVED' : 'SAVE'}
              </button>
              {!compact && (
                <button
                  type="button"
                  onClick={() => toggleCommentsDrawer(post.id)}
                  className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.15em] px-2.5 py-1 border transition ${isCommentsOpen ? 'border-[#f4f4f4] bg-white/15 text-white font-bold' : 'border-white/25 text-white/70 hover:border-white hover:text-white'}`}
                >
                  <MessageSquare className="w-3 h-3" />
                  <span>{postComments.length}</span>
                </button>
              )}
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

          {!compact && isCommentsOpen && (
            <div className="pt-2.5 mt-1 border-t border-white/15 space-y-2 cp-tab-enter">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-white/45">
                <span>{t.comments} [{postComments.length}]</span>
                <button type="button" onClick={() => toggleCommentsDrawer(post.id)} className="hover:text-white">{t.close}</button>
              </div>
              {postComments.length > 0 && (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {postComments.map((c) => {
                    const cAuthor = profilesById[c.user_id]?.username || 'anon';
                    const cRespectedByMe = Boolean(user && commentRespects.some((r) => r.comment_id === c.id && r.user_id === user.id));
                    const canDeleteComment = Boolean(user && (c.user_id === user.id || isModerator));
                    return (
                      <div key={c.id} className="bg-[#050505] border border-white/10 px-2.5 py-1.5 flex items-start justify-between gap-2">
                        <div className="text-[11px] leading-snug min-w-0">
                          <button type="button" onClick={() => openUserProfile(c.user_id)} className="font-bold uppercase tracking-wider hover:underline mr-1.5">@{cAuthor}</button>
                          <span className="text-white/85 break-words">{c.content}</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button type="button" onClick={() => toggleCommentRespect(c.id)} className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] border transition ${cRespectedByMe ? 'border-[#f4f4f4] bg-[#f4f4f4] text-[#050505] font-bold' : 'border-white/20 text-white/60 hover:text-white'}`}>
                            <Heart className={`w-2.5 h-2.5 ${cRespectedByMe ? 'fill-current' : ''}`} />
                          </button>
                          {canDeleteComment && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(c)}
                              aria-label="Eliminar comentario"
                              className="inline-flex items-center px-1.5 py-0.5 text-[9px] border border-red-500/35 text-red-400 hover:bg-red-500/20 transition"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <form onSubmit={(e) => handleAddComment(e, post.id)} className="flex gap-1.5">
                <input
                  type="text"
                  placeholder={user ? t.writeComment : t.loginComment}
                  disabled={!user}
                  value={commentDraftByPost[post.id] || ''}
                  onChange={(e) => setCommentDraftByPost((prev) => ({ ...prev, [post.id]: e.target.value }))}
                  className="flex-1 bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] focus:outline-none focus:border-white"
                />
                <button type="submit" disabled={!user} className="px-3 py-1.5 bg-[#f4f4f4] text-[#050505] text-[10px] font-bold uppercase tracking-widest disabled:opacity-30 cp-btn-cut">POST</button>
              </form>
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#f4f4f4] flex flex-col font-mono selection:bg-[#f4f4f4] selection:text-[#050505]">
      <style>{CYBERPUNK_STYLES}</style>
      <audio ref={audioRef} preload="none" />

      <header className="sticky top-0 z-30 bg-[#050505] border-b border-white/25">
        <div className="px-4 py-2.5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <button onClick={() => { setSelectedTag(''); setSelectedUsername(''); setSelectedFollowingUserId(''); setTagSearch(''); setLocationFilter(''); setViewingProfileId(null); setShowAlertsDrawer(false); setActiveTab('feed'); }} className="text-base font-black tracking-[0.25em] uppercase cp-brand-glitch">
              NO//SOCIAL
            </button>
            <span className="text-[9px] px-1.5 py-0.5 border border-white/30 text-white/70 tracking-widest uppercase">INDEX.01</span>
            {isModerator && <span className="text-[9px] px-1.5 py-0.5 border border-red-500/50 bg-red-500/15 text-red-300 tracking-widest uppercase">MOD</span>}
          </div>
          <div className="flex items-center gap-2.5 text-[10px] tracking-widest text-white/60 uppercase">
            <button
              type="button"
              onClick={() => {
                const next = !showAlertsDrawer;
                setShowAlertsDrawer(next);
                if (next && user) markAlertsRead();
              }}
              aria-label="Notificaciones"
              className={`relative inline-flex items-center gap-1 px-2 py-0.5 border transition ${showAlertsDrawer ? 'bg-[#f4f4f4] text-[#050505] border-[#f4f4f4] font-bold' : 'border-white/25 text-white/80 hover:border-white'}`}
            >
              <Bell className="w-3 h-3" />
              {unreadAlertsCount > 0 && (
                <span className="px-1 bg-red-500 text-white text-[8px] font-bold leading-tight">
                  {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
                </span>
              )}
            </button>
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

        {showAlertsDrawer && (
          <div className="border-t border-white/20 bg-[#070707] px-4 py-3 max-h-72 overflow-y-auto cp-tab-enter">
            <div className="max-w-md mx-auto space-y-2">
              <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-white/60 border-b border-white/10 pb-1.5">
                <span className="font-bold text-white">{t.alerts} [{notifications.length}]</span>
                <div className="flex items-center gap-3">
                  {user && notifications.length > 0 && (
                    <button type="button" onClick={markAlertsRead} className="hover:text-white underline">{t.markAllRead}</button>
                  )}
                  <button type="button" onClick={() => setShowAlertsDrawer(false)} className="hover:text-white">{t.close}</button>
                </div>
              </div>
              {!user ? (
                <p className="text-[10px] uppercase tracking-widest text-white/45 py-4 text-center">{t.loginRequired}</p>
              ) : notifications.length === 0 ? (
                <p className="text-[10px] uppercase tracking-widest text-white/45 py-4 text-center">{t.noAlerts}</p>
              ) : (
                <div className="divide-y divide-white/10">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setShowAlertsDrawer(false);
                        if (n.type === 'dm') {
                          setSelectedDmUserId(n.actorId);
                          setActiveTab('dms');
                        } else if (n.type === 'follow') {
                          openUserProfile(n.actorId);
                        } else if (n.postId && postsById[n.postId]) {
                          setSelectedPostModal(postsById[n.postId]);
                        }
                      }}
                      className="w-full py-2 text-left flex items-start justify-between gap-2 hover:bg-white/5 px-1.5 transition"
                    >
                      <div className="text-[10px] leading-snug min-w-0">
                        <span className="font-bold uppercase text-white mr-1.5">@{n.actorName}</span>
                        <span className="text-white/75 break-words">{n.text}</span>
                      </div>
                      {n.createdAt && (
                        <span className="text-[8px] text-white/40 uppercase shrink-0">{formatPostDate(n.createdAt)}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main key={activeTab} className="flex-1 w-full max-w-md mx-auto px-4 py-5 pb-24 cp-tab-enter">
        {dbError && (
          <div className="mb-4 border border-red-500/40 bg-red-950/30 p-3 text-[10px] uppercase tracking-wider text-red-300">
            SUPABASE: {dbError}
          </div>
        )}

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
                    {selectedFollowingUserId && <button type="button" onClick={() => setSelectedFollowingUserId('')} className="underline text-white">ALL</button>}
                  </div>
                  {followingProfiles.length === 0 ? (
                    <div className="text-[10px] text-white/40 uppercase py-1">{t.noFollowing}</div>
                  ) : (
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                      {followingProfiles.map((fp) => (
                        <button key={fp.id} type="button" onClick={() => setSelectedFollowingUserId(selectedFollowingUserId === fp.id ? '' : fp.id)} className={`shrink-0 inline-flex items-center gap-1.5 px-2 py-1 text-[10px] uppercase tracking-wider border transition ${selectedFollowingUserId === fp.id ? 'bg-[#f4f4f4] text-[#050505] border-[#f4f4f4] font-bold' : 'border-white/25 text-white/80 hover:border-white'}`}>
                          <span>@{fp.username}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" placeholder="SEARCH @USER, ARCHIVE TAG..." value={selectedTag || selectedUsername ? (selectedTag || `@${selectedUsername}`) : tagSearch} onChange={(e) => { setSelectedTag(''); setSelectedUsername(''); setTagSearch(e.target.value); }} className="w-full bg-[#0a0a0a] border border-white/25 rounded-none pl-9 pr-8 py-2 text-[11px] tracking-wider uppercase focus:outline-none focus:border-white" />
                {(selectedTag || selectedUsername || tagSearch) && (
                  <button onClick={() => { setSelectedTag(''); setSelectedUsername(''); setTagSearch(''); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"><X className="w-3.5 h-3.5" /></button>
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
                          {u.is_private && <Lock className="w-3 h-3 opacity-70" />}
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
                  <button onClick={() => setActiveTab('upload')} className="mt-2 px-4 py-2 bg-[#f4f4f4] text-[#050505] text-[10px] font-bold uppercase tracking-[0.2em] cp-btn-cut">{t.uploadFirst}</button>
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
              <h2 className="text-xs uppercase tracking-[0.2em] font-bold">CLUBS & PARTIES // GLOBAL</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => mapInstanceRef.current && fetchGlobalClubsInBounds(mapInstanceRef.current.getBounds(), { force: true })}
                  className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest px-2 py-1 border border-white/25 text-white/75 hover:border-white"
                >
                  <RefreshCw className={`w-2.5 h-2.5 ${loadingClubs ? 'animate-spin' : ''}`} />SCAN
                </button>
                <button
                  type="button"
                  onClick={() => setShowClubsLayer((v) => !v)}
                  className={`text-[9px] uppercase tracking-widest px-2 py-1 border transition ${showClubsLayer ? 'border-[#00f0ff]/70 text-[#00f0ff]' : 'border-white/25 text-white/50'}`}
                >
                  {showClubsLayer ? 'CLUBS ON' : 'CLUBS OFF'}
                </button>
                <button onClick={() => setShowAddEvent(!showAddEvent)} className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest px-2.5 py-1 border border-white/30 hover:bg-[#f4f4f4] hover:text-[#050505] transition">
                  <Plus className="w-3 h-3" />{showAddEvent ? t.close : 'ADD'}
                </button>
              </div>
            </div>

            {showAddEvent && (
              <form onSubmit={handleAddEvent} className="border border-white/25 bg-[#0a0a0a] p-3 space-y-2">
                <input type="text" required placeholder="EVENT / CLUB NAME" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                <input type="text" required placeholder="VENUE" value={newEvent.venue} onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                <input type="text" required placeholder="CALLE Y NÚMERO (EJ: C/ ATOCHA 125)" value={newEvent.street} onChange={(e) => setNewEvent({ ...newEvent, street: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="CITY" value={newEvent.city} onChange={(e) => setNewEvent({ ...newEvent, city: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                  <input type="text" required placeholder="COUNTRY" value={newEvent.country} onChange={(e) => setNewEvent({ ...newEvent, country: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="SCHEDULE" value={newEvent.schedule} onChange={(e) => setNewEvent({ ...newEvent, schedule: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                  <input type="text" placeholder="GENRE" value={newEvent.genre} onChange={(e) => setNewEvent({ ...newEvent, genre: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px] uppercase" />
                </div>
                <input type="url" placeholder="TICKET URL" value={newEvent.ticket_url} onChange={(e) => setNewEvent({ ...newEvent, ticket_url: e.target.value })} className="w-full bg-[#050505] border border-white/20 px-2.5 py-1.5 text-[11px]" />
                <button type="submit" disabled={geocodingEvent} className="w-full py-2 bg-[#f4f4f4] text-[#050505] font-bold text-[10px] uppercase tracking-[0.2em] disabled:opacity-40 cp-btn-cut">
                  {geocodingEvent ? 'LOCATING ADDRESS...' : 'SAVE EVENT'}
                </button>
              </form>
            )}

            <form onSubmit={jumpToSearchedCity} className="relative flex gap-1.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" placeholder="SEARCH CITY, CLUB, EVENT..." value={eventSearch} onChange={(e) => setEventSearch(e.target.value)} className="w-full bg-[#0a0a0a] border border-white/25 pl-9 pr-8 py-2 text-[11px] uppercase tracking-wider focus:outline-none focus:border-white" />
                {eventSearch && <button type="button" onClick={() => setEventSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"><X className="w-3.5 h-3.5" /></button>}
              </div>
              <button type="submit" className="px-3 py-2 border border-white/30 text-[10px] font-bold uppercase tracking-widest hover:bg-[#f4f4f4] hover:text-[#050505]">GO</button>
            </form>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {GLOBAL_CITY_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => jumpToMapPreset(preset)}
                  className="shrink-0 px-2.5 py-1 text-[9px] uppercase tracking-widest border border-[#00f0ff]/40 text-[#00f0ff]/90 hover:bg-[#00f0ff] hover:text-[#050505] transition"
                >
                  {preset.label}
                </button>
              ))}
              {cities.map((city) => (
                <button key={city} onClick={() => setSelectedCity(city)} className={`shrink-0 px-2.5 py-1 text-[10px] uppercase tracking-widest border transition ${selectedCity === city ? 'bg-[#f4f4f4] text-[#050505] border-[#f4f4f4] font-bold' : 'border-white/20 text-white/60 hover:border-white hover:text-white'}`}>{city}</button>
              ))}
            </div>

            <div className="flex items-center justify-between text-[9px] uppercase tracking-widest text-white/55">
              <span>EVENTS: {filteredEvents.length} // CLUBS: {filteredOsmClubs.length}</span>
              <span>{clubsStatus}</span>
            </div>

            <div ref={mapContainerRef} style={{ filter: 'grayscale(100%) invert(100%) contrast(120%)' }} className="w-full h-72 border border-white/25 bg-[#0a0a0a] z-0" />

            <div className="space-y-2">
              {filteredEvents.map((ev) => {
                const hasAttended = activeAttendedList.includes(ev.title);
                return (
                  <div key={ev.id} className="border border-white/20 bg-[#0a0a0a] p-3 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-[9px] uppercase tracking-widest text-white/45">EVENT</div>
                      <div className="text-xs font-bold uppercase tracking-wider">{ev.title}</div>
                      <div className="text-[10px] text-white/60 uppercase">{ev.venue} // {ev.city}</div>
                      {ev.address_line && <div className="text-[10px] text-white/75 uppercase">{ev.address_line}</div>}
                      <div className="inline-flex items-center gap-1 text-[10px] text-white/80 uppercase"><Calendar className="w-2.5 h-2.5" />{ev.schedule}</div>
                    </div>
                    <div className="flex flex-col gap-1.5 items-end shrink-0">
                      {ev.ticket_url && <a href={ev.ticket_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#f4f4f4] text-[#050505] text-[9px] font-bold uppercase tracking-widest cp-btn-cut">TIX<ExternalLink className="w-2.5 h-2.5" /></a>}
                      <button type="button" onClick={() => toggleAttendedEvent(ev.title)} className={`inline-flex items-center gap-1 px-2 py-1 text-[9px] uppercase tracking-widest border transition ${hasAttended ? 'border-[#f4f4f4] bg-white/15 text-white font-bold' : 'border-white/25 text-white/50 hover:text-white'}`}>
                        <Check className="w-2.5 h-2.5" />{hasAttended ? 'ATTENDED' : 'MARK'}
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredOsmClubs.slice(0, 40).map((club) => (
                <div key={club.id} className="border border-[#00f0ff]/25 bg-[#0a0a0a] p-3 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[9px] uppercase tracking-widest text-[#00f0ff]/75">CLUB // {club.source === 'fallback' ? 'INDEX' : 'GLOBAL OSM'}</div>
                    <div className="text-xs font-bold uppercase tracking-wider">{club.title}</div>
                    <div className="text-[10px] text-white/60 uppercase">{club.venue} // {club.city}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => mapInstanceRef.current?.setView([club.lat, club.lng], 16)}
                    className="shrink-0 px-2 py-1 text-[9px] uppercase tracking-widest border border-[#00f0ff]/40 text-[#00f0ff] hover:bg-[#00f0ff] hover:text-[#050505]"
                  >
                    LOCATE
                  </button>
                </div>
              ))}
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
                {file.type.startsWith('video') ? <FeedVideoPlayer src={previewUrl} className="w-full max-h-64 object-cover" /> : <img src={previewUrl} alt="preview" className="w-full max-h-64 object-cover" />}
              </div>
            )}
            <input type="text" placeholder="CAPTION..." value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full bg-[#0a0a0a] border border-white/25 px-3 py-2 text-xs focus:outline-none focus:border-white" />

            <div className="space-y-2 relative">
              {selectedBrands.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedBrands.map((brand) => (
                    <span key={brand} className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] uppercase tracking-wider border border-white/50 bg-white/10">
                      <Tag className="w-2.5 h-2.5" />{brand}
                      <button type="button" onClick={() => removeBrandChip(brand)} className="hover:text-red-300">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="ARCHIVE TAGS // BRANDS (MULTI)"
                  value={brandInput}
                  onFocus={() => setShowTagSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowTagSuggestions(false), 150)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addBrandChip(brandInput);
                    }
                  }}
                  onChange={(e) => { setBrandInput(e.target.value); setShowTagSuggestions(true); }}
                  className="flex-1 bg-[#0a0a0a] border border-white/25 px-3 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-white"
                />
                <button
                  type="button"
                  onClick={() => addBrandChip(brandInput)}
                  className="px-3 py-2 border border-white/35 text-[10px] font-bold uppercase tracking-widest hover:bg-[#f4f4f4] hover:text-[#050505]"
                >
                  + ADD
                </button>
              </div>
              {showTagSuggestions && (uploadTagSuggestions.length > 0 || brandInput.trim()) && (
                <div className="absolute z-20 left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-[#0a0a0a] border border-white/30">
                  {brandInput.trim() && !allAvailableTags.some((b) => b.toLowerCase() === brandInput.trim().toLowerCase()) && (
                    <button
                      type="button"
                      onMouseDown={() => addBrandChip(brandInput)}
                      className="w-full text-left px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white bg-white/10 hover:bg-[#f4f4f4] hover:text-[#050505] flex items-center gap-2 border-b border-white/15"
                    >
                      <Plus className="w-3 h-3" />CREATE & TAG "{brandInput.trim()}"
                    </button>
                  )}
                  {uploadTagSuggestions.map((tag) => (
                    <button key={tag} type="button" onMouseDown={() => addBrandChip(tag)} className="w-full text-left px-3 py-2 text-[11px] uppercase tracking-wider text-white/80 hover:bg-[#f4f4f4] hover:text-[#050505] flex items-center gap-2 border-b border-white/10 last:border-0">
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
            <button type="submit" disabled={uploading || !file || !user} className="w-full py-2.5 bg-[#f4f4f4] text-[#050505] font-bold text-[11px] uppercase tracking-[0.25em] disabled:opacity-30 cp-btn-cut">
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
                    if (!sharedPost || !canViewUserContent(sharedPost.user_id, sharedPost.profiles)) {
                      return <div key={msg.id} className={`text-[10px] uppercase tracking-widest p-2 max-w-[85%] border ${isMine ? 'ml-auto bg-[#f4f4f4]/15 border-white/30 text-white/70' : 'bg-[#050505] border-white/20 text-white/50'}`}>[PRIVATE OR DELETED ENTRY]</div>;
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
                                <VideoPosterThumbnail src={sharedPost.media_url} alt={sharedPost.caption || ''} />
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
              <button type="submit" disabled={!user || !selectedDmUserId} className="px-3 py-2 bg-[#f4f4f4] text-[#050505] disabled:opacity-30 cp-btn-cut"><Send className="w-4 h-4" /></button>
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
                        <img src={activeProfile.avatar_url} alt="avatar" className="w-16 h-16 object-cover border border-white/40" />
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
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h2 className="text-sm font-black uppercase tracking-widest truncate">@{activeDisplayName}</h2>
                          {activeProfile?.is_private && <Lock className="w-3.5 h-3.5 text-white/60 shrink-0" />}
                        </div>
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
                          <span>MEMBER #{String(activeProfile.member_number).padStart(3, '0')}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-[10px] uppercase tracking-widest text-white/75">
                        <button type="button" onClick={() => setFollowModal({ open: true, type: 'followers', profileId: activeProfileId })} className="hover:underline">
                          <strong>{getFollowerCount(activeProfileId)}</strong> FOLLOWERS
                        </button>
                        <button type="button" onClick={() => setFollowModal({ open: true, type: 'following', profileId: activeProfileId })} className="hover:underline">
                          <strong>{getFollowingCount(activeProfileId)}</strong> FOLLOWING
                        </button>
                      </div>
                    </div>
                  </div>

                  {showSettingsPanel && isOwnProfile && (
                    <div className="space-y-3 pt-3 border-t border-white/15">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-widest text-white/70">{t.language}</span>
                        <div className="flex gap-1">
                          {['es', 'en', 'fr'].map((code) => (
                            <button key={code} type="button" onClick={() => setLang(code)} className={`px-2.5 py-1 text-[10px] uppercase font-bold border ${lang === code ? 'bg-[#f4f4f4] text-[#050505] border-[#f4f4f4]' : 'border-white/25 text-white/70'}`}>{code}</button>
                          ))}
                        </div>
                      </div>
                      <label className="flex items-center justify-between text-[10px] uppercase tracking-widest text-white/80 cursor-pointer">
                        <span className="inline-flex items-center gap-1.5"><Lock className="w-3 h-3" />{t.privateAccountToggle}</span>
                        <input type="checkbox" checked={isPrivateAccount} disabled={savingPrivacy} onChange={handleTogglePrivateAccount} className="accent-white" />
                      </label>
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
                                  <img src={track.artworkUrl60} alt="" className="w-8 h-8 object-cover shrink-0" />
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
                      <button type="submit" disabled={savingProfile} className="w-full py-2 bg-[#f4f4f4] text-[#050505] font-bold text-[10px] uppercase tracking-[0.2em] disabled:opacity-40 cp-btn-cut">{savingProfile ? t.saving : t.saveProfile}</button>
                    </form>
                  )}

                  {isOwnProfile && (
                    <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2 border border-white/25 text-[10px] uppercase tracking-[0.2em] hover:bg-white/10">
                      <LogOut className="w-3.5 h-3.5" />{t.logout}
                    </button>
                  )}
                </div>

                {!canViewActiveProfile ? (
                  <div className="border border-white/20 bg-[#0a0a0a] p-8 text-center space-y-2">
                    <Lock className="w-5 h-5 mx-auto text-white/60" />
                    <div className="text-xs font-bold uppercase tracking-[0.2em]">{t.privateAccountTitle}</div>
                    <p className="text-[10px] uppercase tracking-widest text-white/50">{t.privateAccountDesc}</p>
                  </div>
                ) : (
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
                                  <VideoPosterThumbnail src={p.media_url} alt={p.caption || ''} />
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
                )}
              </>
            ) : (
              <form onSubmit={handleAuth} className="border border-white/25 p-5 space-y-3 bg-[#0a0a0a]">
                <h2 className="text-xs uppercase tracking-[0.25em] font-bold">{isSignUp ? 'CREATE ACCOUNT' : 'ACCESS NO//SOCIAL'}</h2>
                {authError && <p className="text-[11px] text-red-400 border border-red-500/40 p-2">{authError}</p>}
                {isSignUp && <input type="text" placeholder="USERNAME" value={username} onChange={(e) => setUsername(e.target.value)} required className="w-full bg-[#050505] border border-white/25 px-3 py-2 text-xs uppercase focus:outline-none focus:border-white" />}
                <input type="email" placeholder="EMAIL" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-[#050505] border border-white/25 px-3 py-2 text-xs focus:outline-none focus:border-white" />
                <input type="password" placeholder="PASSWORD" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full bg-[#050505] border border-white/25 px-3 py-2 text-xs focus:outline-none focus:border-white" />
                <button type="submit" className="w-full py-2.5 bg-[#f4f4f4] text-[#050505] font-bold text-[11px] uppercase tracking-[0.25em] cp-btn-cut">{isSignUp ? 'REGISTER' : 'ENTER'}</button>
                <button type="button" onClick={() => { setIsSignUp(!isSignUp); setAuthError(''); }} className="w-full text-center text-[10px] uppercase tracking-widest text-white/50 hover:text-white pt-1">{isSignUp ? 'HAVE ACCOUNT? LOGIN' : 'NO ACCOUNT? REGISTER'}</button>
              </form>
            )}
          </div>
        )}
      </main>

      {followModal.open && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="w-full max-w-sm border border-white/30 bg-[#0a0a0a] p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-white/15 pb-2">
              <span className="text-xs font-bold uppercase tracking-widest">
                {followModal.type === 'followers' ? 'FOLLOWERS' : 'FOLLOWING'} [{followModalUsers.length}]
              </span>
              <button type="button" onClick={() => setFollowModal({ open: false, type: 'followers', profileId: null })} className="text-white/60 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            {followModalUsers.length === 0 ? (
              <p className="text-[11px] uppercase tracking-widest text-white/40 py-4 text-center">EMPTY LIST</p>
            ) : (
              <div className="max-h-64 overflow-y-auto divide-y divide-white/10">
                {followModalUsers.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => openUserProfile(u.id)}
                    className="w-full py-2.5 px-2 flex items-center gap-2.5 text-left text-xs uppercase tracking-wider hover:bg-[#f4f4f4] hover:text-[#050505] transition"
                  >
                    {u.avatar_url ? (
                      <img src={u.avatar_url} alt="" className="w-6 h-6 object-cover border border-white/30 shrink-0" />
                    ) : (
                      <div className="w-6 h-6 bg-white/10 border border-white/20 flex items-center justify-center text-[10px] font-bold shrink-0">
                        {(u.username || 'U')[0].toUpperCase()}
                      </div>
                    )}
                    <span className="font-bold truncate">@{u.username || 'anon'}</span>
                    {u.is_private && <Lock className="w-3 h-3 ml-auto opacity-70 shrink-0" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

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
          <div className="w-full max-w-md space-y-2 my-auto cp-tab-enter">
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
          <button onClick={() => { setViewingProfileId(null); setShowAlertsDrawer(false); setActiveTab('feed'); }} className={`flex flex-col items-center gap-1 text-[9px] tracking-widest uppercase ${activeTab === 'feed' ? 'text-[#f4f4f4] font-bold' : 'text-white/40'}`}><Flame className="w-4 h-4" />{t.tabFeed}</button>
          <button onClick={() => { setViewingProfileId(null); setShowAlertsDrawer(false); setActiveTab('map'); }} className={`flex flex-col items-center gap-1 text-[9px] tracking-widest uppercase ${activeTab === 'map' ? 'text-[#f4f4f4] font-bold' : 'text-white/40'}`}><MapPin className="w-4 h-4" />{t.tabMap}</button>
          <button onClick={() => { setViewingProfileId(null); setShowAlertsDrawer(false); setActiveTab('upload'); }} className={`flex flex-col items-center gap-1 text-[9px] tracking-widest uppercase ${activeTab === 'upload' ? 'text-[#f4f4f4] font-bold' : 'text-white/40'}`}><PlusSquare className="w-4 h-4" />{t.tabUpload}</button>
          <button onClick={() => { setViewingProfileId(null); setShowAlertsDrawer(false); setActiveTab('dms'); }} className={`flex flex-col items-center gap-1 text-[9px] tracking-widest uppercase ${activeTab === 'dms' ? 'text-[#f4f4f4] font-bold' : 'text-white/40'}`}><MessageSquare className="w-4 h-4" />{t.tabDms}</button>
          <button onClick={() => { setViewingProfileId(null); setShowAlertsDrawer(false); setActiveTab('profile'); }} className={`flex flex-col items-center gap-1 text-[9px] tracking-widest uppercase ${activeTab === 'profile' ? 'text-[#f4f4f4] font-bold' : 'text-white/40'}`}><User className="w-4 h-4" />{t.tabProfile}</button>
        </div>
      </nav>
    </div>
  );
}
