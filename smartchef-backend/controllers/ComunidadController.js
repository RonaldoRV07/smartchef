const ComunidadPost = require('../models/ComunidadPost');
const Notificacion = require('../models/Notificacion');

// 1. OBTENER FEED
exports.getFeedPosts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const posts = await ComunidadPost.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate('user', 'name lastName username profileImage email')
            .populate('comments.user', 'username profileImage name');

        const totalPosts = await ComunidadPost.countDocuments();
        const hasMore = skip + posts.length < totalPosts;

        res.status(200).json({ success: true, data: posts, hasMore });
    } catch (error) {
        console.error("Error feed:", error);
        res.status(500).json({ success: false, message: "Error al cargar feed" });
    }
};

// 2. OBTENER MI ACTIVIDAD
exports.getUserActivity = async (req, res) => {
    try {
        const posts = await ComunidadPost.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .populate('user', 'name email username profileImage')
            .populate('comments.user', 'username profileImage name');

        res.status(200).json({ success: true, data: posts });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error al cargar actividad" });
    }
};

// 3. CREAR POST
exports.createPost = async (req, res) => {
    try {
        const { content, tags, section } = req.body;
        if (!content && !req.file) return res.status(400).json({ success: false, message: "Escribe o sube foto" });

        let imageUrl = req.file ? req.file.path : '';
        let tagsArray = tags;
        if (typeof tags === 'string') try { tagsArray = JSON.parse(tags); } catch (e) { tagsArray = []; }
        else if (Array.isArray(tags)) tagsArray = tags;
        if (tagsArray) tagsArray = tagsArray.map(t => t.toLowerCase());

        const newPost = await ComunidadPost.create({
            user: req.user._id,
            content: content || '',
            image: imageUrl,
            section: section || 'Comida',
            tags: tagsArray || [],
            likes: [],
            comments: []
        });

        await newPost.populate('user', 'name email username profileImage');
        res.status(201).json({ success: true, data: newPost });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error al publicar" });
    }
};

// 4. ELIMINAR POST
exports.deletePost = async (req, res) => {
    try {
        const post = await ComunidadPost.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, message: "No encontrado" });
        if (post.user.toString() !== req.user._id.toString()) return res.status(401).json({ success: false, message: "No autorizado" });

        await post.deleteOne();
        res.status(200).json({ success: true, message: "Eliminado" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error servidor" });
    }
};

// 5. EDITAR POST
exports.editPost = async (req, res) => {
    try {
        const { content } = req.body;
        const post = await ComunidadPost.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false });
        if (post.user.toString() !== req.user._id.toString()) return res.status(401).json({ success: false });

        post.content = content || post.content;
        await post.save();
        res.status(200).json({ success: true, data: post });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error al editar" });
    }
};

// 6. DAR / QUITAR LIKE
exports.toggleLike = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.user._id;

        const post = await ComunidadPost.findById(postId);
        if (!post) return res.status(404).json({ message: "Post no encontrado" });

        if (!Array.isArray(post.likes)) post.likes = [];

        const isLiked = post.likes.some(id => id.toString() === userId.toString());

        if (isLiked) {
            // Quitar like
            post.likes = post.likes.filter(id => id.toString() !== userId.toString());
        } else {
            // Agregar like
            post.likes.push(userId);

            if (post.user.toString() !== userId.toString()) {
                try {
                    await Notificacion.create({
                        recipient: post.user, // El dueño del post
                        sender: userId,       // Yo (quien da like)
                        type: 'like',
                        post: post._id
                    });
                } catch (notifError) {
                    console.error("Error creando notificación de like:", notifError);
                }
            }
            // -------------------------------------------------------
        }

        await post.save();
        res.json({ success: true, likes: post.likes });
    } catch (error) {
        console.error("Error like:", error);
        res.status(500).json({ success: false, message: "Error al dar like" });
    }
};

// 7. AGREGAR COMENTARIO
exports.addComment = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ message: "Texto requerido" });

        const post = await ComunidadPost.findById(req.params.id);
        if (!post) return res.status(404).json({ message: "Post no encontrado" });

        if (!Array.isArray(post.comments)) post.comments = [];

        const newComment = {
            user: req.user._id,
            text: text,
            createdAt: new Date()
        };

        post.comments.push(newComment);
        post.commentsCount = post.comments.length;
        
        await post.save();

        // --- LÓGICA PARA GUARDAR NOTIFICACIÓN EN MONGO ---
        if (post.user.toString() !== req.user._id.toString()) {
            try {
                await Notificacion.create({
                    recipient: post.user, // El dueño del post
                    sender: req.user._id, // Yo (quien comenta)
                    type: 'comment',
                    post: post._id
                });
            } catch (notifError) {
                console.error("Error creando notificación de comentario:", notifError);
            }
        }

        const updatedPost = await ComunidadPost.findById(req.params.id)
            .populate('comments.user', 'username profileImage name');

        res.json({ 
            success: true, 
            comments: updatedPost.comments, 
            commentsCount: updatedPost.commentsCount 
        });
    } catch (error) {
        console.error("Error comentario:", error);
        res.status(500).json({ success: false, message: "Error al comentar" });
    }
};

// 8. OBTENER TENDENCIAS
exports.getTrendingTags = async (req, res) => {
    try {
        const tags = await ComunidadPost.aggregate([
            { $unwind: "$tags" },
            { $group: { _id: "$tags", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 4 }
        ]);
        const formattedTags = tags.map(t => `#${t._id}`);
        res.json({ success: true, data: formattedTags });
    } catch (error) {
        res.status(500).json({ success: false, data: [] });
    }
};

// 9. ELIMINAR COMENTARIO
exports.deleteComment = async (req, res) => {
    try {
        const { id: postId, commentId } = req.params;
        const post = await ComunidadPost.findById(postId);
        if (!post) return res.status(404).json({ message: "No encontrado" });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: "No encontrado" });

        if (comment.user.toString() !== req.user._id.toString()) return res.status(401).json({ message: "No autorizado" });

        post.comments.pull(commentId);
        post.commentsCount = post.comments.length;
        await post.save();
        await post.populate('comments.user', 'username profileImage name');
        
        res.json({ success: true, comments: post.comments, commentsCount: post.commentsCount });
    } catch (error) {
        res.status(500).json({ success: false });
    }
};

// 10. EDITAR COMENTARIO
exports.editComment = async (req, res) => {
    try {
        const { id: postId, commentId } = req.params;
        const { text } = req.body;
        const post = await ComunidadPost.findById(postId);
        if (!post) return res.status(404).json({ message: "No encontrado" });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ message: "No encontrado" });

        if (comment.user.toString() !== req.user._id.toString()) return res.status(401).json({ message: "No autorizado" });

        comment.text = text;
        await post.save();
        await post.populate('comments.user', 'username profileImage name');

        res.json({ success: true, comments: post.comments, commentsCount: post.commentsCount });
    } catch (error) {
        res.status(500).json({ success: false });
    }
};

// 11. OBTENER POSTS DESTACADOS
exports.getFeaturedPosts = async (req, res) => {
    try {
        const featured = await ComunidadPost.aggregate([
            { $addFields: { likesCount: { $size: { $ifNull: ["$likes", []] } } } },
            { $sort: { likesCount: -1 } },
            { $limit: 2 }
        ]);
        await ComunidadPost.populate(featured, [
            { path: 'user', select: 'username name lastName profileImage' },
            { path: 'comments.user', select: 'username profileImage name' }
        ]);
        res.json({ success: true, data: featured });
    } catch (error) {
        res.status(500).json({ success: false, data: [] });
    }
};