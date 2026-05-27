var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_url = require("url");
var import_vite = require("vite");
var import_meta = {};
var __filename = (0, import_url.fileURLToPath)(import_meta.url);
var __dirname = import_path.default.dirname(__filename);
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  app.get("/api/quote/:code", async (req, res) => {
    const code = req.params.code;
    try {
      const response = await fetch(`https://minkabu.jp/stock/${code}`, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "ja,en-US;q=0.9,en;q=0.8"
        }
      });
      const html = await response.text();
      const match = html.match(/class="stock_price"[^>]*>([\s\S]*?)<\/div>/);
      if (match) {
        const priceStr = match[1].replace(/<[^>]+>/g, "").replace(/,/g, "").replace(/[^\d.]/g, "").trim();
        res.json({ code, price: parseFloat(priceStr) });
      } else {
        res.status(404).json({ error: "Quote not found" });
      }
    } catch (e) {
      console.error("Failed to fetch quote", e);
      res.status(500).json({ error: "Failed to fetch quote" });
    }
  });
  app.get("/api/target_price/:code", async (req, res) => {
    const code = req.params.code;
    try {
      const response = await fetch(`https://minkabu.jp/stock/${code}/analyst_consensus`, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "ja,en-US;q=0.9,en;q=0.8"
        },
        redirect: "follow"
      });
      const html = await response.text();
      const result = { code };
      const priceMatch = html.match(/<span\s+class="fsxxl">([\d,]+(?:\.\d+)?)<\/span>/);
      if (priceMatch) {
        result.targetPrice = parseFloat(priceMatch[1].replace(/,/g, ""));
      }
      const ratingMatch = html.match(/<a\s+class="md_picksPlate[^"]*"[^>]*>(.*?)<\/a>/);
      if (ratingMatch) {
        result.rating = ratingMatch[1].trim();
      }
      const diffMatch = html.match(/現在株価との差[\s\S]*?<span>([\+\-]?[\d,]+(?:\.\d+)?)\s*(?:&nbsp;)*\s*円<\/span>/);
      if (diffMatch) {
        result.priceDiff = diffMatch[1];
      }
      if (result.targetPrice) {
        res.json(result);
      } else {
        res.status(404).json({ error: "Target price not found" });
      }
    } catch (e) {
      console.error("Failed to fetch target price", e);
      res.status(500).json({ error: "Failed to fetch target price" });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
