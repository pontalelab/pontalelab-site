interface Props {
  onStart: () => void;
}

/**
 * ゲームを開いたときの「タップして はじめる」。
 * ブラウザは画面を1回さわるまで音を出せないため、ここでタップしてもらい、ホームですぐ BGM を流す。
 * （タップ自体で BGM が始まる。音の再生は useBgm の pointerdown で行う）
 */
export function TapToStart({ onStart }: Props) {
  return (
    <button className="tap-to-start" onClick={onStart} aria-label="タップして はじめる">
      <span className="tap-to-start-panel">
        <img className="tap-to-start-sub" src={`${import.meta.env.BASE_URL}submarine.webp`} alt="" />
        <span className="tap-to-start-text">タップして はじめる</span>
        <span className="tap-to-start-hint">おとが でるよ</span>
      </span>
    </button>
  );
}
