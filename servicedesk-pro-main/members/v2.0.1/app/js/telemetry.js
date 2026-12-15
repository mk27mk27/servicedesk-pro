(function (global) {
  "use strict";

  let endpoint = "";
  let releaseVersion = "2.0.1";
  try {
    endpoint = global.localStorage.getItem("servicedesk.telemetry.endpoint") || "";
  } catch (_) {
    // Browser storage can be disabled; telemetry is optional.
  }

  function randomHex(byteCount) {
    const bytes = new Uint8Array(byteCount);
    if (global.crypto && global.crypto.getRandomValues) {
      global.crypto.getRandomValues(bytes);
    } else {
      for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
    }
    return Array.from(bytes).map(function (byte) { return byte.toString(16).padStart(2, "0"); }).join("");
  }

  function toOtelAttribute(key, value) {
    if (typeof value === "boolean") return { key: key, value: { boolValue: value } };
    if (typeof value === "number" && Number.isFinite(value)) return { key: key, value: { intValue: String(Math.round(value)) } };
    return { key: key, value: { stringValue: String(value).slice(0, 256) } };
  }

  function safeRecord(eventName, attributes) {
    if (!endpoint) return false;
    try {
      const started = Date.now();
      const spanAttributes = Object.keys(attributes || {}).map(function (key) {
        return toOtelAttribute(key, attributes[key]);
      });
      spanAttributes.push(toOtelAttribute("release", releaseVersion));
      const payload = JSON.stringify({
        resourceSpans: [{
          resource: {
            attributes: [
              toOtelAttribute("service.name", "servicedesk-pro-browser"),
              toOtelAttribute("service.version", releaseVersion)
            ]
          },
          scopeSpans: [{
            scope: { name: "servicedesk-pro-browser-telemetry", version: releaseVersion },
            spans: [{
              traceId: randomHex(16),
              spanId: randomHex(8),
              name: eventName,
              kind: 1,
              startTimeUnixNano: String(Math.round(started * 1e6)),
              endTimeUnixNano: String(Math.round((started + 1) * 1e6)),
              attributes: spanAttributes,
              status: { code: eventName.indexOf("failure") >= 0 || eventName.indexOf("exception") >= 0 ? 2 : 1 }
            }]
          }]
        }]
      });
      const base = endpoint.replace(/\/$/, "");
      const url = base.endsWith("/v1/traces") ? base : base + "/v1/traces";
      if (navigator.sendBeacon) {
        return navigator.sendBeacon(url, new Blob([payload], { type: "application/json" }));
      }
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true
      }).catch(function () {});
      return true;
    } catch (_) {
      return false;
    }
  }

  function trackPageLoad() {
    if (!global.performance) return;
    global.addEventListener("load", function () {
      const navigation = global.performance.getEntriesByType("navigation")[0];
      safeRecord("page_load", {
        durationMs: navigation ? Math.round(navigation.loadEventEnd - navigation.startTime) : 0
      });
    }, { once: true });
  }

  global.addEventListener("error", function (event) {
    safeRecord("javascript_exception", {
      message: String(event.message || "Unknown error"),
      filename: String(event.filename || "").split("/").pop(),
      line: Number(event.lineno || 0)
    });
  });

  global.ServiceDeskTelemetry = {
    safeRecord: safeRecord,
    trackPageLoad: trackPageLoad,
    setEndpoint: function (value) { endpoint = value || ""; },
    setReleaseVersion: function (value) { releaseVersion = value || releaseVersion; }
  };

  trackPageLoad();
})(window);
