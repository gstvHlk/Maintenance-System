const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authenticateToken");
const authorizeRole = require("../middleware/authorizeRole");
const userController = require("../controllers/userController");

router.use(authenticateToken);

router.get("/me", userController.getMe);
router.get("/", authorizeRole("admin"), userController.getAllUsers);
router.post("/", authorizeRole("admin"), userController.createUser);
router.put("/:id", authorizeRole("admin"), userController.updateUser);
router.delete("/:id", authorizeRole("admin"), userController.deleteUser);

module.exports = router;
