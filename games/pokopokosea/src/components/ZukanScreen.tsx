import type { Fish } from '../types';
import { FISH_MASTER } from '../data/fishMaster';
import { Icon } from './Icon';

interface Props {
  discoveredFishIds: string[];
  onFishClick: (fish: Fish) => void;
  onBack: () => void;
}

/**
 * 図鑑の一覧。見つけた魚は絵と名前、まだの魚は黒いかげと「？？？」で並べる。
 * 「あと何匹」が見えることで、集めたい気持ちを引き出す。
 */
export function ZukanScreen({ discoveredFishIds, onFishClick, onBack }: Props) {
  const normal = FISH_MASTER.filter(f => !f.rare);
  const rare = FISH_MASTER.filter(f => f.rare);
  const count = (list: Fish[]) => list.filter(f => discoveredFishIds.includes(f.id)).length;

  return (
    <div className="screen zukan-screen">
      <header className="screen-header">
        <button className="icon-btn back-button" onClick={onBack} aria-label="もどる">
          <Icon name="back" size={26} />
        </button>
        <h2 className="screen-title">ずかん</h2>
      </header>

      <div className="zukan-scroll">
        <ZukanSection
          title="うみの さかな"
          list={normal}
          found={count(normal)}
          discoveredFishIds={discoveredFishIds}
          onFishClick={onFishClick}
        />
        <ZukanSection
          title="レア しんかいぎょ"
          rare
          list={rare}
          found={count(rare)}
          discoveredFishIds={discoveredFishIds}
          onFishClick={onFishClick}
        />
        {count(rare) < rare.length && (
          <p className="zukan-tip">レアな さかなは「しんかいチャレンジ」で あえるよ</p>
        )}
      </div>
    </div>
  );
}

interface SectionProps {
  title: string;
  rare?: boolean;
  list: Fish[];
  found: number;
  discoveredFishIds: string[];
  onFishClick: (fish: Fish) => void;
}

function ZukanSection({ title, rare, list, found, discoveredFishIds, onFishClick }: SectionProps) {
  const complete = found === list.length;
  return (
    <section className={`zukan-section ${rare ? 'zukan-section--rare' : ''}`}>
      <div className="zukan-section-head">
        <h3 className="zukan-section-title">
          {rare && <Icon name="star" size={18} />}
          {title}
        </h3>
        <span className={`zukan-count ${complete ? 'zukan-count--complete' : ''}`}>
          {complete ? 'コンプリート！' : `${found} / ${list.length}`}
        </span>
      </div>

      <div className="zukan-grid">
        {list.map(fish => {
          const isFound = discoveredFishIds.includes(fish.id);
          return isFound ? (
            <button
              key={fish.id}
              className="zukan-cell zukan-cell--found"
              onClick={() => onFishClick(fish)}
              aria-label={`${fish.name}を みる`}
            >
              <span className="zukan-cell-window">
                <img src={`${import.meta.env.BASE_URL}${fish.image}`} alt="" data-shape={fish.shape} />
              </span>
              <span className="zukan-cell-name" style={{ '--len': fish.name.length } as React.CSSProperties}>
                {fish.name}
              </span>
            </button>
          ) : (
            <div key={fish.id} className="zukan-cell zukan-cell--unknown" aria-label="まだ みつけていない さかな">
              <span className="zukan-cell-window">
                <img src={`${import.meta.env.BASE_URL}${fish.image}`} alt="" data-shape={fish.shape} />
              </span>
              <span className="zukan-cell-name">？？？</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
