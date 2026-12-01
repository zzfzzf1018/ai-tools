import type { Band, BodyPartId } from '../lib/schema';

export type { Band, BodyPartId };
export type AreaId = 'self' | 'manage' | 'others' | 'relate' | 'decide';
export type Quadrant = 'high-unpleasant' | 'high-pleasant' | 'low-unpleasant' | 'low-pleasant';
export type OptionKind = 'helpful' | 'mixed' | 'unhelpful';
export type ToneId = 'passive' | 'aggressive' | 'avoidant' | 'assertive' | 'joking';
export type TrapId =
  'mind-reading' | 'catastrophizing' | 'all-or-nothing' | 'labeling' | 'only-negative';
export type Speaker = 'guide' | 'narrator' | 'kid' | 'adult';

export interface Line {
  speaker?: Speaker;
  text: string;
}

export interface Emotion {
  id: string;
  name: string;
  emoji: string;
  quadrant: Quadrant;
  junior: boolean;
  explain: string;
}

export interface Area {
  id: AreaId;
  place: string;
  emoji: string;
  skill: string;
  skillEn: string;
  tagline: string;
}

export interface ChoiceOption {
  id: string;
  text: string;
  kind: OptionKind;
  feedback: string;
}

export interface ChoiceActivity {
  type: 'choice';
  id: string;
  prompt: string;
  multi?: boolean;
  options: ChoiceOption[];
}

export interface MatchActivity {
  type: 'match';
  id: string;
  prompt: string;
  pairs: { id: string; left: string; right: string }[];
}

export interface SortActivity {
  type: 'sort';
  id: string;
  prompt: string;
  buckets: { id: string; label: string }[];
  items: { id: string; text: string; accept: string[]; hint: string }[];
}

export interface OrderActivity {
  type: 'order';
  id: string;
  prompt: string;
  steps: { id: string; text: string }[];
  hint: string;
}

export interface ScaleActivity {
  type: 'scale';
  id: string;
  prompt: string;
  min: number;
  max: number;
  labels: string[];
  explain: string;
}

export interface BodyMapActivity {
  type: 'bodymap';
  id: string;
  prompt: string;
  parts: { id: BodyPartId; sensations: string[] }[];
  emotionChoices: string[];
  explain: string;
}

export interface MoodMapActivity {
  type: 'moodmap';
  id: string;
  prompt: string;
  emotionIds: string[];
  explain: string;
}

export interface ThoughtActivity {
  type: 'thought';
  id: string;
  event: string;
  autoThought: string;
  trapChoices: TrapId[];
  trapAnswer: TrapId[];
  balanced: ChoiceOption[];
  before: { feeling: string; action: string };
  after: { feeling: string; action: string };
  template?: string[];
}

export interface PerspectiveView {
  id: string;
  who: string;
  feelingChoices: string[];
  feelingAnswer: string[];
  intentChoices: { id: string; text: string }[];
  intentAnswer: string;
  inner: string;
}

export interface PerspectiveActivity {
  type: 'perspective';
  id: string;
  scene: string;
  views: PerspectiveView[];
  final: ChoiceActivity;
}

export interface ToneReaction {
  lineId: string;
  toneId: ToneId;
  reaction: string;
  kind: OptionKind;
}

export interface ToneActivity {
  type: 'tone';
  id: string;
  scene: string;
  lines: { id: string; text: string }[];
  tones: ToneId[];
  reactions: ToneReaction[];
}

export interface BuilderSlot {
  id: string;
  lead: string;
  chips: string[];
  allowFree?: boolean;
}

export interface BuilderActivity {
  type: 'builder';
  id: string;
  scene: string;
  slots: BuilderSlot[];
  example: string;
}

export interface StoryChoice {
  id: string;
  text: string;
  next: string;
  kind: OptionKind;
}

export interface StoryEnding {
  title: string;
  reflection: string;
  kind: OptionKind;
}

export interface StoryNode {
  id: string;
  speaker?: Speaker;
  text: string;
  choices?: StoryChoice[];
  ending?: StoryEnding;
}

export interface StoryActivity {
  type: 'story';
  id: string;
  title: string;
  start: string;
  nodes: StoryNode[];
}

export interface BreathPattern {
  visual: 'finger' | 'wave' | 'lemon' | 'soup';
  inhale: number;
  hold: number;
  exhale: number;
  rounds: number;
  cues: { inhale: string; hold?: string; exhale: string };
}

export interface BreatheActivity {
  type: 'breathe';
  id: string;
  intro: string;
  pattern: BreathPattern;
}

export interface CalmPlayActivity {
  type: 'calmplay';
  id: string;
  intro: string;
  rounds: number;
}

export type Activity =
  | ChoiceActivity
  | MatchActivity
  | SortActivity
  | OrderActivity
  | ScaleActivity
  | BodyMapActivity
  | MoodMapActivity
  | ThoughtActivity
  | PerspectiveActivity
  | ToneActivity
  | BuilderActivity
  | StoryActivity
  | BreatheActivity
  | CalmPlayActivity;

export type ActivityType = Activity['type'];

export interface MissionReward {
  id: string;
  title: string;
  text: string;
  emoji: string;
  whenToUse?: string;
}

export interface Mission {
  id: string;
  band: Band;
  area: AreaId;
  order: 1 | 2 | 3 | 4;
  title: string;
  goal: string;
  extension: boolean;
  intro: Line[];
  teach: { idea: string; points: string[] };
  practices: Activity[];
  apply: { challenge: string; linkHelp?: boolean };
  reward: MissionReward;
  parentTip: string;
}

export type CalmToolKind = 'breath' | 'ground' | 'muscle' | 'move' | 'self-talk' | 'game' | 'talk';

export interface CalmTool {
  id: string;
  name: string;
  emoji: string;
  bands: Band[];
  kind: CalmToolKind;
  steps: string[];
  juniorSteps?: string[];
  pattern?: BreathPattern;
}

export interface FamilyCard {
  id: string;
  band: Band;
  area: AreaId;
  practice: string;
  questions: [string, string];
  parentTip: string;
}

export interface HelpContent {
  roles: string[];
  openers: { situation: string; text: string }[];
  emergency: { number: string; label: string; note: string }[];
  verifiedAt: string;
}
