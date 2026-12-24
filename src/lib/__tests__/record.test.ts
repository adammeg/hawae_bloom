import { addItem, bloodLabel, bloodType, NONE_KNOWN, recordState, removeItem } from "@/src/lib/record";
import { recordLines } from "@/src/lib/pdf-export";
import { defaultPatientData, parsePatientData, serializePatientData } from "@/src/lib/persisted-state";

jest.mock("expo-print", () => ({}));
jest.mock("expo-sharing", () => ({}));

describe("patient record", () => {
  it("isolates the blood group, so its sign never moves in a right-to-left screen", () => {
    expect(bloodLabel("O−")).toBe("\u2066O−\u2069");
  });

  it("reads the words stored by earlier versions as empty", () => {
    const { record } = defaultPatientData();
    expect(bloodType(record)).toBeNull();
    expect(recordState(record.allergies)).toEqual({ kind: "empty" });
    expect(recordLines(record)).toEqual([]);
  });

  it("adds, keeps once and removes items", () => {
    let list = addItem(["Non renseignées"], "  Pénicilline :  plaques ");
    expect(list).toEqual(["Pénicilline : plaques"]);
    list = addItem(list, "pénicilline : plaques");
    list = addItem(list, "   ");
    expect(list).toHaveLength(1);
    expect(removeItem(list, "Pénicilline : plaques")).toEqual([]);
  });

  it("tells none known from not filled in, until an item is written", () => {
    expect(recordState([NONE_KNOWN])).toEqual({ kind: "none" });
    expect(addItem([NONE_KNOWN], "Latex")).toEqual(["Latex"]);
  });

  it("goes into the report and survives a restart", () => {
    const data = defaultPatientData();
    data.record = {
      bloodType: "O−",
      allergies: [NONE_KNOWN],
      history: ["Césarienne 2022", "Asthme"],
      currentTreatments: [],
    };
    expect(parsePatientData(serializePatientData(data)).record).toEqual(data.record);
    expect(recordLines(data.record)).toEqual([
      "Groupe sanguin (indiqué par la patiente, à vérifier) : O−",
      "Allergies : aucun à la connaissance de la patiente",
      "Antécédents : Césarienne 2022 ; Asthme",
    ]);
  });
});
