declare module 'jalaali-js' {
  interface JalaaliDate {
    jy: number;
    jm: number;
    jd: number;
  }
  interface GregorianDate {
    gy: number;
    gm: number;
    gd: number;
  }
  function toGregorian(jy: number, jm: number, jd: number): GregorianDate;
  function toJalaali(gy: number, gm: number, gd: number): JalaaliDate;
  const jalaali: { toGregorian: typeof toGregorian; toJalaali: typeof toJalaali };
  export default jalaali;
}
