import React, { useState, useEffect } from 'react';
import {
  Flame,
  PlusSquare,
  MessageSquare,
  User,
  Heart,
  Disc3,
  Upload,
  Send,
  Tag,
  Lock,
  Sparkles,
  LogOut,
  Check,
} from 'lucide-react';
import { supabase } from './supabaseClient';

export default function App() {
  const [activeTab, setActiveTab] = useState('feed');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [totalMembers, setTotalMembers] = useState(0);

  // Estado para Login / Registro
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState('');

  // Estado para nuevo Post
  const [file, setFile] = useState(null);
  const [caption, setCaption] = useState('');
  const [archiveTag, setArchiveTag] = useState('');
  const [uploading, setUploading] = useState(false);

  // Estado para DMs
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  // Likes locales / privados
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
      if (currentUser) {
        fetchProfile(currentUser.id);
      } else {
        setProfile(null);
      }
    });

    fetchPosts();
    fetchMessages();

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  async function fetchProfile(userId) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (!error && data) {
        setProfile(data);
      }

      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      if (count !== null) setTotalMembers(count);
    } catch (err) {
      console.error('Error cargando perfil:', err);
    }
  }

  async function fetchPosts() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles(username, now_playing)')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setPosts(data);
      }
    } catch (err) {
      console.error('Error cargando posts:', err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchMessages() {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true });
      if (!error && data) {
        setMessages(data);
      }
    } catch (err) {
      console.error('Error cargando DMs:', err);
    }
  }

  async function handleAuth(e) {
    e.preventDefault();
    setAuthError('');

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setAuthError(error.message);
        return;
      }
      if (data?.user) {
        const chosenUsername = username.trim() || email.split('@')[0];
        await supabase.from('profiles').insert([
          {
            id: data.user.id,
            username: chosenUsername,
            bio: 'archive / sound',
            now_playing: 'Offline',
          },
        ]);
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
    if (!user) {
      setActiveTab('profile');
      return;
    }
    if (!file) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('media')
        .getPublicUrl(fileName);

      const mediaType = file.type.startsWith('video') ? 'video' : 'image';

      const { error: insertError } = await supabase.from('posts').insert([
        {
          user_id: user.id,
          media_url: publicUrlData.publicUrl,
          media_type: mediaType,
          caption,
          archive_tag: archiveTag || null,
        },
      ]);

      if (insertError) throw insertError;

      setFile(null);
      setCaption('');
      setArchiveTag('');
      await fetchPosts();
      setActiveTab('feed');
    } catch (err) {
      alert('Error al publicar: ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  async function toggleRespect(postId) {
    if (!user) {
      setActiveTab('profile');
      return;
    }
    const already = respectedIds.includes(postId);
    if (already) {
      setRespectedIds(respectedIds.filter((id) => id !== postId));
      await supabase
        .from('respects')
        .delete()
        .match({ user_id: user.id, post_id: postId });
    } else {
      setRespectedIds([...respectedIds, postId]);
      await supabase
        .from('respects')
        .insert([{ user_id: user.id, post_id: postId }]);
    }
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!user || !newMessage.trim()) return;

    const { error } = await supabase.from('messages').insert([
      {
        sender_id: user.id,
        receiver_id: user.id,
        content: newMessage.trim(),
      },
    ]);

    if (!error) {
      setNewMessage('');
      fetchMessages();
    }
  }

  const displayName = profile?.username || (user ? user.email.split('@')[0] : 'guest');

  return (
    <div className="min-h-screen bg-[#0e0d0c] text-[#ede6db] flex flex-col font-mono">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-[#0e0d0c]/90 backdrop-blur border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg font-black tracking-widest uppercase">
            NO//SOCIAL
          </span>
          <span className="text-[10px] px-1.5 py-0.5 border border-white/20 text-white/60 uppercase">
            beta
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/50">
          <Disc3 className="w-4 h-4 animate-spin" style={{ animationDuration: '6s' }} />
          <span>@{displayName}</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 py-5 pb-24">
        {/* FEED */}
        {activeTab === 'feed' && (
          <div className="space-y-6">
            {loading ? (
              <p className="text-center text-white/40 text-sm py-12">
                Cargando archivo...
              </p>
            ) : posts.length === 0 ? (
              <div className="border border-white/10 rounded-lg p-6 text-center space-y-3 bg-white/[0.02]">
                <Sparkles className="w-6 h-6 mx-auto text-white/40" />
                <p className="text-sm text-white/70">
                  El feed está vacío todavía.
                </p>
                <p className="text-xs text-white/40">
                  Inicia sesión en Perfil y sube la primera pieza o foto desde el botón +.
                </p>
                <button
                  onClick={() => setActiveTab('upload')}
                  className="mt-2 px-4 py-2 bg-[#ede6db] text-[#0e0d0c] text-xs font-bold uppercase tracking-wider rounded"
                >
                  Subir primer post
                </button>
              </div>
            ) : (
              posts.map((post) => {
                const isRespected = respectedIds.includes(post.id);
                return (
                  <article
                    key={post.id}
                    className="border border-white/10 bg-white/[0.02] rounded-lg overflow-hidden"
                  >
                    <div className="px-3 py-2 flex items-center justify-between border-b border-white/5">
                      <span className="text-xs font-bold text-white/90">
                        @{post.profiles?.username || 'anon'}
                      </span>
                      {post.is_locked && (
                        <Lock className="w-3.5 h-3.5 text-white/40" />
                      )}
                    </div>

                    {post.media_type === 'video' ? (
                      <video
                        src={post.media_url}
                        controls
                        className="w-full max-h-[420px] object-cover bg-black"
                      />
                    ) : (
                      <img
                        src={post.media_url}
                        alt={post.caption || 'post'}
                        className="w-full max-h-[420px] object-cover bg-black"
                      />
                    )}

                    <div className="p-3 space-y-2">
                      {post.archive_tag && (
                        <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider px-2 py-0.5 border border-white/20 text-white/70 rounded-sm">
                          <Tag className="w-3 h-3" />
                          {post.archive_tag}
                        </div>
                      )}
                      {post.caption && (
                        <p className="text-sm text-[#ede6db]/90">{post.caption}</p>
                      )}
                      <div className="pt-1 flex items-center justify-between">
                        <button
                          onClick={() => toggleRespect(post.id)}
                          className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-wider px-2.5 py-1 rounded border transition ${
                            isRespected
                              ? 'border-[#ede6db] bg-[#ede6db] text-[#0e0d0c] font-bold'
                              : 'border-white/15 text-white/60 hover:text-white'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isRespected ? 'fill-current' : ''}`} />
                          {isRespected ? 'Respected' : 'Respect'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* UPLOAD */}
        {activeTab === 'upload' && (
          <form onSubmit={handleCreatePost} className="space-y-4">
            <h2 className="text-sm uppercase tracking-widest text-white/70 font-bold">
              Nuevo Archivo
            </h2>

            {!user && (
              <div className="p-3 border border-amber-500/40 bg-amber-500/10 text-amber-200 text-xs rounded">
                Necesitas iniciar sesión en la pestaña <strong>Perfil</strong> para poder publicar.
              </div>
            )}

            <label className="block border border-dashed border-white/25 rounded-lg p-6 text-center cursor-pointer hover:border-white/50 transition">
              <Upload className="w-6 h-6 mx-auto mb-2 text-white/50" />
              <span className="text-xs text-white/70 block">
                {file ? file.name : 'Selecciona una foto o vídeo'}
              </span>
              <input
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>

            <input
              type="text"
              placeholder="Pie de foto..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/40"
            />

            <input
              type="text"
              placeholder="Archive tag (ej: Margiela • AW09)"
              value={archiveTag}
              onChange={(e) => setArchiveTag(e.target.value)}
              className="w-full bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/40"
            />

            <button
              type="submit"
              disabled={uploading || !file || !user}
              className="w-full py-2.5 bg-[#ede6db] text-[#0e0d0c] font-bold text-xs uppercase tracking-widest rounded disabled:opacity-40"
            >
              {uploading ? 'Subiendo...' : 'Publicar'}
            </button>
          </form>
        )}

        {/* DMS */}
        {activeTab === 'dms' && (
          <div className="space-y-4">
            <h2 className="text-sm uppercase tracking-widest text-white/70 font-bold">
              Mensajes Directos
            </h2>
            <div className="border border-white/10 rounded-lg p-3 h-72 overflow-y-auto space-y-2 bg-white/[0.02]">
              {messages.length === 0 ? (
                <p className="text-xs text-white/40 text-center py-8">
                  Sin mensajes todavía.
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`text-xs p-2 rounded max-w-[80%] ${
                      user && msg.sender_id === user.id
                        ? 'ml-auto bg-[#ede6db] text-[#0e0d0c]'
                        : 'bg-white/10 text-[#ede6db]'
                    }`}
                  >
                    {msg.content}
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                placeholder={user ? 'Escribe un mensaje...' : 'Inicia sesión primero'}
                disabled={!user}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-xs focus:outline-none focus:border-white/40"
              />
              <button
                type="submit"
                disabled={!user}
                className="px-3 py-2 bg-[#ede6db] text-[#0e0d0c] rounded disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* PROFILE / AUTH */}
        {activeTab === 'profile' && (
          <div className="space-y-4">
            {user ? (
              <div className="border border-white/10 rounded-lg p-5 space-y-4 bg-white/[0.02]">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-base font-bold">
                      @{displayName}
                    </h2>
                    <p className="text-xs text-white/50">{user.email}</p>
                    {profile?.member_number && (
                      <div className="inline-flex items-center gap-1.5 mt-2 px-2 py-0.5 text-[10px] uppercase tracking-widest border border-white/25 bg-white/5 text-[#ede6db] rounded-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        <span>
                          MEMBER #{String(profile.member_number).padStart(3, '0')} / {String(totalMembers || profile.member_number).padStart(3, '0')}
                        </span>
                      </div>
                    )}
                  </div>
                  <Check className="w-5 h-5 text-emerald-400" />
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2 border border-white/20 rounded text-xs uppercase tracking-wider hover:bg-white/10"
                >
                  <LogOut className="w-4 h-4" />
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleAuth}
                className="border border-white/10 rounded-lg p-5 space-y-3 bg-white/[0.02]"
              >
                <h2 className="text-sm uppercase tracking-widest font-bold">
                  {isSignUp ? 'Crear cuenta' : 'Entrar a NO//SOCIAL'}
                </h2>
                {authError && (
                  <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 p-2 rounded">
                    {authError}
                  </p>
                )}
                {isSignUp && (
                  <input
                    type="text"
                    placeholder="Nombre de usuario"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="w-full bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/40"
                  />
                )}
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/40"
                />
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-white/[0.04] border border-white/15 rounded px-3 py-2 text-sm focus:outline-none focus:border-white/40"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#ede6db] text-[#0e0d0c] font-bold text-xs uppercase tracking-widest rounded"
                >
                  {isSignUp ? 'Registrarse' : 'Iniciar sesión'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="w-full text-center text-xs text-white/50 hover:text-white pt-1"
                >
                  {isSignUp
                    ? '¿Ya tienes cuenta? Inicia sesión'
                    : '¿No tienes cuenta? Regístrate'}
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 bg-[#0e0d0c]/95 backdrop-blur border-t border-white/10">
        <div className="max-w-md mx-auto flex justify-around py-3">
          <button
            onClick={() => setActiveTab('feed')}
            className={`flex flex-col items-center gap-1 text-[10px] uppercase ${
              activeTab === 'feed' ? 'text-[#ede6db]' : 'text-white/40'
            }`}
          >
            <Flame className="w-5 h-5" />
            Feed
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex flex-col items-center gap-1 text-[10px] uppercase ${
              activeTab === 'upload' ? 'text-[#ede6db]' : 'text-white/40'
            }`}
          >
            <PlusSquare className="w-5 h-5" />
            Subir
          </button>
          <button
            onClick={() => setActiveTab('dms')}
            className={`flex flex-col items-center gap-1 text-[10px] uppercase ${
              activeTab === 'dms' ? 'text-[#ede6db]' : 'text-white/40'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            DMs
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 text-[10px] uppercase ${
              activeTab === 'profile' ? 'text-[#ede6db]' : 'text-white/40'
            }`}
          >
            <User className="w-5 h-5" />
            Perfil
          </button>
        </div>
      </nav>
    </div>
  );
}
