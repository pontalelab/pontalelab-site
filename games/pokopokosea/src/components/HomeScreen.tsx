import { useEffect, useState } from 'react';
import { HOME_BACKGROUNDS, isImageReady, preloadImage } from '../utils/preload';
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
  /** 深海魚を捕まえて戻ってきた直後だけ true。背景を深海にする */
  deepSea: boolean;
  onReset: () => void;
}

const SEA_STYLES: Record<string, { bg: string; image: string; label: string }> = {
  sand:    { bg: '#C8E6F5', image: HOME_BACKGROUNDS.sand,    label: 'すなはまのうみ' },
  seaweed: { bg: '#68C777', image: HOME_BACKGROUNDS.seaweed, label: 'わかめのうみ' },
  coral:   { bg: '#29B5E8', image: HOME_BACKGROUNDS.coral,   label: 'さんごのうみ' },
};

// 深海の背景に ただよう 光るプランクトン（位置・時間は固定値）
const DEEP_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 41 + 7) % 100}%`,
  size: 4 + ((i * 5) % 9),
  delay: `${(i * 0.7) % 9}s`,
  duration: `${9 + (i % 5) * 1.8}s`,
}));

export function HomeScreen({ discoveredFishIds, deepSea, onStartPlay, onFishClick, onOpenZukan, onReset }: Props) {
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const seaLevel = getCurrentSeaLevel(discoveredFishIds.length);
  const seaStyle = SEA_STYLES[seaLevel.background] ?? SEA_STYLES.sand;
  const discoveredFish = FISH_MASTER.filter(f => discoveredFishIds.includes(f.id));

  // 背景画像：準備済みならすぐ表示。まだなら海の色を先に出しておき、読みこめたら ふわっと出す
  const bgImage = deepSea ? HOME_BACKGROUNDS.deep : seaStyle.image;
  const [bgReady, setBgReady] = useState(() => isImageReady(bgImage));
  useEffect(() => {
    if (isImageReady(bgImage)) { setBgReady(true); return; }
    setBgReady(false);
    let alive = true;
    void preloadImage(bgImage, 'high').then(() => { if (alive) setBgReady(true); });
    return () => { alive = false; };
  }, [bgImage]);

  // 魚と潜水艦の画像は、背景が出てから読みはじめる（同時に読むと回線を取りあって背景が遅れるため）。
  // 背景がなかなか読めないときも、2.5秒たったら出す
  const [showLife, setShowLife] = useState(bgReady);
  useEffect(() => {
    if (bgReady) { setShowLife(true); return; }
    const t = setTimeout(() => setShowLife(true), 2500);
    return () => clearTimeout(t);
  }, [bgReady]);

  const handleResetConfirm = () => {
    setShowResetConfirm(false);
    onReset();
  };

  return (
    <div
      className={`screen home-screen ${deepSea ? 'home-screen--deep' : ''}`}
      style={deepSea ? undefined : { backgroundColor: seaStyle.bg }}
    >
      <div
        className={`home-bg ${bgReady ? 'home-bg--ready' : ''} ${deepSea ? 'home-bg--deep' : ''}`}
        style={{ backgroundImage: `url(${bgImage})` }}
        aria-hidden="true"
      />
      {deepSea && (
        <div className="home-deep-decor" aria-hidden="true">
          {DEEP_PARTICLES.map((p, i) => (
            <span
              key={i}
              className="home-deep-particle"
              style={{ left: p.left, width: p.size, height: p.size, animationDelay: p.delay, animationDuration: p.duration }}
            />
          ))}
        </div>
      )}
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
        <p className="sea-chip">{deepSea ? 'しんかいの うみ' : seaStyle.label}</p>
      </header>

      <div className="sea-area">
        {showLife && <Submarine />}
        {discoveredFish.length === 0 ? (
          <div className="empty-sea">
            <p className="empty-message">うみは まだ からっぽ。<br />さかなを さがしに いこう！</p>
          </div>
        ) : (
          showLife && discoveredFish.map(fish => (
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

      <span className="version-label">v0.1.1</span>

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
