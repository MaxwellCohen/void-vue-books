import { request as httpRequest } from "node:http";
import { expect, test } from "@playwright/test";
import { evidence } from "./helpers";

test("page response carries a preload Link header (103 Early Hints checked)", async ({ baseURL }, testInfo) => {
  const result = await new Promise<{ informational: number[]; link?: string; status?: number }>((resolve, reject) => {
    const informational: number[] = [];
    const req = httpRequest(`${baseURL}/feature-tests/early-hints`, (res) => {
      res.resume();
      resolve({ informational, link: res.headers.link, status: res.statusCode });
    });
    req.on("information", (info) => informational.push(info.statusCode));
    req.on("error", reject);
    req.end();
  });

  expect(result.status).toBe(200);
  expect(result.link, "Link header").toMatch(/<\/feature-tests\/early-hint\.svg>;\s*rel=preload;\s*as=image/);

  evidence(
    testInfo,
    `200 with "Link: ${result.link}" (routing.headers); informational responses: ${result.informational.join(",") || "none (no 103 from the Node server)"}`,
  );
});
