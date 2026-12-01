import { useState } from 'react';
import { useAppStore } from '../../app/store';
import { SpeakButton } from '../../components/SpeakButton';
import { HELP } from '../../content/help';
import { LIMITS, type TrustedAdult } from '../../lib/schema';
import { sanitizeShortText } from '../../lib/validate';

function AdultsForm({ initial }: { initial: TrustedAdult[] }) {
  const { dispatch } = useAppStore();
  const [chosen, setChosen] = useState<Readonly<Record<string, string>>>(() =>
    Object.fromEntries(initial.map((adult) => [adult.role, adult.name ?? ''])),
  );
  const [saved, setSaved] = useState<'saved' | 'temporary' | null>(null);

  function toggle(role: string) {
    setSaved(null);
    if (role in chosen) {
      const next = { ...chosen };
      delete next[role];
      setChosen(next);
    } else {
      setChosen({ ...chosen, [role]: '' });
    }
  }

  return (
    <form
      className="adults-form"
      onSubmit={(event) => {
        event.preventDefault();
        const adults = HELP.roles
          .filter((role) => role in chosen)
          .map((role) => ({ role, name: sanitizeShortText(chosen[role], LIMITS.adultNameChars) }));
        const persisted = dispatch({ type: 'adults/set', adults });
        setChosen(Object.fromEntries(adults.map((adult) => [adult.role, adult.name])));
        setSaved(persisted ? 'saved' : 'temporary');
      }}
    >
      <fieldset className="field">
        <legend className="field-label">遇到难事时，我可以找：</legend>
        <div className="adults-grid">
          {HELP.roles.map((role) => (
            <div key={role} className="adult-row">
              <label className="adult-check">
                <input type="checkbox" checked={role in chosen} onChange={() => toggle(role)} />
                {role}
              </label>
              {role in chosen && (
                <input
                  className="adult-name"
                  aria-label={`${role}的称呼（可以不填）`}
                  placeholder="称呼，可以不填"
                  value={chosen[role]}
                  onChange={(event) => {
                    setSaved(null);
                    setChosen({ ...chosen, [role]: event.target.value });
                  }}
                />
              )}
            </div>
          ))}
        </div>
        <p className="field-hint">{`称呼最多 ${LIMITS.adultNameChars} 个字，只保存在这台设备上。`}</p>
      </fieldset>
      <button type="submit" className="btn btn-primary">
        保存
      </button>
      {saved && (
        <p className="activity-status" role="status">
          {saved === 'saved' ? '已保存。' : '暂时只在当前窗口，关闭后会丢失。'}
        </p>
      )}
    </form>
  );
}

export function HelpPage() {
  const { profile } = useAppStore();
  if (!profile) return null;
  return (
    <section className="page page-narrow help-page">
      <a className="back-link" href="#/home">
        回到小镇
      </a>
      <h1>求助站</h1>
      <p className="prose">遇到让你害怕、难受或者解决不了的事，找大人帮忙一点也不丢脸。</p>

      <section className="help-section" aria-labelledby="help-adults">
        <h2 id="help-adults">我信任的大人</h2>
        <AdultsForm initial={profile.trustedAdults} />
      </section>

      <section className="help-section" aria-labelledby="help-openers">
        <h2 id="help-openers">怎么开口</h2>
        <ul className="opener-list">
          {HELP.openers.map((opener) => (
            <li key={opener.situation} className="opener">
              <span className="opener-situation">{opener.situation}</span>
              <span className="opener-text">{opener.text}</span>
              <SpeakButton
                items={[{ text: opener.text, role: 'kid' }]}
                label={`听：${opener.situation}`}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="help-section help-emergency" aria-labelledby="help-emergency">
        <h2 id="help-emergency">紧急情况</h2>
        <p>有人伤害你，或者你觉得不安全，马上告诉身边的大人。</p>
        <p>下面的号码适用于中国大陆。在其他地方，可以请身边的大人帮你联系当地服务。</p>
        <ul className="emergency-list">
          {HELP.emergency.map((entry) => (
            <li key={entry.number}>
              <span className="emergency-number">{entry.number}</span>
              <span className="emergency-label">{entry.label}</span>
              <span className="emergency-note">{entry.note}</span>
            </li>
          ))}
        </ul>
        <p className="field-hint">{`号码核对于 ${HELP.verifiedAt}`}</p>
      </section>
    </section>
  );
}
