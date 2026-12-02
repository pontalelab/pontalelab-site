import { useEffect, useState } from 'react';
import type { Fish, BubbleLetter, DifficultyLevel } from '../types';
import { useSoundEffect } from '../hooks/useSoundEffect';
import { Icon, STAGE_ICON } from './Icon';
import { playCorrect, playWrong } from '../hooks/sfx';

interface Props {
  fish: Fish;
  difficulty: DifficultyLevel;
  onFishFound: (fishId: string) => void;
  onQuit: () => void;
}

// ヒントなし・1文字ヒントのモードでも、同じマスで何度かまちがえたら
// そのマスだけヒントを出して、子どもが行き詰まらないようにする
const RESCUE_HINT_AFTER_MISSES = 2;

// 背景に浮かぶ小さな泡・光の粒（位置は固定値にして描画ごとに動かないようにする）
const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  size: 6 + ((i * 7) % 12),
  delay: `${(i * 0.9) % 7}s`,
  duration: `${7 + (i % 5) * 1.6}s`,
}));

// 泡の合計数の上限。名前の長いレア魚でも画面に収まるよう、ダミーの数をここで抑える
const MAX_BUBBLES = 12;
// これより泡が多いときは、泡を少し小さくして詰める
const DENSE_BUBBLES = 10;

// レア登場演出の長さ（ミリ秒）
// shadow: 大きな影が画面の手前を横切る → reveal: まどの中に魚がピントを合わせるように現れる
const RARE_SHADOW_MS = 2600;
const RARE_REVEAL_MS = 1100;
type IntroPhase = 'shadow' | 'reveal' | 'done';

// ダミーに使う文字。清音だけだと「濁点や小さい文字＝正解」と見抜けてしまうので、
// 名前にふくまれる種類の文字は、ダミーにも必ず混ぜる
const SEION = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'.split('');
const DAKUTEN = 'がぎぐげござじずぜぞだでどばびぶべぼぱぴぷぺぽ'.split('');
const SMALL = 'ぁぃぅぇぉゃゅょっ'.split('');

// 形が似ていて まちがえやすい文字のグループ（むずかしいモードのダミーに使う）
const SIMILAR_GROUPS: string[][] = [
  ['め', 'ぬ', 'あ', 'お'], ['ね', 'れ', 'わ'], ['さ', 'ち', 'き'], ['は', 'ほ', 'ま', 'け'],
  ['る', 'ろ', 'う', 'ら'], ['い', 'こ', 'り'], ['く', 'へ'], ['し', 'つ', 'も'],
  ['た', 'な', 'に'], ['ぬ', 'の'], ['ゆ', 'よ'], ['そ', 'て'], ['み', 'よ'], ['え', 'ん'],
];
// 濁点・小さい文字は、もとの文字や仲間の文字とまぎらわしい（ぐ／く、ば／ぱ、ょ／よ）
const VOICED_PAIRS: string[][] = [
  ['か', 'が'], ['き', 'ぎ'], ['く', 'ぐ'], ['け', 'げ'], ['こ', 'ご'],
  ['さ', 'ざ'], ['し', 'じ'], ['す', 'ず'], ['せ', 'ぜ'], ['そ', 'ぞ'],
  ['た', 'だ'], ['て', 'で'], ['と', 'ど'],
  ['は', 'ば', 'ぱ'], ['ひ', 'び', 'ぴ'], ['ふ', 'ぶ', 'ぷ'], ['へ', 'べ', 'ぺ'], ['ほ', 'ぼ', 'ぽ'],
  ['や', 'ゃ'], ['ゆ', 'ゅ'], ['よ', 'ょ'], ['つ', 'っ'],
  ['あ', 'ぁ'], ['い', 'ぃ'], ['う', 'ぅ'], ['え', 'ぇ'], ['お', 'ぉ'],
];

/** 名前の文字と見まちがえやすい文字の一覧（名前にない文字だけ） */
function similarCandidates(fishName: string): string[] {
  const nameChars = new Set(fishName.split(''));
  const result = new Set<string>();
  for (const c of nameChars) {
    for (const group of [...SIMILAR_GROUPS, ...VOICED_PAIRS]) {
      if (group.includes(c)) group.forEach(x => result.add(x));
    }
  }
  return [...result].filter(c => !nameChars.has(c));
}

