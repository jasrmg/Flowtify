// records request counts and latency for Prometheus, and writes one stdout line per request

import http from "node:http";
import client from "@prometheus-io/client";

function metricsStore() {
  if (globalThis.__flowtifyMetrics) return globalThis.__flowtifyMetrics;

  const registry = new client.Registry();
  const store = {
    registry,
    ready: false,
    requests: new client.Counter({
      name: "http_requests_total",
      help: "HTTP requests handled by the server",
      labelNames: ["method", "path", "status"],
      registers: [registry],
    }),
    duration: new client.Histogram({
      name: "http_request_duration_seconds",
      help: "HTTP request duration in seconds",
      labelNames: ["method", "path", "status"],
      buckets: [0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
      registers: [registry],
    }),
    rateLimited: new client.Counter({
      name: "http_rate_limited_total",
      help: "HTTP requests rejected by the rate limit",
      registers: [registry],
    }),
    up: new client.Gauge({
      name: "flowtify_up",
      help: "1 when the Flowtify process is serving metrics",
      registers: [registry],
    }),
  };

  globalThis.__flowtifyMetrics = store;
  return store;
}

export function metricPath(urlPath) {
  const path = String(urlPath || "/").split("?")[0] || "/";
  if (path.startsWith("/_next/static")) return "/_next/static";
  if (path.startsWith("/_next/image")) return "/_next/image";
  return path;
}

function ensureReady() {
  const store = metricsStore();
  if (store.ready) return store;
  store.ready = true;
  store.up.set(1);
  // default process metrics stay off Vercel, where the instance is short-lived
  if (!process.env.VERCEL) {
    client.collectDefaultMetrics({ register: store.registry });
  }
  return store;
}

export function recordRequest({ method, path, status, durationMs }) {
  const store = ensureReady();

  const labels = {
    method: method || "GET",
    path: metricPath(path),
    status: String(status || 0),
  };

  store.requests.inc(labels);
  store.duration.observe(labels, Math.max(0, durationMs) / 1000);
  if (Number(status) === 429) store.rateLimited.inc();

  console.log(
    JSON.stringify({
      msg: "request",
      method: labels.method,
      path: labels.path,
      status: Number(labels.status),
      duration_ms: Math.round(durationMs),
    })
  );
}

export async function metricsBody() {
  return ensureReady().registry.metrics();
}

export function metricsContentType() {
  return metricsStore().registry.contentType;
}

export function startHttpObservation() {
  if (globalThis.__flowtifyHttpObserved) return;
  globalThis.__flowtifyHttpObserved = true;
  ensureReady();

  const originalEmit = http.Server.prototype.emit;
  http.Server.prototype.emit = function emit(event, ...args) {
    if (event === "request") {
      const req = args[0];
      const res = args[1];
      if (req && res && typeof res.on === "function") {
        const start = process.hrtime.bigint();
        res.on("finish", () => {
          recordRequest({
            method: req.method,
            path: req.url,
            status: res.statusCode,
            durationMs: Number(process.hrtime.bigint() - start) / 1e6,
          });
        });
      }
    }
    return originalEmit.call(this, event, ...args);
  };
}
