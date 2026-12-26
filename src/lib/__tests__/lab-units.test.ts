import { storedUnitLabel, toStoredHormoneValue } from "@/src/lib/lab-units";

describe("hormone units", () => {
  it("keeps values already in the stored unit", () => {
    expect(toStoredHormoneValue("estradiolPgMl", 150, "pg/mL")).toBe(150);
    expect(toStoredHormoneValue("lhMiUml", 7.5, "UI/L")).toBe(7.5);
  });

  it("converts SI units", () => {
    expect(toStoredHormoneValue("estradiolPgMl", 550.65, "pmol/L")).toBe(150);
    expect(toStoredHormoneValue("progesteroneNgMl", 31.8, "nmol/L")).toBe(10);
    expect(toStoredHormoneValue("prolactinNgMl", 424, "mUI/L")).toBe(20);
  });

  it("names the stored unit", () => {
    expect(storedUnitLabel("estradiolPgMl")).toBe("pg/mL");
  });
});
