import React, { useState, useEffect, useRef } from 'react';
import { 
    Star, Target, TrendingUp, Trophy, Utensils, 
    Heart, MessageCircle, X, MoreHorizontal, 
    Trash2, Edit2, Save, XCircle, Send, Image as ImageIcon 
} from 'lucide-react';
import Header from '../components/Header';
import '../styles/Comunidad.css';

// ---- Importa tus imágenes locales ----
import chaufaAmazonico from '../assets/chaufa-amazonico.jpg';
import guisoLentejas from '../assets/guiso-lentejas.jpg';
import julianGomez from '../assets/julian-gomez.jpg';
import miguelRamos from '../assets/miguel-ramos.jpg';
import lucianaRetamozo from '../assets/luciana-retamozo.jpg';
import usuarioDefault from '../assets/usuario-default.jpg';

// --- Datos Estáticos ---
const chefRanking = [
    { id: 1, rank: 1, avatar: julianGomez, name: 'Julian Gomez', points: '3200 pts.' },
    { id: 2, rank: 2, avatar: miguelRamos, name: 'Miguel Ramos', points: '2750 pts.' },
    { id: 3, rank: 3, avatar: lucianaRetamozo, name: 'Luciana Retamozo', points: '2475 pts.' },
];

const featuredPosts = [
    { id: 1, img: chaufaAmazonico, title: 'Chaufa Amazónico de Pollo', badge: 'COMIDA', author: '@gabi_34' },
    { id: 2, img: guisoLentejas, title: 'Guiso de Lentejas con Chorizo', badge: 'COMIDA', author: '@raul1076' },
];

const getCurrentUserId = () => {
    const token = localStorage.getItem('authToken');
    if (!token) return null;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.id || payload._id || payload.userId || payload.sub; 
    } catch (e) { return null; }
};

