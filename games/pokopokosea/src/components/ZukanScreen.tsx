import { useState } from 'react';
import type { Fish } from '../types';
import { FISH_MASTER } from '../data/fishMaster';
import { Icon } from './Icon';
import { GOJUON, DAKUTEN_TABLE, SMALL_TABLE, OBTAINABLE_LETTERS, lettersOf } from '../utils/hiragana';

type ZukanTab = 'fish' | 'hiragana';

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
  const [tab, setTab] = useState<ZukanTab>('fish');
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

      <div className="zukan-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'fish'}
          className={`zukan-tab ${tab === 'fish' ? 'zukan-tab--active' : ''}`}
          onClick={() => setTab('fish')}
        >
          <Icon name="fish" size={20} />
          さかな
        </button>
        <button
          role="tab"
          aria-selected={tab === 'hiragana'}
          className={`zukan-tab ${tab === 'hiragana' ? 'zukan-tab--active' : ''}`}
          onClick={() => setTab('hiragana')}
        >
          <span className="zukan-tab-glyph">あ</span>
          ひらがな
        </button>
      </div>

      {tab === 'hiragana' ? (
        <HiraganaZukan discoveredFishIds={discoveredFishIds} />
      ) : (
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
      )}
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

/**
 * ひらがな図鑑。見つけた魚の名前に入っている文字が、五十音表に うまっていく。
 * うまった文字をタップすると、その文字が入っている魚が見られる。
 */
function HiraganaZukan({ discoveredFishIds }: { discoveredFishIds: string[] }) {
  const collected = lettersOf(discoveredFishIds);
  const [picked, setPicked] = useState<string | null>(null);
  const got = [...OBTAINABLE_LETTERS].filter(c => collected.has(c)).length;
  const total = OBTAINABLE_LETTERS.size;
  const pickedFish = picked
    ? FISH_MASTER.filter(f => discoveredFishIds.includes(f.id) && f.name.includes(picked))
    : [];

  const table = (rows: string[][]) => (
    <div className="kana-grid">
      {rows.flatMap((row, r) =>
        row.map((c, i) => {
          if (!c) return <span key={`${r}-${i}`} className="kana-cell kana-cell--blank" />;
          if (collected.has(c)) {
            return (
              <button
                key={c}
                className={`kana-cell kana-cell--got ${picked === c ? 'kana-cell--picked' : ''}`}
                onClick={() => setPicked(picked === c ? null : c)}
                aria-label={`${c} の さかなを みる`}
              >
                {c}
              </button>
            );
          }
          return (
            <span
              key={c}
              className={`kana-cell ${OBTAINABLE_LETTERS.has(c) ? 'kana-cell--todo' : 'kana-cell--none'}`}
              aria-label={OBTAINABLE_LETTERS.has(c) ? `${c} まだ` : `${c} まだ でてこない`}
            >
              {c}
            </span>
          );
        }),
      )}
    </div>
  );

  return (
    <>
    <div className={`zukan-scroll ${picked ? 'zukan-scroll--sheet' : ''}`}>
      <section className="zukan-section kana-section">
        <div className="zukan-section-head">
          <h3 className="zukan-section-title">あつめた ひらがな</h3>
          <span className={`zukan-count ${got === total ? 'zukan-count--complete' : ''}`}>
            {got === total ? 'コンプリート！' : `${got} / ${total}`}
          </span>
        </div>
        <div className="kana-meter" aria-hidden="true">
          <span className="kana-meter-fill" style={{ width: `${(got / total) * 100}%` }} />
        </div>
        <p className="kana-legend">
          <span className="kana-legend-item"><span className="kana-dot kana-dot--got" />あつめた</span>
          <span className="kana-legend-item"><span className="kana-dot kana-dot--todo" />これから</span>
          <span className="kana-legend-item"><span className="kana-dot kana-dot--none" />まだ でてこない</span>
        </p>
      </section>


      <section className="zukan-section kana-section">
        <h3 className="kana-table-title">ひらがな</h3>
        {table(GOJUON)}
      </section>
      <section className="zukan-section kana-section">
        <h3 className="kana-table-title">てんてん・まる</h3>
        {table(DAKUTEN_TABLE)}
      </section>
      <section className="zukan-section kana-section">
        <h3 className="kana-table-title">ちいさい もじ</h3>
        {table(SMALL_TABLE)}
      </section>
    </div>
      {picked && (
        <section className="kana-picked" aria-live="polite">
          <button className="kana-picked-close" onClick={() => setPicked(null)} aria-label="とじる">×</button>
          <span className="kana-picked-letter">{picked}</span>
          <div className="kana-picked-body">
            <p className="kana-picked-title">「{picked}」が はいっている さかな</p>
            <div className="kana-picked-fish">
              {pickedFish.map(f => (
                <span key={f.id} className="kana-picked-item">
                  <img src={`${import.meta.env.BASE_URL}${f.image}`} alt="" />
                  <span>
                    {f.name.split('').map((ch, i) => (
                      <b key={i} className={ch === picked ? 'kana-hit' : undefined}>{ch}</b>
                    ))}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
