const LOCAL_API = "http://localhost:3000";
const PRODUCTION_API = "https://maintenance-system-api-iiwz.onrender.com";

const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";

export const API_URL = isLocal ? LOCAL_API : PRODUCTION_API;
