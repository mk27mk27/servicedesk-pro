import http from "k6/http";
import { check, sleep } from "k6";

const target = __ENV.WEBSITE_URL || "http://127.0.0.1";

export const options = {
  vus: 5,
  duration: "30s",
  thresholds: {
    http_req_failed: ["rate<0.05"]
  }
};

export default function () {
  const response = http.get(target);
  check(response, { "status is 200": (r) => r.status === 200 });
  sleep(1);
}
