const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authenticateToken");
const authorizeRole = require("../middleware/authorizeRole");
const workOrderController = require("../controllers/workOrderController");

router.use(authenticateToken);

router.get("/", workOrderController.getAllWorkOrders);
router.get("/history", workOrderController.getHistory);
router.get("/:id", workOrderController.getWorkOrderById);
router.post("/", authorizeRole("admin"), workOrderController.createWorkOrder);
router.put("/:id", authorizeRole("admin"), workOrderController.updateWorkOrder);
router.patch("/:id/status", authorizeRole("admin", "tecnico"), workOrderController.updateStatus);
router.patch("/:id/conclude", authorizeRole("admin", "tecnico"), workOrderController.concludeWorkOrder);
router.delete("/:id", authorizeRole("admin"), workOrderController.deleteWorkOrder);

module.exports = router;
