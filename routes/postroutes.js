const express = require("express");
const router = express.Router();
const ctrl = require("../controller/postctrl");
const { auth, isAdmin } = require("../middleware/auth");

// =====================================================
// USER ROUTES
// =====================================================
router.post("/", auth, ctrl.createPost);
router.get("/me", auth, ctrl.myPosts);
router.get("/", auth, ctrl.getAllPosts);
router.get("/:id", auth, ctrl.getPostById);
router.put("/:id", auth, ctrl.updatePost);
router.delete("/:id", auth, ctrl.deletePost);

// =====================================================
// ADMIN ROUTES (PREFIXED: /admin)
// =====================================================
router.get("/admin/all", auth, isAdmin, ctrl.getAllPosts); // admin get all posts
router.get("/admin/:id", auth, isAdmin, ctrl.getPostById);
router.put("/admin/:id", auth, isAdmin, ctrl.adminUpdatePost);
router.delete("/admin/:id", auth, isAdmin, ctrl.adminDeletePost);

module.exports = router;