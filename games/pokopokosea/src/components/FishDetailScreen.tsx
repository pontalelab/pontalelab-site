import type { Fish } from '../types';
import { useFishVoice } from '../hooks/useFishVoice';
import { Icon } from './Icon';

interface Props {
  fish: Fish;
  onBack: () => void;
}

export function FishDetailScreen({ fish, onBack }: Props) {
  useFishVoice(fish);

  return (
    <div className="screen detail-screen">
      <header className="screen-header">
        <button className="icon-btn back-button" onClick={onBack} aria-label="もどる">
          <Icon name="back" size={26} />
        </button>
        <h2 className="screen-title">ずかん</h2>
      </header>

      <div className="detail-content">
        <article className="zukan-card">
          <div className={`zukan-tank ${fish.rare ? 'zukan-tank--deep' : ''}`}>
            {fish.rare && (
              <span className="zukan-rare">
                <Icon name="star" size={14} />
                レア
              </span>
            )}
            <img className="detail-fish" src={`${import.meta.env.BASE_URL}${fish.image}`} alt={fish.name} />
            <span className="zukan-stamp">
              <Icon name="check" size={18} />
              はっけん
            </span>
          </div>

          <div className="zukan-body">
            <p className="detail-display-name" style={{ '--len': fish.displayName.length } as React.CSSProperties}>{fish.displayName}</p>
            <p className="detail-name">{fish.name}</p>
            {fish.description && <p className="detail-description">{fish.description}</p>}
          </div>
        </article>
      </div>
    </div>
  );
}
