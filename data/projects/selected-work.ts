import type { Project } from '@/lib/types';
import { steadant } from './steadant';
import { blocnet } from './blocnet';
import { digitTally } from './digit-tally';
import { foodJunkee } from './food-junkee';
import { sixtySevenHf } from './sixty-seven-hf';
import { vomChurch } from './vom-church';
import { asikoFoods } from './asiko-foods';

export const selectedWork: Project[] = [
  steadant,
  blocnet,
  digitTally,
  foodJunkee,
  sixtySevenHf,
  vomChurch,
  asikoFoods,
];
