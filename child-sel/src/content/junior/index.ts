import type { Mission } from '../types';
import { missions as decide } from './decide';
import { missions as manage } from './manage';
import { missions as others } from './others';
import { missions as relate } from './relate';
import { missions as self } from './self';

export const JUNIOR_MISSIONS: Mission[] = [...self, ...manage, ...others, ...relate, ...decide];
