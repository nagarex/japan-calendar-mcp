import { ERAS } from "../data/eraDefinitions";

export type EraResult = {
  westernYear: number;
  eraName: string;
  eraNameEn: string;
  eraYear: number;
  eraYearLabel: string;
};

export class EraConverter {
  fromWestern(year: number): EraResult {
    const era = [...ERAS].reverse().find((e) => {
      const end = e.endYear ?? 9999;
      return year >= e.startYear && year <= end;
    });
    if (!era) throw new Error(`INVALID_DATE_FORMAT: ${year}年は対応元号範囲外です`);
    const eraYear = year - era.startYear + 1;
    return {
      westernYear: year,
      eraName: era.name,
      eraNameEn: era.nameEn,
      eraYear,
      eraYearLabel: eraYear === 1 ? "元年" : `${eraYear}年`,
    };
  }

  fromEra(eraName: string, eraYear: number): EraResult {
    const era = ERAS.find((e) => e.name === eraName);
    if (!era) throw new Error(`INVALID_ERA_NAME: ${eraName} は対応していない元号です`);
    const westernYear = era.startYear + eraYear - 1;
    const maxYear = era.endYear ?? 9999;
    if (westernYear < era.startYear || westernYear > maxYear) {
      throw new Error(`ERA_YEAR_OUT_OF_RANGE: ${eraName}${eraYear}年は範囲外です`);
    }
    return {
      westernYear,
      eraName: era.name,
      eraNameEn: era.nameEn,
      eraYear,
      eraYearLabel: eraYear === 1 ? "元年" : `${eraYear}年`,
    };
  }
}
