const express = require("express");
const router = express.Router();
const authenticateToken = require("../middlewares/authenticateToken");

const {getAllEquipments} = require ("../controllers/equipmentController");



router.get("/", authenticateToken, getAllEquipment);
module.exports = router;
