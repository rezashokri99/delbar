import { zodiacSignFromBirthDate, zodiacCompatibility } from "./zodiac";

describe("zodiacSignFromBirthDate", () => {
  it("resolves a mid-sign date", () => {
    expect(zodiacSignFromBirthDate(new Date(Date.UTC(1995, 6, 1)))).toBe("cancer");
  });

  it("resolves the Capricorn year-wrap edge", () => {
    expect(zodiacSignFromBirthDate(new Date(Date.UTC(1995, 11, 25)))).toBe("capricorn");
    expect(zodiacSignFromBirthDate(new Date(Date.UTC(1995, 0, 5)))).toBe("capricorn");
  });

  it("resolves a cutoff boundary date", () => {
    expect(zodiacSignFromBirthDate(new Date(Date.UTC(1995, 2, 20)))).toBe("pisces");
    expect(zodiacSignFromBirthDate(new Date(Date.UTC(1995, 2, 21)))).toBe("aries");
  });
});

describe("zodiacCompatibility", () => {
  it("rates same sign as great", () => {
    expect(zodiacCompatibility("leo", "leo")).toBe("great");
  });

  it("rates same element as great", () => {
    expect(zodiacCompatibility("aries", "leo")).toBe("great");
  });

  it("rates complementary elements as good", () => {
    expect(zodiacCompatibility("aries", "libra")).toBe("good");
    expect(zodiacCompatibility("taurus", "cancer")).toBe("good");
  });

  it("rates the rest as challenging", () => {
    expect(zodiacCompatibility("aries", "cancer")).toBe("challenging");
  });
});
