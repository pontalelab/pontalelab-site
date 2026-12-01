import { useState } from 'react';
import type { Fish } from '../types';
import { FISH_MASTER } from '../data/fishMaster';
import { getCurrentSeaLevel } from '../hooks/useGameState';
import { SwimmingFish } from './SwimmingFish';
import { Submarine } from './Submarine';
import { Icon } from './Icon';

interface Props {
  discoveredFishIds: string[];
  onStartPlay: () => void;
  onFishClick: (fish: Fish) => void;
  onOpenZukan: () => void;
  onReset: () => void;
}

const SEA_STYLES: Record<string, { bg: string; image: string; label: string }> = {
  sand:    { bg: '#C8E6F5', image: `${import.meta.env.BASE_URL}bg-sand.png`,    label: 'すなはまのうみ' },
  seaweed: { bg: '#68C777', image: `${import.meta.env.BASE_URL}bg-seaweed.png`, label: 'わかめのうみ' },
  coral:   { bg: '#29B5E8', image: `${import.meta.env.BASE_URL}bg-coral.png`,   label: 'さんごのうみ' },
};

export function HomeScreen({ discoveredFishIds, onStartPlay, onFishClick, onOpenZukan, onReset }: Props) {
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const seaLevel = getCurrentSeaLevel(discoveredFishIds.length);
  const seaStyle = SEA_STYLES[seaLevel.background] ?? SEA_STYLES.sand;
  const discoveredFish = FISH_MASTER.filter(f => discoveredFishIds.includes(f.id));

  const handleResetConfirm = () => {
    setShowResetConfirm(false);
    onReset();
  };

  return (
    <div
      className="screen home-screen"
      style={{
        backgroundColor: seaStyle.bg,
        backgroundImage: `url(${seaStyle.image})`,
      }}
    >
      <header className="home-hud">
        <button
          className="icon-btn settings-button"
          onClick={() => setShowResetConfirm(true)}
          aria-label="せってい"
        >
          <Icon name="gear" size={24} />
        </button>

        <h1 className="logo" aria-label="おさかなひらがな">
          <span className="logo-line logo-line--1">おさかな</span>
          <span className="logo-line logo-line--2">ひらがな</span>
        </h1>

        <div className="collection-pill" aria-label={`${discoveredFishIds.length} / ${FISH_MASTER.length} しゅるい みつけた`}>
          <span className="collection-icon"><Icon name="fish" size={22} /></span>
          <span className="collection-count">
            <span className="count-num">{discoveredFishIds.length}</span>
            <span className="count-total">/{FISH_MASTER.length}</span>
          </span>
          <span className="collection-bar">
            <span
              className="collection-bar-fill"
              style={{ width: `${(discoveredFishIds.length / FISH_MASTER.length) * 100}%` }}
            />
          </span>
        </div>
        <p className="sea-chip">{seaStyle.label}</p>
      </header>

      <div className="sea-area">
        <Submarine />
        {discoveredFish.length === 0 ? (
          <div className="empty-sea">
            <p className="empty-message">うみは まだ からっぽ。<br />さかなを さがしに いこう！</p>
          </div>
        ) : (
          discoveredFish.map(fish => (
            <SwimmingFish key={fish.id} fish={fish} onClick={() => onFishClick(fish)} />
          ))
        )}
      </div>

      <footer className="home-footer">
        <button className="g-btn g-btn--sea g-btn--xl zukan-button" onClick={onOpenZukan} aria-label="ずかんを みる">
          <Icon name="book" size={30} />
          <span className="zukan-button-label">ずかん</span>
        </button>
        <button className="g-btn g-btn--coral g-btn--xl start-button" onClick={onStartPlay}>
          <Icon name="search" size={28} />
          さかなを さがす
        </button>
      </footer>

      <span className="version-label">v0.0.1</span>

      {showResetConfirm && (
        <div className="reset-overlay" onClick={() => setShowResetConfirm(false)}>
          <div className="reset-dialog" onClick={e => e.stopPropagation()}>
            <span className="reset-dialog-icon"><Icon name="warning" size={34} /></span>
            <p className="reset-dialog-title">データを けす</p>
            <p className="reset-dialog-text">ぜんぶ けしますか？</p>
            <p className="reset-dialog-sub">みつけた さかなも きえます</p>
            <div className="reset-dialog-buttons">
              <button
                className="g-btn g-btn--white reset-cancel-btn"
                onClick={() => setShowResetConfirm(false)}
              >
                いいえ
              </button>
              <button
                className="g-btn g-btn--red reset-confirm-btn"
                onClick={handleResetConfirm}
              >
                けす
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
