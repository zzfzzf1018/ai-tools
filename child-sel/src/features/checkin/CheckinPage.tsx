import { useAppStore } from '../../app/store';
import { JuniorCheckin } from './JuniorCheckin';
import { SeniorCheckin } from './SeniorCheckin';

export function CheckinPage() {
  const { profile } = useAppStore();
  if (!profile) return null;
  return profile.band === 'junior' ? <JuniorCheckin /> : <SeniorCheckin />;
}
