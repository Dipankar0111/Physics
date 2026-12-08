import type { ChapterEntry } from './physicsTypes';
import { PART_B_UNIT_9 } from './partBUnit9';
import { PART_B_10_TO_12 } from './partB10to12';
import { PART_B_13_TO_15 } from './partB13to15';

export const PART_B_CHAPTERS: ChapterEntry[] = [
  PART_B_UNIT_9,
  ...PART_B_10_TO_12,
  ...PART_B_13_TO_15,
];
