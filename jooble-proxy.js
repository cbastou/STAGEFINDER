#!/usr/bin/env node
/**
 * Relais local pour l'API Jooble.
 *
 * Lancement : node jooble-proxy.js
 * Puis, dans StageFinder → Recherche d'offres → « Le navigateur est bloqué ? »,
 * mettez http://localhost:8787 comme adresse du relais.
 *
 * Le relais reçoit POST /api/<clé>, transmet la requête à
 * https://fr.jooble.org/api/<clé> et ajoute les en-têtes CORS.
 * Aucune dépendance : Node 18 ou plus.
 */

const http = require("node:http");
const https = require("node:https");

const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || "127.0.0.1";
const MAX_BODY = 10000;

function send(res, status, payload) {
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-origin": "*",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-max-age": "86400"
    });
    res.end();
    return;
  }

  if (req.method !== "POST" || !req.url.startsWith("/api/")) {
    send(res, 404, { error: "Utilisez POST /api/<clé>." });
    return;
  }

  const key = req.url.slice("/api/".length).split("?")[0];
  if (!/^[A-Za-z0-9_-]{1,120}$/.test(key)) {
    send(res, 400, { error: "Clé API invalide." });
    return;
  }

  let body = "";
  let closed = false;
  req.setEncoding("utf8");

  req.on("data", (chunk) => {
    if (closed) return;
    body += chunk;
    if (body.length > MAX_BODY) {
      closed = true;
      send(res, 413, { error: "Requête trop volumineuse." });
      req.destroy();
    }
  });

  req.on("end", () => {
    if (closed) return;
    closed = true;

    if (!body.trim()) {
      send(res, 400, { error: "Corps JSON manquant." });
      return;
    }

    const target = https.request(
      `https://fr.jooble.org/api/${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
          "accept-language": "fr-FR,fr;q=0.9",
          "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          "content-length": Buffer.byteLength(body)
        }
      },
      (upstream) => {
        const chunks = [];
        upstream.on("data", (chunk) => chunks.push(chunk));
        upstream.on("end", () => {
          res.writeHead(upstream.statusCode || 502, {
            "content-type": upstream.headers["content-type"] || "application/json; charset=utf-8",
            "access-control-allow-origin": "*",
            "cache-control": "no-store"
          });
          res.end(Buffer.concat(chunks));
        });
      }
    );

    target.on("error", (error) => {
      console.error("Relais : Jooble injoignable.", error.message);
      send(res, 502, { error: "Jooble est injoignable. Vérifiez votre connexion." });
    });

    target.end(body);
  });

  req.on("error", (error) => {
    if (!closed) {
      closed = true;
      console.error("Relais : requête interrompue.", error.message);
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Relais Jooble prêt : http://localhost:${PORT}`);
  console.log("Dans StageFinder → Recherche d'offres, indiquez cette adresse comme relais.");
  console.log("Arrêt : Ctrl+C.");
});
