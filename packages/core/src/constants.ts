import type { FdiTooth, UniversalTooth } from "./types.js";

/** 상악과 하악의 영구치 및 유치 FDI 코드. 각 배열은 환자의 오른쪽 구치에서 왼쪽 구치로 진행합니다. */
export const DENTAL_ARCHES = {
  upperPermanent: [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
  lowerPermanent: [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38],
  upperPrimary: [55, 54, 53, 52, 51, 61, 62, 63, 64, 65],
  lowerPrimary: [85, 84, 83, 82, 81, 71, 72, 73, 74, 75],
} as const;

/** 공식 Universal 코드 순서. 영구치 문자열 1–32 뒤에 유치 대문자 A–T가 이어집니다. */
export const UNIVERSAL_CODES = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20",
  "21",
  "22",
  "23",
  "24",
  "25",
  "26",
  "27",
  "28",
  "29",
  "30",
  "31",
  "32",
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
] as const;

// ADA numbering proceeds from the patient's right on the upper arch and from the left on the lower arch.
const teethInUniversalOrder = [
  ...DENTAL_ARCHES.upperPermanent,
  ...[...DENTAL_ARCHES.lowerPermanent].reverse(),
  ...DENTAL_ARCHES.upperPrimary,
  ...[...DENTAL_ARCHES.lowerPrimary].reverse(),
];

const pairs = UNIVERSAL_CODES.map((code, index) => [code, teethInUniversalOrder[index]] as const);

/** 정규 Universal 문자열에서 숫자 FDI 코드로 변환하는 동결된 조회 테이블. */
export const UNIVERSAL_TO_FDI = Object.freeze(Object.fromEntries(pairs) as Record<UniversalTooth, FdiTooth>);

/** 숫자 FDI 코드에서 정규 Universal 문자열로 변환하는 동결된 조회 테이블. */
export const FDI_TO_UNIVERSAL = Object.freeze(
  Object.fromEntries(pairs.map(([code, tooth]) => [tooth, code])) as Record<FdiTooth, UniversalTooth>,
);