function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function generateDummies(fishName: string, count: number, similarCount: number): string[] {
  if (count <= 0) return [];
  const nameChars = new Set(fishName.split(''));
  const notInName = (c: string) => !nameChars.has(c);
  const picked: string[] = [];
  const take = (pool: string[]) => {
    const c = shuffleArray(pool.filter(x => notInName(x) && !picked.includes(x)))[0];
    if (c && picked.length < count) picked.push(c);
  };

  // むずかしいモードでは、まず形の似た文字を入れる（め の答えに ぬ、ぐ の答えに く など）
  for (let i = 0; i < similarCount; i++) take(similarCandidates(fishName));

  // 名前に濁点・半濁点の文字があれば、ダミーにも1つ入れる（「ぐ」があるのに濁点がひとつだけ、を防ぐ）
  if (fishName.split('').some(c => DAKUTEN.includes(c))) take(DAKUTEN);
  // 名前に小さい文字（ゃゅょっ）があれば、ダミーにも1つ入れる
  if (fishName.split('').some(c => SMALL.includes(c))) take(SMALL);

  // のこりは すべての文字からランダムに
  const rest = shuffleArray([...SEION, ...DAKUTEN, ...SMALL].filter(c => notInName(c) && !picked.includes(c)));
  return [...picked, ...rest.slice(0, count - picked.length)];
}

function createBubbleLetters(fish: Fish, difficulty: DifficultyLevel): BubbleLetter[] {
  const nameLetters: BubbleLetter[] = fish.name.split('').map((letter, index) => ({
    id: `name-${index}`,
    letter,
    index,
    selected: false,
  }));

  const { dummyMin, dummyMax } = difficulty;
  const rolled = dummyMin === dummyMax
    ? dummyMin
    : dummyMin + Math.floor(Math.random() * (dummyMax - dummyMin + 1));
  const dummyCount = Math.max(0, Math.min(rolled, MAX_BUBBLES - fish.name.length));

  const dummyLetters: BubbleLetter[] = generateDummies(fish.name, dummyCount, difficulty.similarDummies).map((letter, i) => ({
    id: `dummy-${i}`,
    letter,
    index: -1,  // -1 は「正解ではない」を意味する。タップすると誤タップ扱いになる
    selected: false,
  }));

  return shuffleArray([...nameLetters, ...dummyLetters]);
}

