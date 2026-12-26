const native = { mark: jest.fn(), recordError: jest.fn() };
const mockRequire = jest.fn((_name: string) => native);
jest.mock("expo", () => ({ requireOptionalNativeModule: (name: string) => mockRequire(name) }));

type ErrorUtilsLike = { getGlobalHandler: () => unknown; setGlobalHandler: jest.Mock };
const globals = globalThis as unknown as { ErrorUtils?: ErrorUtilsLike };

function load(enabled: boolean) {
  jest.resetModules();
  jest.clearAllMocks();
  if (enabled) process.env.EXPO_PUBLIC_LAUNCH_REPORT = "1";
  else delete process.env.EXPO_PUBLIC_LAUNCH_REPORT;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("@/src/lib/launch-report") as typeof import("@/src/lib/launch-report");
}

describe("launch report", () => {
  const original = globals.ErrorUtils;
  const previous = jest.fn();
  beforeEach(() => {
    globals.ErrorUtils = { getGlobalHandler: () => previous, setGlobalHandler: jest.fn() };
  });
  afterEach(() => {
    globals.ErrorUtils = original;
    delete process.env.EXPO_PUBLIC_LAUNCH_REPORT;
  });

  it("does nothing outside test builds", () => {
    const report = load(false);
    report.markLaunch("écran /");
    expect(mockRequire).not.toHaveBeenCalled();
    expect(globals.ErrorUtils!.setGlobalHandler).not.toHaveBeenCalled();
  });

  it("records the steps and keeps the original error handler", () => {
    const report = load(true);
    report.markLaunch("écran /");
    expect(native.mark).toHaveBeenLastCalledWith("écran /");

    const handler = globals.ErrorUtils!.setGlobalHandler.mock.calls[0]![0] as (error: unknown, fatal: boolean) => void;
    const error = new Error("panne");
    handler(error, true);
    expect(native.recordError).toHaveBeenCalledWith(expect.stringContaining("panne"));
    expect(previous).toHaveBeenCalledWith(error, true);
  });

  it("never breaks the launch when the phone refuses", () => {
    native.mark.mockImplementation(() => {
      throw new Error("refus");
    });
    expect(() => load(true).markLaunch("écran /")).not.toThrow();
  });
});
