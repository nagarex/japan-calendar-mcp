export type Era = {
  name: string;
  nameEn: string;
  startYear: number;
  startMonth: number;
  startDay: number;
  endYear: number | null;
};

export const ERAS: Era[] = [
  { name: "明治", nameEn: "Meiji",  startYear: 1868, startMonth: 1,  startDay: 25, endYear: 1912 },
  { name: "大正", nameEn: "Taisho", startYear: 1912, startMonth: 7,  startDay: 30, endYear: 1926 },
  { name: "昭和", nameEn: "Showa",  startYear: 1926, startMonth: 12, startDay: 25, endYear: 1989 },
  { name: "平成", nameEn: "Heisei", startYear: 1989, startMonth: 1,  startDay: 8,  endYear: 2019 },
  { name: "令和", nameEn: "Reiwa",  startYear: 2019, startMonth: 5,  startDay: 1,  endYear: null },
];
