import styles from './SwipeHint.module.css'

/** 「なぞってね」を、文字を使わずに伝える指の動き。ふつうは下へ、side なら左へ */
export function SwipeHint({ side = false }: { side?: boolean }) {
  return (
    <div className={`${styles.hint} ${side ? styles.side : ''}`} aria-hidden="true">
      <span className={styles.trail} />
      <div className={styles.finger}>
        <span className={styles.ripple} />
        <svg className={styles.hand} viewBox="0 0 64 80" width="52" height="65">
          <defs>
            <linearGradient id="swipe-hand" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.6" stopColor="#fff6e6" />
              <stop offset="1" stopColor="#f0d9b5" />
            </linearGradient>
          </defs>
          {/* 人さし指をのばした手。指先は (23, 4) */}
          <path
            d="M23 3 C27.4 3 30 6.2 30 10.4 L30 32 C31 29.4 33.4 28.2 35.8 28.6 C38.6 29 40.2 31 40.4 33.6 C41.6 31.6 44 30.8 46.2 31.4 C48.8 32 50.2 34 50.4 36.6 C51.6 35.2 53.8 34.8 55.6 35.6 C58 36.6 59 38.8 59 41.4 L59 54 C59 67 51.4 76 38.6 76 C29.4 76 24 72.4 19.6 65.6 L7.6 47.6 C5.8 44.8 6.4 41.6 8.8 40 C11.2 38.4 14 39 16 41.4 L16 10.4 C16 6.2 18.6 3 23 3 Z"
            fill="url(#swipe-hand)" stroke="#4a3520" strokeWidth="2.6" strokeLinejoin="round"
          />
          <path d="M30 31 L30 45 M40.4 34 L40.4 46 M50.4 37 L50.4 47" stroke="#4a3520" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M19.6 10.6 C19.6 7.8 21 6.6 23 6.6 C25 6.6 26.4 7.8 26.4 10.6 C26.4 12.6 19.6 12.6 19.6 10.6 Z" fill="#ffd9c4" />
        </svg>
      </div>
    </div>
  )
}
