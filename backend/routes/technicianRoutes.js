const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authenticateToken");
const authorizeRole = require("../middleware/authorizeRole");
const technicianController = require("../controllers/technicianController");

router.use(authenticateToken, authorizeRole("admin"));

router.get("/", technicianController.getAllTechnicians);
router.get("/:id", technicianController.getTechnicianById);
router.post("/", technicianController.createTechnician);
router.put("/:id", technicianController.updateTechnician);
router.delete("/:id", technicianController.deleteTechnician);

module.exports = router;
