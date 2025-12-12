const { pool } = require("./conn");

exports.createPost = async (user_id, content) => {
    const conn = await pool.getConnection();
    try {
        await conn.query(
            "INSERT INTO posts (user_id, content) VALUES (?, ?)",
            [user_id, content]
        );
    } finally { conn.release(); }
};

exports.getMyPosts = async (user_id) => {
    const conn = await pool.getConnection();    
    try {
        return await conn.query(
            "SELECT * FROM posts WHERE user_id = ? ORDER BY id DESC",
            [user_id]
        );
    } finally { conn.release(); }
};

exports.getAllPosts = async () => {
    const conn = await pool.getConnection();
    try {
        return await conn.query(
            `SELECT p.*, u.first_name, u.last_name
             FROM posts p
             JOIN users u ON u.id_u = p.user_id
             ORDER BY p.id DESC`
        );
    } finally { conn.release(); }
};

exports.deletePost = async (id) => {
    const conn = await pool.getConnection();
    try {
        await conn.query("DELETE FROM posts WHERE id = ?", [id]);
    } finally { conn.release(); }
};
