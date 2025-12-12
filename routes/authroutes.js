const express = require('express');
const router = express.Router();
const ctrl = require('../controller/authctrl');
const upload = require('../middleware/upload'); // นำเข้า multer upload

// Login
router.post('/login', ctrl.login);

// Register พร้อม upload profile image
router.post('/register', upload.single('img_profile'), ctrl.register);

module.exports = router;
