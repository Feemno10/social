const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET
const User = require('../model/user_model');
const path = require('path');
const fs = require('fs')

exports.getProfile = async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    try {
        if (!token) return res.status(401).json({ message: "Access denied" });
        const decoded = jwt.verify(token, JWT_SECRET);

        const user = await User.checkid(decoded.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.status(200).json({ user });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Fetch profile failed", error: e.message });
    }
};

exports.updateProfile = async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    try {
        if (!token) return res.status(401).json({ message: "Access denied" });
        const decoded = jwt.verify(token, JWT_SECRET);

        const success = await User.updateuser(decoded.id, req.body);
        if (!success) return res.status(400).json({ message: "Nothing to update" });

        res.status(200).json({ message: "Profile updated successfully" });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Update failed", error: e.message });
    }
};

// ============================
// Admin Routes
// ============================

// ดึงข้อมูล user ทั้งหมด
exports.userdata = async (req, res) => {
    try {
        const rows = await User.userdata();

        // แปลง BigInt → string
        const safeRows = rows.map(r => {
            const obj = {};
            for (let k in r) {
                obj[k] = typeof r[k] === "bigint" ? r[k].toString() : r[k];
            }
            return obj;
        });

        res.status(200).json({
            message: "success",
            data: safeRows
        });
    } catch (e) {
        console.error("Error in userdata:", e);
        res.status(500).json({ message: "fetch users failed", error: e.message });
    }
};

// แก้ไข user โดย admin
exports.updateUserAdmin = async (req, res) => {
    const { id } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    try {
        if (!token) return res.status(401).json({ message: "Access denied" });
        const decoded = jwt.verify(token, JWT_SECRET);

        if (decoded.role !== 'admin') return res.status(403).json({ message: "Forbidden: Admin only" });

        const success = await User.updateuser(id, req.body);
        if (!success) return res.status(404).json({ message: "User not found or nothing to update" });

        res.status(200).json({ message: "User updated successfully" });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Update failed", error: e.message });
    }
};

// ลบ user โดย admin
exports.deleteUserAdmin = async (req, res) => {
    const { id } = req.params;
    const token = req.headers.authorization?.split(' ')[1];
    try {
        if (!token) return res.status(401).json({ message: "Access denied" });
        const decoded = jwt.verify(token, JWT_SECRET);

        if (decoded.role !== 'admin') return res.status(403).json({ message: "Forbidden: Admin only" });

        const success = await User.deleteUser(id);
        if (!success) return res.status(404).json({ message: "User not found" });

        res.status(200).json({ message: "User deleted successfully" });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Delete failed", error: e.message });
    }
};
