import { describe, expect, it } from "vitest";
import { isAllowedPushEndpoint as ok } from "./push-endpoints";

describe("isAllowedPushEndpoint", () => {
  it("accepts real push services", () => {
    expect(ok("https://fcm.googleapis.com/fcm/send/abc")).toBe(true);
    expect(ok("https://updates.push.services.mozilla.com/wpush/v2/abc")).toBe(true);
    expect(ok("https://web.push.apple.com/abc")).toBe(true);
    expect(ok("https://wns2-par02p.notify.windows.com/?token=x")).toBe(true);
  });
  it("rejects internal, plain-http and lookalike hosts", () => {
    expect(ok("http://fcm.googleapis.com/x")).toBe(false);
    expect(ok("https://localhost/x")).toBe(false);
    expect(ok("https://169.254.169.254/latest/meta-data")).toBe(false);
    expect(ok("https://fcm.googleapis.com.evil.com/x")).toBe(false);
    expect(ok("https://evil.com/fcm.googleapis.com")).toBe(false);
    expect(ok("https://user:pw@fcm.googleapis.com/x")).toBe(false);
    expect(ok("https://fcm.googleapis.com:8443/x")).toBe(false);
    expect(ok("not a url")).toBe(false);
  });
});
