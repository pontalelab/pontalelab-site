import type { Fish } from '../types';
import { useFishVoice } from '../hooks/useFishVoice';
import { Icon } from './Icon';

// 紙吹雪（位置・色・タイミングは固定値で、描画ごとにばらつかないようにする）
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 53 + 7) % 100}%`,
  color: ['#FFC93C', '#FF6B3D', '#22C39A', '#1BA9E6', '#FF8FB1'][i % 5],
  delay: `${(i % 6) * 0.12}s`,
  duration: `${2.4 + (i % 4) * 0.5}s`,
  rotate: `${(i * 47) % 360}deg`,
}));

interface Props {
  fish: Fish;
  isNewDiscovery: boolean;
  newLetters: string[];
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function FoundScreen({ fish, isNewDiscovery, newLetters, onPlayAgain, onGoHome }: Props) {
  useFishVoice(fish);

  return (
    <div className={`screen found-screen ${fish.rare ? 'found-screen--rare' : ''}`}>
      <div className="found-burst" aria-hidden="true" />
      <div className="found-confetti" aria-hidden="true">
        {CONFETTI.map((c, i) => (
          <span
            key={i}
            style={{
              left: c.left,
              background: c.color,
              animationDelay: c.delay,
              animationDuration: c.duration,
              rotate: c.rotate,
            }}
          />
        ))}
      </div>

      <div className="found-content">
        {fish.rare && <p className="found-rare-label">レア しんかいぎょ</p>}
        <p className="found-heading">{isNewDiscovery ? 'はっけん！' : 'またみつけた！'}</p>
        <div className="found-stage">
          <img className="found-fish" data-shape={fish.shape} src={`${import.meta.env.BASE_URL}${fish.image}`} alt={fish.name} />
        </div>
        <div className="found-nameplate">
          {isNewDiscovery && <span className="found-ribbon">NEW</span>}
          <h2 className="found-fish-name" style={{ '--len': fish.name.length } as React.CSSProperties}>{fish.name}</h2>
        </div>
        <p className="found-message">
          {isNewDiscovery ? 'ずかんに なかまが ふえたよ' : 'もう いちど あえたね'}
        </p>
        {newLetters.length > 0 && (
          <div className="found-letters">
            <span className="found-letters-label">あたらしい ひらがな</span>
            <span className="found-letters-list">
              {newLetters.map((c, i) => (
                <span key={c} className="found-letter" style={{ animationDelay: `${0.5 + i * 0.12}s` }}>{c}</span>
              ))}
            </span>
          </div>
        )}
      </div>

      <div className="found-buttons">
        <button className="g-btn g-btn--coral g-btn--lg" onClick={onPlayAgain}>
          <Icon name="search" size={24} />
          つぎの さかなを さがす
        </button>
        <button className="g-btn g-btn--sea g-btn--lg" onClick={onGoHome}>
          <Icon name="home" size={24} />
          うみに もどる
        </button>
      </div>
    </div>
  );
}
