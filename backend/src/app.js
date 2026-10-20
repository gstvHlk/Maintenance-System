const express = require("express");
const app = express();

const equipmentRoutes = require("./routes/equipmetRoutes")
app.use("/equipment",equipmentRoutes);