export function PlayScreen({ fish, difficulty, onFishFound, onQuit }: Props) {
  const [bubbleLetters, setBubbleLetters] = useState<BubbleLetter[]>(
    () => createBubbleLetters(fish, difficulty),
  );
  const [selectedLetters, setSelectedLetters] = useState<string[]>([]);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [missCount, setMissCount] = useState(0);
  const [introPhase, setIntroPhase] = useState<IntroPhase>(fish.rare ? 'shadow' : 'done');

  useEffect(() => {
    if (!fish.rare) return;
    const t1 = setTimeout(() => setIntroPhase('reveal'), RARE_SHADOW_MS);
    const t2 = setTimeout(() => setIntroPhase('done'), RARE_SHADOW_MS + RARE_REVEAL_MS);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [fish.rare]);
  const playFoundSound = useSoundEffect(`${import.meta.env.BASE_URL}se-mitsuketa.wav`);

  const handleLetterTap = (tapped: BubbleLetter) => {
    if (tapped.selected || isSuccess || introPhase !== 'done') return;

    // 同じ文字が名前に2回ある（例：りゅうぐうのつかい の「う」）場合でも、
    // どちらの泡をタップしても正解になるよう、位置ではなく文字で判定する
    const nextIndex = selectedLetters.length;
    if (tapped.index < 0 || tapped.letter !== fish.name[nextIndex]) {
      playWrong();
      setWrongId(tapped.id);
      setMissCount(c => c + 1);
      setTimeout(() => setWrongId(null), 400);
      return;
    }

    const newSelected = [...selectedLetters, tapped.letter];
    playCorrect(nextIndex);
    setMissCount(0);
    setSelectedLetters(newSelected);
    setBubbleLetters(prev =>
      prev.map(b => b.id === tapped.id ? { ...b, selected: true } : b),
    );

    if (newSelected.length === fish.name.length) {
      setIsSuccess(true);
      playFoundSound();
      setTimeout(() => onFishFound(fish.id), 800);
    }
  };

  const showHint = (i: number) => {
    if (difficulty.hint === 'all') return true;
    if (difficulty.hint === 'first' && i === 0) return true;
    return i === selectedLetters.length && missCount >= RESCUE_HINT_AFTER_MISSES;
  };

  return (
    <div
      className={[
        'screen play-screen',
        `play-screen--${difficulty.theme}`,
        fish.rare ? 'play-screen--rare' : '',
        `intro-${introPhase}`,
      ].filter(Boolean).join(' ')}
    >
      <div className="sea-decor" aria-hidden="true">
        <div className="sea-rays" />
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="sea-particle"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>

      <button className="icon-btn play-back-button" onClick={onQuit} aria-label="ホームに もどる">
        <Icon name="back" size={26} />
      </button>

      <div className="stage-badge">
        <Icon name={STAGE_ICON[difficulty.theme]} size={20} className="stage-badge-icon" />
        {difficulty.name}
      </div>

      {fish.rare && (
        // 影が通りすぎるまでは場所だけ確保して隠し、reveal で key を変えて登場アニメを再生する
        <p className="rare-alert" key={introPhase === 'shadow' ? 'wait' : 'show'}>
          <Icon name="star" size={18} />
          レアな さかなが あらわれた！
          <Icon name="star" size={18} />
        </p>
      )}

      <h2 className="play-title">なんというさかな？</h2>

      <div className="fish-display">
        {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
          <span key={i} className="porthole-bolt" style={{ transform: `rotate(${i * 45}deg)` }} aria-hidden="true" />
        ))}
        {/* keyをselectedLetters.lengthにすることで、1文字正解するたびに
            要素を再マウントさせ、fishPulseアニメーションを毎回再生させる */}
        {introPhase === 'shadow' ? (
          <span className="porthole-unknown" aria-hidden="true">？</span>
        ) : (
        <img
          key={introPhase === 'reveal' ? 'reveal' : selectedLetters.length}
          className={`fish-emoji-large ${introPhase === 'reveal' ? 'fish-emoji-large--reveal' : 'fish-emoji-large--pulse'}`}
          data-shape={fish.shape}
          src={`${import.meta.env.BASE_URL}${fish.image}`}
          alt={fish.name}
        />
        )}
      </div>

      <div className="name-slots" style={{ '--n': fish.name.length } as React.CSSProperties}>
        {fish.name.split('').map((char, i) => (
          <span
            key={i}
            className={[
              'name-slot',
              selectedLetters[i] ? 'name-slot--filled' : 'name-slot--empty',
              !selectedLetters[i] && i === selectedLetters.length ? 'name-slot--current' : '',
            ].filter(Boolean).join(' ')}
          >
            {selectedLetters[i] ?? (showHint(i) && <span className="name-slot-hint">{char}</span>)}
          </span>
        ))}
      </div>

      <div className={`bubble-area ${bubbleLetters.length > DENSE_BUBBLES ? 'bubble-area--dense' : ''}`}>
        {bubbleLetters.map((bubble, i) => (
          <span
            key={bubble.id}
            className={['bubble-wrap', bubble.selected ? '' : 'bubble-wrap--float'].filter(Boolean).join(' ')}
            style={{
              animationDelay: `${(i % 5) * 0.3}s`,
              animationDuration: `${2.2 + (i % 3) * 0.4}s`,
            }}
          >
            <button
              className={[
                'bubble-button',
                bubble.selected ? 'bubble-button--selected' : '',
                wrongId === bubble.id ? 'bubble-button--wrong' : '',
              ].filter(Boolean).join(' ')}
              // 泡は ふわふわ動いているので、指が ふれた瞬間に反応させる
              // （離すときに泡がずれていると、ふつうのクリックでは受けつけられないため）
              onPointerDown={e => {
                if (e.button !== 0) return;
                e.preventDefault();
                handleLetterTap(bubble);
              }}
              // キーボード操作（Enter / スペース）のときだけ onClick で反応する（タップとの二重反応をふせぐ）
              onClick={e => { if (e.detail === 0) handleLetterTap(bubble); }}
              disabled={bubble.selected}
            >
              {bubble.letter}
            </button>
          </span>
        ))}
      </div>

      {introPhase === 'shadow' && (
        <div className="rare-intro" aria-live="polite">
          <img
            className="rare-shadow"
            data-shape={fish.shape}
            src={`${import.meta.env.BASE_URL}${fish.image}`}
            alt=""
          />
          <p className="rare-intro-text">おおきな かげが…！</p>
        </div>
      )}

      {isSuccess && (
        <div className="success-overlay">
          <span className="success-text">みつけた！</span>
        </div>
      )}
    </div>
  );
}
