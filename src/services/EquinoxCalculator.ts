export class EquinoxCalculator {
  getShunbunDay(year: number): number {
    if (year <= 1979) {
      return Math.floor(20.8357 + 0.242194 * (year - 1980) - Math.floor((year - 1983) / 4));
    } else if (year <= 2099) {
      return Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
    }
    return Math.floor(21.851 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
  }

  getShuubunDay(year: number): number {
    if (year <= 1979) {
      return Math.floor(23.2588 + 0.242194 * (year - 1980) - Math.floor((year - 1983) / 4));
    } else if (year <= 2099) {
      return Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
    }
    return Math.floor(24.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
  }

  getShunbunDate(year: number): string {
    return `${year}-03-${String(this.getShunbunDay(year)).padStart(2, "0")}`;
  }

  getShuubunDate(year: number): string {
    return `${year}-09-${String(this.getShuubunDay(year)).padStart(2, "0")}`;
  }
}
