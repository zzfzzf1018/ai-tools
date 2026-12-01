export interface LanternState {
  rounds: number;
  round: number;
  phase: 'idle' | 'inhale' | 'exhale';
  size: number;
  height: number;
  done: boolean;
}

export const TICK_MS = 100;
const INHALE_STEP = 0.025;
const EXHALE_STEP = 1 / 60;

export function createLantern(rounds: number): LanternState {
  return { rounds, round: 0, phase: 'idle', size: 0, height: 0, done: false };
}

// 没有失败状态：提前松开也只是开始呼气，灯笼照样会升空。
export function lanternStep(
  state: LanternState,
  event: 'press' | 'release' | 'tick',
): LanternState {
  if (state.done) return state;
  switch (event) {
    case 'press':
      return state.phase === 'idle' ? { ...state, phase: 'inhale' } : state;
    case 'release':
      return state.phase === 'inhale' ? { ...state, phase: 'exhale' } : state;
    case 'tick': {
      if (state.phase === 'inhale')
        return { ...state, size: Math.min(1, state.size + INHALE_STEP) };
      if (state.phase !== 'exhale') return state;
      const height = state.height + EXHALE_STEP;
      if (height < 1 - 1e-9) return { ...state, height };
      const round = state.round + 1;
      return { ...state, round, phase: 'idle', size: 0, height: 0, done: round >= state.rounds };
    }
  }
}
