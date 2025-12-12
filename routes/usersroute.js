const express = require('express');
const router = express.Router();
const ctrl = require('../controller/usersctrl');

// =====================
// Admin Routes
// =====================

// ดึง user ทั้งหมด (Admin)
router.get('/userdata', ctrl.userdata);

// อัปเดต user (Admin)
router.put('/:id', ctrl.updateUserAdmin);

// ลบ user (Admin)
router.delete('/:id', ctrl.deleteUserAdmin);

// =====================
// User Profile Routes (ตัวอย่าง)
// =====================
router.get('/getprofile', ctrl.getProfile);
router.put('/updateprofile', ctrl.updateProfile);

module.exports = router;
