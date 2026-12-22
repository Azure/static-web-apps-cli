import { vi } from "vitest";

vi.mock("../env.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../env.js")>();
  return {
    ...actual,
    swaCLIEnv: vi.fn(actual.swaCLIEnv),
  };
});

import { swaCLIEnv } from "../env.js";
import { logger } from "./logger.js";

describe("logger", () => {
  const originalDebug = process.env.SWA_CLI_DEBUG;

  beforeEach(() => {
    vi.mocked(swaCLIEnv).mockClear();
  });

  afterEach(() => {
    if (originalDebug === undefined) {
      delete process.env.SWA_CLI_DEBUG;
    } else {
      process.env.SWA_CLI_DEBUG = originalDebug;
    }
  });

  describe("silly()", () => {
    it("should not copy process.env via swaCLIEnv() when debug is off", () => {
      delete process.env.SWA_CLI_DEBUG;
      const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.silly("hello");

      expect(swaCLIEnv).not.toHaveBeenCalled();
      expect(logSpy).not.toHaveBeenCalled();
    });

    it("should not log when SWA_CLI_DEBUG is silent", () => {
      process.env.SWA_CLI_DEBUG = "silent";
      const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.silly("hello");

      expect(swaCLIEnv).not.toHaveBeenCalled();
      expect(logSpy).not.toHaveBeenCalled();
    });

    it("should log when SWA_CLI_DEBUG matches the debug filter", () => {
      process.env.SWA_CLI_DEBUG = "silly";
      const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      logger.silly("hello");

      expect(swaCLIEnv).not.toHaveBeenCalled();
      expect(logSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe("error()", () => {
    it("should not copy process.env via swaCLIEnv() and should log errors by default", () => {
      delete process.env.SWA_CLI_DEBUG;
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      logger.error("something failed");

      expect(swaCLIEnv).not.toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalledTimes(1);
    });

    it("should not log errors when SWA_CLI_DEBUG is silent", () => {
      process.env.SWA_CLI_DEBUG = "silent";
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      logger.error("something failed");

      expect(swaCLIEnv).not.toHaveBeenCalled();
      expect(errorSpy).not.toHaveBeenCalled();
    });
  });
});
