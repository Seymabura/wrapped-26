import { describe, expect, it } from "vitest";
import { pctAcc, pctLoc } from "../lib/tr";

describe("Türkçe yüzde ekleri", () => {
  it("sayının okunuşuna göre doğru eki verir", () => {
    expect([0.91, 0.06, 0.3, 0.4, 0.2, 0.23, 0.07, 0.5, 0.03].map(pctAcc)).toEqual(["%91'i", "%6'sı", "%30'u", "%40'ı", "%20'si", "%23'ü", "%7'si", "%50'si", "%3'ü"]);
    expect([0.91, 0.06, 0.3, 0.2, 0.09].map(pctLoc)).toEqual(["%91'inde", "%6'sında", "%30'unda", "%20'sinde", "%9'unda"]);
  });
});
