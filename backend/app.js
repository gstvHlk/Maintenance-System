require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { notFound, generalError } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = (process.env.CORS_ORIGIN || "http://127.0.0.1:5500,http://localhost:5500").split(",");

app.use(cors({
    origin: allowedOrigins
}));
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "API do sistema de manutenção!" });
});

app.use("/dashboard", require("./routes/dashboardRoutes"));
app.use("/equipments", require("./routes/equipmentRoutes"));
app.use("/categories", require("./routes/categoryRoutes"));
app.use("/locations", require("./routes/locationRoutes"));
app.use("/technicians", require("./routes/technicianRoutes"));
app.use("/workorders", require("./routes/workOrderRoutes"));
app.use("/users", require("./routes/userRoutes"));

app.use(notFound);
app.use(generalError);

app.listen(PORT, () => {
    console.log(`Servidor iniciado em http://localhost:${PORT}`);
});
