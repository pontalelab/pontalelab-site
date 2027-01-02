import type { ScreenName } from '../../types/screen'
import { SCREENS } from '../../constants/screens'
import { useGameStore } from '../../stores/gameStore'
import { pickFirstStage } from '../../systems/stagePicker'
import styles from './HomeScreen.module.css'

interface Props {
  onNavigate: (screen: ScreenName) => boolean
}

export function HomeScreen({ onNavigate }: Props) {
  const setStage = useGameStore((s) => s.setStage)

  function startGame() {
    if (onNavigate(SCREENS.STAGE)) setStage(pickFirstStage())
  }

  return (
    <div
      className={styles.screen}
      style={{ backgroundImage: `url('${import.meta.env.BASE_URL}home_bg.png')` }}
    >
      <a
        href="../"
        aria-label="トップページへ戻る"
        style={{
          position: 'absolute',
          top: 12,
          left: 16,
          zIndex: 2,
          color: '#a0a09a',
          fontSize: '0.875rem',
          textDecoration: 'none',
        }}
      >
        ← もどる
      </a>
      <div className={styles.content}>
        <h1 className={styles.title}>むしたん</h1>
        <p className={styles.subtitle}>むしさがしの たんけんだ！</p>
      </div>
      <nav className={styles.nav}>
        <button className={styles.primaryBtn} onClick={startGame}>
          むしとりをはじめる
        </button>
        <button
          className={styles.secondaryBtn}
          onClick={() => onNavigate(SCREENS.ENCYCLOPEDIA_LIST)}
        >
          ずかんをみる
        </button>
      </nav>
      <span
        style={{
          position: 'absolute',
          bottom: 12,
          right: 16,
          zIndex: 2,
          color: '#a0a09a',
          fontSize: '0.7rem',
          letterSpacing: '0.05em',
        }}
      >
        v0.0.16
      </span>
    </div>
  )
}
