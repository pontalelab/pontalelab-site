import { useState } from 'react';

// スクリューから出る泡（位置と時間は固定値。潜水艦が向きを変えると一緒に反転する）
const BUBBLES = [0, 1, 2, 3, 4].map(i => ({
  delay: `${i * 0.45}s`,
  size: 6 + (i % 3) * 3,
  top: `${52 + (i % 2) * 8}%`,
}));

/**
 * ホーム画面をゆっくり行き来する探検潜水艦「サブスター号」。
 * 見つけた魚とは関係なく、いつも泳いでいる。タップすると ぴょんと はねて泡を出す。
 */
export function Submarine() {
  const [hop, setHop] = useState(false);

  return (
    <div className="sub-wrapper" aria-hidden="false">
      <button
        className={['submarine', hop ? 'submarine--hop' : ''].filter(Boolean).join(' ')}
        onClick={() => setHop(true)}
        onAnimationEnd={e => { if (e.animationName === 'subHop') setHop(false); }}
        aria-label="たんけん せんすいかん"
      >
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            className="sub-bubble"
            style={{ animationDelay: b.delay, width: b.size, height: b.size, top: b.top }}
          />
        ))}
        <img className="submarine-img" src={`${import.meta.env.BASE_URL}submarine.webp`} alt="" />
      </button>
    </div>
  );
}
