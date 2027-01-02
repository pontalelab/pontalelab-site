import { LOOK_HINT_DELAY_MS } from '../../../../constants/look'
import { SwipeHint } from '../SwipeHint/SwipeHint'
import styles from './LookHint.module.css'

/** 初めてのときだけ出す、「横へなぞると見回せる」の合図。一度見回したら、もう出ない */
export function LookHint() {
  return (
    <div className={styles.hint} style={{ animationDelay: `${LOOK_HINT_DELAY_MS}ms` }} aria-hidden="true">
      <SwipeHint side />
    </div>
  )
}
