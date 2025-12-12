// controller/postctrl.js
const db = require("../config/db");

// สร้างโพสใหม่
exports.createPost = async (req, res) => {
  try {
    const userId = Number(req.user.id);
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: "Content required" });
    }

    await db.query(
      "INSERT INTO posts (content, user_id, created_at) VALUES (?, ?, NOW())",
      [content, userId]
    );

    res.json({ message: "Post created" });
  } catch (err) {
    console.error("CREATE POST ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};


// ดึงโพสของ user คนนี้
exports.myPosts = async (req, res) => {
  try {
    const userId = Number(req.user.id);

    const rows = await db.query(
      `SELECT id, content, created_at
       FROM posts
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    const safeRows = rows.map(r => ({
      id: Number(r.id),
      content: r.content,
      created_at: new Date(r.created_at)
    }));

    res.json({ data: safeRows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



// ดึงโพสทั้งหมดของทุก user
exports.getAllPosts = async (req, res) => {
  try {
    const rows = await db.query(`
      SELECT 
        p.id,
        p.content,
        p.created_at,
        p.user_id,
        u.first_name,
        u.last_name
      FROM posts p
      JOIN users u ON p.user_id = u.id_u
      ORDER BY p.created_at DESC
    `);

    const safeRows = rows.map(r => ({
  id: Number(r.id),
  user_id: Number(r.user_id),   // ✅ สำคัญ
  content: r.content,
  created_at: new Date(r.created_at),
  first_name: r.first_name,
  last_name: r.last_name
}));

    res.json({ data: safeRows });

  } catch (err) {
    console.error("GET ALL POSTS ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};
// ลบโพส
// ลบโพส (เฉพาะเจ้าของโพส)
exports.deletePost = async (req, res) => {
  try {
    const postId = Number(req.params.id);
    const userId = Number(req.user.id);

    // เช็คเจ้าของโพส
    const rows = await db.query(
      "SELECT user_id FROM posts WHERE id = ?",
      [postId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (Number(rows[0].user_id) !== userId) {
      return res.status(403).json({ message: "You can delete only your post" });
    }

    await db.query("DELETE FROM posts WHERE id = ?", [postId]);

    res.json({ message: "Post deleted", post_id: postId });
  } catch (err) {
    console.error("DELETE POST ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};


// แก้ไขโพส (เฉพาะเจ้าของโพส)
exports.updatePost = async (req, res) => {
  try {
    const postId = Number(req.params.id);
    const userId = Number(req.user.id);
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: "Content required" });
    }

    // 🔍 เช็คว่าโพสนี้เป็นของ user ไหม
    const rows = await db.query(
      "SELECT user_id FROM posts WHERE id = ?",
      [postId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (Number(rows[0].user_id) !== userId) {
      return res.status(403).json({ message: "You can edit only your post" });
    }

    // ✅ update ได้
    await db.query(
      "UPDATE posts SET content = ? WHERE id = ?",
      [content, postId]
    );

    res.json({ message: "Post updated" });

  } catch (err) {
    console.error("UPDATE POST ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// admin แก้โพสได้ทั้งหมด
exports.adminUpdatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    await db.query(
      "UPDATE posts SET content = ? WHERE id = ?",
      [content, id]
    );

    res.json({ message: "Post updated by admin" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ดึงโพสเดียวตาม id
exports.getPostById = async (req, res) => {
  try {
    const postId = Number(req.params.id);

    const rows = await db.query(
      `SELECT 
          p.id,
          p.content,
          p.created_at,
          p.user_id,
          u.first_name,
          u.last_name
       FROM posts p
       JOIN users u ON p.user_id = u.id_u
       WHERE p.id = ?
       LIMIT 1`,
      [postId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Post not found" });
    }

    const r = rows[0];

    res.json({
      data: {
        id: Number(r.id),
        user_id: Number(r.user_id),
        content: r.content,
        created_at: new Date(r.created_at),
        first_name: r.first_name,
        last_name: r.last_name,
      }
    });

  } catch (err) {
    console.error("GET POST BY ID ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};
// admin ลบโพสต์ใครก็ได้
// admin แก้โพสได้ทั้งหมด (ตรวจสอบ role)
exports.adminUpdatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const user = req.user; // auth middleware ต้อง decode token และเพิ่ม req.user

    if (user.role !== 'admin') {
      return res.status(403).json({ message: "Forbidden: Admin only" });
    }

    if (!content) return res.status(400).json({ message: "Content required" });

    const rows = await db.query("SELECT * FROM posts WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Post not found" });

    await db.query("UPDATE posts SET content = ? WHERE id = ?", [content, id]);

    res.json({ message: "Post updated by admin" });
  } catch (err) {
    console.error("ADMIN UPDATE POST ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// admin ลบโพสต์ใครก็ได้ (ตรวจสอบ role)
exports.adminDeletePost = async (req, res) => {
  try {
    const postId = Number(req.params.id);
    const user = req.user; // auth middleware ต้อง decode token และเพิ่ม req.user

    if (user.role !== 'admin') {
      return res.status(403).json({ message: "Forbidden: Admin only" });
    }

    const rows = await db.query("SELECT * FROM posts WHERE id = ?", [postId]);
    if (rows.length === 0) return res.status(404).json({ message: "Post not found" });

    await db.query("DELETE FROM posts WHERE id = ?", [postId]);

    res.json({ message: "Post deleted by admin", post_id: postId });
  } catch (err) {
    console.error("ADMIN DELETE POST ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};
