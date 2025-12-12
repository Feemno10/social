const {pool} = require('./conn');   // ✅ ต้องเป็นแบบนี้เท่านั้น!

async function checkuser(email) {
    const conn = await pool.getConnection();
    try {
        const rows = await conn.query("SELECT * FROM users WHERE email = ?", [email]);
        return rows[0] || null;
    } finally {
        conn.release();
    }
}

// check user by id
async function checkid(id) {
    const conn = await pool.getConnection();
    try {
        const rows = await conn.query(
            "SELECT id_u, first_name, last_name, email, img_profile, role FROM users WHERE id_u = ?", 
            [id]
        );
        if (!rows[0]) return null;

        const user = rows[0];
        user.id_u = user.id_u.toString();
        return user;
    } finally {
        conn.release();
    }
}

// register user
async function regis({ first_name, last_name, email, password, img_profile, role }) {
    const conn = await pool.getConnection();
    try {
        const result = await conn.query(
            `INSERT INTO users (first_name, last_name, email, password, img_profile, role) VALUES (?, ?, ?, ?, ?, ?)`,
            [first_name, last_name, email, password, img_profile || null, role || 'user']
        );
        return result.insertId;
    } finally {
        conn.release();
    }
}

// update user
async function updateuser(id, data) {
    const conn = await pool.getConnection();
    try {
        const fields = [];
        const values = [];
        if (data.first_name) { fields.push('first_name = ?'); values.push(data.first_name); }
        if (data.last_name) { fields.push('last_name = ?'); values.push(data.last_name); }
        if (data.email) { fields.push('email = ?'); values.push(data.email); }
        if (data.password) {
            const bcrypt = require('bcryptjs');
            const hashed = await bcrypt.hash(data.password, 10);
            fields.push('password = ?'); values.push(hashed);
        }
        if (data.img_profile) { fields.push('img_profile = ?'); values.push(data.img_profile); }
        if (data.role) { fields.push('role = ?'); values.push(data.role); }

        if (fields.length === 0) return false;

        const sql = `UPDATE users SET ${fields.join(', ')} WHERE id_u = ?`;
        values.push(id);

        const result = await conn.query(sql, values);
        return result.affectedRows > 0;
    } finally {
        conn.release();
    }
}

// get all users
async function userdata() {
    const conn = await pool.getConnection();
    try {
        const rows = await conn.query("SELECT id_u, first_name, last_name, email, img_profile, role FROM users");
        return rows.map(row => ({
            ...row,
            id_u: row.id_u.toString()
        }));
    } finally {
        conn.release();
    }
}

// delete user
async function deleteUser(id) {
    const conn = await pool.getConnection();
    try {
        const result = await conn.query("DELETE FROM users WHERE id_u = ?", [id]);
        return result.affectedRows > 0;
    } finally {
        conn.release();
    }
}

// Export all functions (ชัดเจน)
module.exports = {
    checkuser,
    checkid,
    regis,
    updateuser,
    userdata,
    deleteUser
};