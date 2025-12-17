const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;
const User = require('../model/user_model');
const path = require('path');
const fs = require('fs');

exports.register = async (req, res) => {
    const { first_name, last_name, email, password, confirm_password } = req.body;
    console.log("Register request body:", req.body);

    // ตรวจสอบ fields
    if (!first_name || !last_name || !email || !password || !confirm_password) {
        console.log("Missing required fields");
        return res.status(400).json({ message: "Missing required fields" });
    }

    // ตรวจสอบ password
    if (password !== confirm_password) {
        console.log("Password mismatch");
        return res.status(400).json({ message: "Password mismatch" });  
    }

    try {
        // ตรวจสอบ email ซ้ำ
        const existing = await User.checkuser(email);
        console.log("Existing user check:", existing);
        if (existing) {
            console.log("Email already exists:", email);
            return res.status(400).json({ message: "Email already exists" });
        }

        // hash password
        const hashed = await bcrypt.hash(password, 10);
        console.log("Hashed password:", hashed);

        // ถ้ามีไฟล์ img_profile จาก multer
        let img_profile = null; 
        if (req.file) {
            img_profile = `/public/image/${req.file.filename}`;
            console.log("Uploaded file path:", img_profile);
        }

        // สร้าง user -> role กำหนดเป็น 'user' อัตโนมัติ
        const id = await User.regis({
            first_name,
            last_name,
            email,
            password: hashed,
            img_profile,
            role: 'user'
        });
        console.log("New user ID:", id);

        res.status(201).json({ message: "User registered successfully", id: id.toString() });
    } catch (e) {
        console.error("Register error:", e);
        res.status(500).json({ message: "Registration failed", error: e.message });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    console.log("Login request body:", req.body);

    if (!email || !password) {
        console.log("Email or password missing");
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        // ดึง user จาก DB ตาม email
        const user = await User.checkuser(email);
        console.log("User from DB:", user);
        if (!user) return res.status(400).json({ message: "Email or password invalid" });

        // เปรียบเทียบ password
        const ok = await bcrypt.compare(password, user.password);
        console.log("Password match:", ok);
        if (!ok) return res.status(400).json({ message: "Email or password invalid" });

        // สร้าง JWT token
       const token = jwt.sign(
            {
            id: user.id_u.toString(),   // แปลง BigInt
            role: user.role
         },
        JWT_SECRET,
      { expiresIn: "12h" }
    );

        console.log("Generated JWT token:", token);

        // ส่ง profile เบื้องต้น
           const profile = {
            id: user.id_u.toString(),  
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            img_profile: user.img_profile || null,
            role: user.role
};
        console.log("Profile to send:", profile);

        res.status(200).json({ token, profile });

    } catch (e) {
        console.error("Login error:", e);
        res.status(500).json({ message: "Login failed", error: e.message });
    }
};
