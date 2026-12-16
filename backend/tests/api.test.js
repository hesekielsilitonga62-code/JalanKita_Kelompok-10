"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { cfg, CATEGORIES, STATUS_LABELS } = require("../src/config/constants");
const { requireAdmin, activeSessions } = require("../src/middleware/auth");

describe("Backend constants & auth middleware", () => {
  it("defines all 10 damage categories and expected config thresholds", () => {
    assert.equal(CATEGORIES.length, 10);
    assert.equal(cfg.radiusGabung, 25);
    assert.equal(cfg.targetDetik, 60);
    assert.equal(cfg.batasLapor, 5);
    assert.equal(cfg.retensiHari, 30);
    assert.ok(STATUS_LABELS.quarantine);
  });

  it("rejects unauthenticated requests in requireAdmin", () => {
    let statusCode = 0;
    let body = null;
    const req = { headers: {} };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(payload) {
        body = payload;
      },
    };
    let nextCalled = false;
    requireAdmin(req, res, () => {
      nextCalled = true;
    });
    assert.equal(statusCode, 401);
    assert.equal(nextCalled, false);
    assert.ok(body.error);
  });

  it("allows requests with a valid Bearer session token", () => {
    activeSessions.add("test-token-123");
    const req = { headers: { authorization: "Bearer test-token-123" } };
    const res = {};
    let nextCalled = false;
    requireAdmin(req, res, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);
    assert.equal(req.adminToken, "test-token-123");
    activeSessions.delete("test-token-123");
  });
});
