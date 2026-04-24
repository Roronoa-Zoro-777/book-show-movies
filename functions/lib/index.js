"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.api = void 0;
const functions = __importStar(require("firebase-functions"));
const axios_1 = __importDefault(require("axios"));
// TMDB API Proxy — keeps the API key server-side, safe from browser exposure
exports.api = functions
    .runWith({ timeoutSeconds: 30, memory: "256MB" })
    .https.onRequest(async (req, res) => {
    var _a, _b, _c;
    // CORS headers for the hosting domain
    res.set("Access-Control-Allow-Origin", "*");
    res.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") {
        res.status(204).send("");
        return;
    }
    const TMDB_API_KEY = "06aeb2d0817a5e28417305a62bb4783c";
    const path = req.path; // e.g. /movies/trending/movie/week
    // Route: /api/movies/* → TMDB
    if (path.startsWith("/movies/")) {
        const tmdbPath = path.replace(/^\/movies\//, "");
        try {
            const response = await axios_1.default.get(`https://api.themoviedb.org/3/${tmdbPath}`, {
                params: Object.assign({ api_key: TMDB_API_KEY }, req.query),
                headers: { Accept: "application/json" },
                timeout: 8000,
            });
            res.json(response.data);
        }
        catch (error) {
            const status = ((_a = error.response) === null || _a === void 0 ? void 0 : _a.status) || 500;
            const message = ((_c = (_b = error.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.status_message) || error.message;
            console.error(`TMDB Proxy Error [${status}]:`, message);
            res.status(status).json({ error: message });
        }
        return;
    }
    res.status(404).json({ error: "Not found" });
});
//# sourceMappingURL=index.js.map