const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authenticateToken");
const authorizeRole = require("../middleware/authorizeRole");
const upload = require("../middleware/upload");
const equipmentController = require("../controllers/equipmentController");

router.use(authenticateToken);

router.get("/", equipmentController.getAllEquipments);
router.get("/:id", equipmentController.getEquipmentById);
router.get("/:id/history", equipmentController.getEquipmentHistory);
router.post("/", authorizeRole("admin"), upload.single("photo"), equipmentController.createEquipment);
router.put("/:id", authorizeRole("admin"), upload.single("photo"), equipmentController.updateEquipment);
router.delete("/:id", authorizeRole("admin"), equipmentController.deleteEquipment);

module.exports = router;