const Comunidad = () => {
    const [activeTab, setActiveTab] = useState('novedades');
    const [feedPosts, setFeedPosts] = useState([]);
    const [myActivityPosts, setMyActivityPosts] = useState([]);
    const [featuredPostsState, setFeaturedPosts] = useState([]); 
    const [trendingTags, setTrendingTags] = useState([]); 
    const [isLoading, setIsLoading] = useState(false);
    const [page, setPage] = useState(1);

    // --- AVATAR DEL USUARIO ACTUAL ---
    const [userAvatar, setUserAvatar] = useState(usuarioDefault);

    // Modales y Creación
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newPostText, setNewPostText] = useState('');
    const [newPostTags, setNewPostTags] = useState(''); 
    const [postSection, setPostSection] = useState('Comida');

    // Estados para Imagen
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    // Modal Visualización
    const [viewingPost, setViewingPost] = useState(null);

    // Menús y Edición
    const [activeMenuId, setActiveMenuId] = useState(null);
    const [editingPostId, setEditingPostId] = useState(null);
    const [editContent, setEditContent] = useState('');
    
    // Comentarios
    const [expandedCommentsId, setExpandedCommentsId] = useState(null); 
    const [commentText, setCommentText] = useState(''); 
    const [activeCommentMenu, setActiveCommentMenu] = useState(null); 
    const [editingCommentId, setEditingCommentId] = useState(null);   
    const [editCommentText, setEditCommentText] = useState('');       

    const currentUserId = getCurrentUserId();

    // --- CARGAR AVATAR DEL USUARIO ---
    useEffect(() => {
        const loadUserAvatar = () => {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                try {
                    const user = JSON.parse(userStr);
                    setUserAvatar(user.profileImage || usuarioDefault);
                } catch (e) {
                    setUserAvatar(usuarioDefault);
                }
            }
        };

        loadUserAvatar();
        window.addEventListener('storage', loadUserAvatar);
        const interval = setInterval(loadUserAvatar, 1000);

        return () => {
            window.removeEventListener('storage', loadUserAvatar);
            clearInterval(interval);
        };
    }, []);

    useEffect(() => {
        if (activeTab === 'novedades') fetchFeed();
        else fetchMyActivity();
        
        fetchTrendingTags(); 
        fetchFeaturedPosts();
    }, [activeTab]);

    useEffect(() => {
        const handleClickOutside = () => {
            setActiveMenuId(null);
            setActiveCommentMenu(null);
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    // --- API CALLS ---
    const fetchFeed = async () => { setIsLoading(true); try { const res = await fetch(`http://localhost:5000/api/community/feed?page=${page}&limit=10`); const data = await res.json(); if(data.success) setFeedPosts(data.data); } catch(e){console.error(e);} finally{setIsLoading(false);} };
    const fetchFeaturedPosts = async () => { try { const res = await fetch('http://localhost:5000/api/community/featured'); const d = await res.json(); if(d.success) setFeaturedPosts(d.data); } catch(e){} };
    const fetchMyActivity = async () => { setIsLoading(true); const token = localStorage.getItem('authToken'); if (!token) { setMyActivityPosts([]); setIsLoading(false); return; } try { const res = await fetch('http://localhost:5000/api/community/my-activity', { headers: { 'Authorization': `Bearer ${token}` } }); const data = await res.json(); if(data.success) setMyActivityPosts(data.data); } catch(e){} finally{setIsLoading(false);} };
    const fetchTrendingTags = async () => { try { const res = await fetch('http://localhost:5000/api/community/trending'); const d = await res.json(); if(d.success) setTrendingTags(d.data); } catch(e){} };
    const updatePostLocal = (postId, newData) => { const u = l => l.map(p => p._id === postId ? { ...p, ...newData } : p); setFeedPosts(prev => u(prev)); setMyActivityPosts(prev => u(prev)); setFeaturedPosts(prev => u(prev)); if (viewingPost && viewingPost._id === postId) setViewingPost(prev => ({ ...prev, ...newData })); };

    // --- HANDLERS ---
    const handleLike = async (pid) => { const t = localStorage.getItem('authToken'); if (!t) return alert("Inicia sesión para dar like"); try { const r = await fetch(`http://localhost:5000/api/community/post/${pid}/like`, { method: 'PUT', headers: { 'Authorization': `Bearer ${t}` } }); const d = await r.json(); if (d.success) { updatePostLocal(pid, { likes: d.likes }); fetchFeaturedPosts(); } } catch(e){} };
    const toggleComments = (pid) => { if(viewingPost && viewingPost._id===pid)return; if(expandedCommentsId===pid) setExpandedCommentsId(null); else { setExpandedCommentsId(pid); setCommentText(''); } };
    const handleAddComment = async (pid) => { if(!commentText.trim()) return; const t = localStorage.getItem('authToken'); if(!t) return alert("Inicia sesión"); try { const r = await fetch(`http://localhost:5000/api/community/post/${pid}/comment`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${t}` }, body: JSON.stringify({ text: commentText }) }); const d = await r.json(); if(d.success) { updatePostLocal(pid, { comments: d.comments, commentsCount: d.commentsCount }); setCommentText(''); } } catch(e){} };
    const handleDeleteComment = async (pid, cid) => { if(!window.confirm("¿Borrar?")) return; const t = localStorage.getItem('authToken'); try { const r = await fetch(`http://localhost:5000/api/community/post/${pid}/comment/${cid}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${t}` } }); const d = await r.json(); if(d.success) { updatePostLocal(pid, { comments: d.comments, commentsCount: d.commentsCount }); setActiveCommentMenu(null); } } catch(e){} };
    const handleEditComment = async (pid, cid) => { if(!editCommentText.trim()) return; const t = localStorage.getItem('authToken'); try { const r = await fetch(`http://localhost:5000/api/community/post/${pid}/comment/${cid}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${t}` }, body: JSON.stringify({ text: editCommentText }) }); const d = await r.json(); if(d.success) { updatePostLocal(pid, { comments: d.comments }); setEditingCommentId(null); } } catch(e){} };
    const handleDeletePost = async (pid) => { if(!window.confirm("¿Borrar?")) return; const t = localStorage.getItem('authToken'); try { const r = await fetch(`http://localhost:5000/api/community/post/${pid}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${t}` } }); if(r.ok) { const f = p => p.filter(x => x._id !== pid); setFeedPosts(f); setMyActivityPosts(f); setFeaturedPosts(f); setActiveMenuId(null); setViewingPost(null); fetchTrendingTags(); } } catch(e){} };
    const saveEdit = async (pid) => { const t = localStorage.getItem('authToken'); try { const r = await fetch(`http://localhost:5000/api/community/post/${pid}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${t}` }, body: JSON.stringify({ content: editContent }) }); const d = await r.json(); if(d.success) { updatePostLocal(pid, { content: editContent }); setEditingPostId(null); } } catch(e){} };
    
    // --- IMAGEN ---
    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) { alert('Solo JPG o PNG.'); return; }
            if (file.size > 300 * 1024) { alert('Máximo 300KB.'); return; }
            const img = new Image(); img.src = URL.createObjectURL(file);
            img.onload = () => {
                if (img.width > 1200 || img.height > 2048) { alert(`Excede dimensiones (1200x2048).`); URL.revokeObjectURL(img.src); return; }
                setSelectedImage(file); setImagePreview(URL.createObjectURL(file));
            };
        }
    };
    const removeImage = () => { setSelectedImage(null); setImagePreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; };

    // --- CREAR POST ---
    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (!newPostText.trim() && !selectedImage) return;
        const token = localStorage.getItem('authToken');
        const tagsArray = newPostTags.split(/[\s,]+/).filter(tag => tag.trim() !== '').map(tag => tag.replace('#', ''));
        
        const formData = new FormData();
        formData.append('content', newPostText);
        formData.append('section', postSection);
        formData.append('tags', JSON.stringify(tagsArray));
        if (selectedImage) formData.append('image', selectedImage);

        try {
            const response = await fetch('http://localhost:5000/api/community/post', { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: formData });
            const data = await response.json();
            if (data.success) {
                setNewPostText(''); setNewPostTags(''); setPostSection('Comida'); removeImage(); setIsModalOpen(false);
                if (activeTab === 'novedades') fetchFeed(); else fetchMyActivity();
                fetchTrendingTags(); fetchFeaturedPosts();
            }
        } catch (error) { console.error(error); }
    };

    // Helpers UI
    const startEditing = (post) => { setEditingPostId(post._id); setEditContent(post.content); setActiveMenuId(null); };
    const toggleMenu = (postId, e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === postId ? null : postId); };
    const toggleCommentMenu = (commentId, e) => { e.stopPropagation(); setActiveCommentMenu(activeCommentMenu === commentId ? null : commentId); };
    const startEditingComment = (comment) => { setEditingCommentId(comment._id); setEditCommentText(comment.text); setActiveCommentMenu(null); };
    const timeAgo = (dateString) => { const now = new Date(); const past = new Date(dateString); const diff = Math.floor((now - past) / 1000); if (diff < 60) return 'Hace un momento'; if (diff < 3600) return `Hace ${Math.floor(diff / 60)} min`; if (diff < 86400) return `Hace ${Math.floor(diff / 3600)} h`; return past.toLocaleDateString(); };
    const getUserFullName = (user) => user ? `${user.name || ''} ${user.lastName || ''}` : 'Usuario';

    // Render Post
    const renderPost = (post, isModal = false) => {
        const isLikedByMe = post.likes && post.likes.includes(currentUserId);
        const likesCount = post.likes ? post.likes.length : 0;
        const showComments = isModal || expandedCommentsId === post._id;

        return (
            <article key={post._id} className={`feed-post ${isModal ? 'modal-post-view' : ''}`}>
                <header className="post-header">
                    <div style={{display:'flex', gap:'10px', alignItems:'flex-start'}}> 
                        <img src={post.user?.profileImage || usuarioDefault} alt="Avatar" className="post-avatar" />
                        <div className="post-info-column">
                            <div className="post-author-top-row">
                                <span className="post-author-fullname">{getUserFullName(post.user)}</span>
                                <span className="post-author-username">@{post.user?.username}</span>
                                {post.section && <span className="post-section-badge">{post.section}</span>}
                            </div>
                            <time className="post-time-ago">{timeAgo(post.createdAt)}</time>
                        </div>
                    </div>
                    {currentUserId && post.user && String(post.user._id) === String(currentUserId) && (
                        <div className="post-options-container">
                            <button className="post-options-btn" onClick={(e) => toggleMenu(post._id, e)}><MoreHorizontal size={20} /></button>
                            {activeMenuId === post._id && (
                                <div className="post-options-dropdown">
                                    <button className="dropdown-item" onClick={() => startEditing(post)}><Edit2 size={16} /> Editar</button>
                                    <button className="dropdown-item delete" onClick={() => handleDeletePost(post._id)}><Trash2 size={16} /> Borrar</button>
                                </div>
                            )}
                        </div>
                    )}
                </header>

                <div className="post-body">
                    {editingPostId === post._id ? (
                        <div className="edit-mode-container">
                            <textarea className="edit-post-textarea" value={editContent} onChange={(e)=>setEditContent(e.target.value)}/>
                            <div className="edit-actions">
                                <button className="cancel-edit-btn" onClick={()=>setEditingPostId(null)}><XCircle size={16}/> Cancelar</button>
                                <button className="save-edit-btn" onClick={()=>saveEdit(post._id)}><Save size={16}/> Guardar</button>
                            </div>
                        </div>
                    ) : (<>
                        <p>{post.content}</p>
                        {post.image && <div className="post-image-container"><img src={post.image} alt="Post" className="post-content-image" /></div>}
                    </>)}
                </div>

                {post.tags && post.tags.length > 0 && (<div className="post-tags">{post.tags.map((tag, i) => <span key={i} className="post-tag">#{tag}</span>)}</div>)}

                <footer className="post-footer">
                    <button className={`post-action ${isLikedByMe ? 'liked' : ''}`} onClick={() => handleLike(post._id)}>
                        <Heart size={18} fill={isLikedByMe ? "#FFB820" : "none"} color={isLikedByMe ? "#FFB820" : "#666"} /> 
                        {likesCount}
                    </button>
                    
                    <button className="post-action" onClick={() => !isModal && toggleComments(post._id)}>
                        <MessageCircle size={18} /> {post.commentsCount || 0}
                    </button>
                </footer>

                {showComments && (
                    <div className="comments-section">
                        <div className="comment-input-row">
                            <img src={userAvatar} className="comment-avatar-small" alt="" />
                            <input type="text" placeholder="Escribe un comentario..." className="comment-input" value={commentText} onChange={(e) => setCommentText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post._id)} />
                            <button className="send-comment-btn" onClick={() => handleAddComment(post._id)}><Send size={16} /></button>
                        </div>
                        <div className="comments-list">
                            {post.comments && post.comments.length > 0 ? (
                                post.comments.slice().reverse().map((comment, idx) => (
                                    <div key={comment._id || idx} className="comment-item">
                                        {editingCommentId === comment._id ? (
                                            <div className="comment-edit-mode">
                                                <input type="text" className="comment-edit-input" value={editCommentText} onChange={(e) => setEditCommentText(e.target.value)} autoFocus />
                                                <div className="comment-edit-actions"><button onClick={() => setEditingCommentId(null)} className="comment-cancel-btn"><X size={14}/></button><button onClick={() => handleEditComment(post._id, comment._id)} className="comment-save-btn"><Save size={14}/></button></div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="comment-header-row">
                                                    <div className="comment-info-left"><span className="comment-username">@{comment.user?.username || 'Usuario'}</span><span className="comment-time">· {timeAgo(comment.createdAt)}</span></div>
                                                    {currentUserId && comment.user && String(comment.user._id) === String(currentUserId) && (
                                                        <div className="comment-options-container">
                                                            <button className="comment-options-btn" onClick={(e) => toggleCommentMenu(comment._id, e)}><MoreHorizontal size={14} /></button>
                                                            {activeCommentMenu === comment._id && (<div className="comment-dropdown"><button onClick={() => startEditingComment(comment)}><Edit2 size={12} /> Editar</button><button className="delete" onClick={() => handleDeleteComment(post._id, comment._id)}><Trash2 size={12} /> Borrar</button></div>)}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="comment-text-content">{comment.text}</div>
                                            </>
                                        )}
                                    </div>
                                ))
                            ) : <p className="no-comments">Sé el primero en comentar.</p>}
                        </div>
                    </div>
                )}
            </article>
        );
    };

    return (
        <div className="community-page">
            <Header />
            <main className="community-content">
                <div className="content-grid">
                    <div className="main-column">
                        {/* Featured */}
                        <section className="featured-section card">
                            <h2 className="section-title"><Star size={20} color="#FFB820" /> Publicaciones destacadas</h2>
                            <div className="featured-posts">
                                {featuredPostsState.length > 0 ? (
                                    featuredPostsState.map(post => (
                                        <article key={post._id} className="featured-post dynamic-featured clickable-card" onClick={() => setViewingPost(post)} style={post.image ? {backgroundImage: `url(${post.image})`, backgroundSize: 'cover'} : {}}>
                                            {!post.image && (<div className="featured-placeholder"><span className="featured-title">{post.content.length > 50 ? post.content.substring(0, 50) + '...' : post.content}</span></div>)}
                                            <div className="post-overlay"><div className="post-meta"><span className="post-badge">{post.section || 'COMIDA'}</span><span className="post-author">@{post.user?.username || 'usuario'}</span></div></div>
                                        </article>
                                    ))
                                ) : <p style={{color:'#999', padding:'10px'}}>Aún no hay publicaciones destacadas.</p>}
                            </div>
                        </section>

                        {/* Feed */}
                        <section className="feed-section card">
                            <div className="feed-tabs">
                                <button className={`feed-tab ${activeTab === 'novedades' ? 'active' : ''}`} onClick={() => setActiveTab('novedades')}>Novedades</button>
                                <button className={`feed-tab ${activeTab === 'actividad' ? 'active' : ''}`} onClick={() => setActiveTab('actividad')}>Mi actividad</button>
                            </div>
                            <div className="post-composer-trigger" onClick={() => setIsModalOpen(true)}>
                                <img src={userAvatar} alt="Avatar" className="composer-avatar" />
                                <div className="composer-fake-input">¿Qué vamos a cocinar hoy?</div>
                            </div>
                            <div className="feed-content">
                                {isLoading ? <p style={{textAlign:'center', padding:'20px'}}>Cargando...</p> : (activeTab === 'novedades' ? feedPosts : myActivityPosts).map(post => renderPost(post))}
                            </div>
                        </section>
                    </div>

                    <aside className="sidebar-right">
                        <section className="challenges-section card">
                            <h2 className="section-title"><Target size={20} color="#FFB820" /> Retos semanales</h2>
                            <div className="challenge-card"><h3>Sopa de la semana</h3><p>Crea una sopa única con guisos, culantro y fideos.</p></div>
                            <div className="challenge-card"><h3>Desayuno Energético</h3><p>Comparte tu receta favorita para empezar el día con fuerza.</p></div>
                            <div className="challenge-card"><h3>Generación con IA</h3><p>Genera una receta con IA y añádele tu toque personal.</p></div>
                        </section>
                        <section className="trending-section card"><h2 className="section-title"><TrendingUp size={20} color="#FFB820" /> En tendencia</h2><ul className="trending-list">{trendingTags.length > 0 ? trendingTags.map((tag, i) => <li key={i}>{tag}</li>) : <li style={{color: '#999', fontStyle:'italic'}}>No hay tendencias aún</li>}</ul></section>
                        <section className="ranking-section card"><h2 className="section-title"><Trophy size={20} color="#FFB820" /> Chefs Ranking</h2><ol className="ranking-list">{chefRanking.map(chef => <li key={chef.id} className="ranking-item"><span className="ranking-position">{chef.rank}</span><img src={chef.avatar} alt={chef.name} className="ranking-avatar" /><div className="ranking-info"><span className="ranking-name">{chef.name}</span><span className="ranking-points">{chef.points}</span></div></li>)}</ol></section>
                    </aside>
                </div>
            </main>

            {/* MODAL CREAR POST */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={(e) => {if (e.target.className === 'modal-overlay') setIsModalOpen(false);}}>
                    <div className="modal-container">
                        <header className="modal-header"><h3>Crear publicación</h3><button onClick={() => setIsModalOpen(false)}><X size={24} /></button></header>
                        <form onSubmit={handleCreatePost}>
                            <div className="modal-body">
                                <div className="user-preview">
                                    <img src={userAvatar} alt="" className="modal-avatar" />
                                    <span className="modal-username">Tú</span>
                                </div>
                                <textarea className="modal-textarea" placeholder="Comparte tu receta..." value={newPostText} onChange={(e) => setNewPostText(e.target.value)} autoFocus></textarea>
                                {imagePreview && (
                                    <div className="image-preview-container" style={{position: 'relative', marginBottom: '10px'}}>
                                        <img src={imagePreview} alt="Preview" style={{width:'100%', borderRadius:'8px', maxHeight:'200px', objectFit:'cover'}} />
                                        <button type="button" onClick={removeImage} style={{position:'absolute', top:5, right:5, background:'rgba(0,0,0,0.5)', color:'white', border:'none', borderRadius:'50%', padding:4, cursor:'pointer'}}><X size={16}/></button>
                                    </div>
                                )}
                                <div className="modal-options-row">
                                    <div className="section-select-container">
                                        <label className="section-label">SECCION</label>
                                        <select className="section-select" value={postSection} onChange={(e) => setPostSection(e.target.value)}>
                                            <option value="Comida">Comida</option><option value="Idea">Idea</option><option value="Opinion">Opinión</option>
                                        </select>
                                    </div>
                                    <div className="modal-hashtags"><input type="text" placeholder="Hashtags (ej: rico, peru)" value={newPostTags} onChange={(e) => setNewPostTags(e.target.value)} className="hashtags-input"/></div>
                                </div>
                            </div>
                            <footer className="modal-footer" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                <div className="image-upload-container">
                                    <input type="file" ref={fileInputRef} onChange={handleImageSelect} style={{display:'none'}} accept="image/png, image/jpeg, image/jpg" />
                                    <button type="button" onClick={() => fileInputRef.current.click()} style={{background:'none', border:'none', cursor:'pointer', color:'#666'}} title="Adjuntar imagen">
                                        <ImageIcon size={24} color={selectedImage ? "#4CAF50" : "#666"} />
                                    </button>
                                </div>
                                <button type="submit" className="modal-submit-btn" disabled={!newPostText.trim() && !selectedImage}>Publicar</button>
                            </footer>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL LIGHTBOX */}
            {viewingPost && (
                <div className="modal-overlay" onClick={(e) => {if (e.target.className === 'modal-overlay') setViewingPost(null);}}>
                    <div className="modal-container post-view-container">
                        <header className="modal-header"><h3>Publicación destacada</h3><button className="close-modal-btn" onClick={() => setViewingPost(null)}><X size={24} /></button></header>
                        <div className="modal-body" style={{padding: '0'}}>{renderPost(viewingPost, true)}</div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Comunidad;