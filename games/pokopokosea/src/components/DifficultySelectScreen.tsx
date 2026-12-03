import { DIFFICULTY_MASTER } from '../data/difficultyMaster';
import type { DifficultyLevel, HintMode } from '../types';
import { Icon, STAGE_ICON } from './Icon';

const HINT_LABEL: Record<HintMode, string> = {
  all: 'ヒント ぜんぶ',
  first: 'ヒント さいしょの 1もじ',
  none: 'ヒント なし',
};

interface Props {
  currentDifficultyId: number;
  onSelect: (difficulty: DifficultyLevel) => void;
  onBack: () => void;
}

export function DifficultySelectScreen({ currentDifficultyId, onSelect, onBack }: Props) {
  return (
    <div className="screen difficulty-screen">
      <header className="screen-header">
        <button className="icon-btn back-button" onClick={onBack} aria-label="もどる">
          <Icon name="back" size={26} />
        </button>
        <h2 className="screen-title">どの うみに いく？</h2>
      </header>

      <div className="difficulty-list">
        {DIFFICULTY_MASTER.map(d => {
          const isActive = d.id === currentDifficultyId;
          return (
            <button
              key={d.id}
              className={`difficulty-card difficulty-card--${d.theme} ${isActive ? 'difficulty-card--active' : ''}`}
              onClick={() => onSelect(d)}
            >
              <span className="difficulty-medal">
                <Icon name={STAGE_ICON[d.theme]} size={34} />
              </span>
              <div className="difficulty-card-info">
                <p className="difficulty-card-name">{d.name}</p>
                <span className="difficulty-stars" aria-label={`むずかしさ ${d.id}`}>
                  {[1, 2, 3].map(n => (
                    <Icon key={n} name="star" size={18} className={n <= d.id ? 'star-on' : 'star-off'} />
                  ))}
                </span>
                <span className="difficulty-card-meta">
                  <span className="difficulty-card-hint">{HINT_LABEL[d.hint]}</span>
                  {d.rareChance > 0 && <span className="difficulty-card-rare">レアな さかなも</span>}
                  <span className="difficulty-card-age">{d.targetAge}</span>
                </span>
              </div>
              {isActive && <span className="difficulty-card-badge">ぜんかい</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
