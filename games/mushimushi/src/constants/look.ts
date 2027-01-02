/**
 * 見回す遊びの数字。遊んだ結果を見て、ここだけで調整できる
 */

/** これより動いたら見回す。動かなければタップ（px） */
export const TAP_SLOP_PX = 10
/** 動かさずにこれだけ押し続けたら、離さなくても網を振る */
export const HOLD_MS = 400
/** 離したあと、すべって止まるまでの長さの目安 */
export const GLIDE_MS = 300
/** はしを越えて引っぱれる長さ（px）と、戻る時間。引っぱっても絵が切れないよう、絵の左右をこの分だけ残しておく */
export const OVER_PULL_PX = 24
export const SPRING_MS = 320

/** 手前の草が、景色より速く動く割合（奥行きを出す） */
export const FRONT_SPEED = 1.15

/** 始まってから最初の虫まで */
export const FIRST_SPAWN_MS = 1000
/** 1画面ぶんの広さに、虫が1匹出る間隔。広く見回せるほど短くする */
export const SPAWN_INTERVAL_MS = 9000
/** 見えている所に虫がいない時間がこれを超えたら、次は見えている所に出す */
export const EMPTY_VIEW_MS = 3000
/** とまる虫・ゆれる虫・横切る虫が消えるまで */
export const DESPAWN_AFTER_MS = 20000
/** 飛ぶ虫が、見えている間に飛び続ける長さ */
export const FLYER_LIFE_MS = 25000
/** 画面に入ってから、最低でも残す時間 */
export const MIN_SEEN_MS = 5000
/** 同時にいる虫の数。見えている所に1匹もいないときだけ、上限を少し越えてよい */
export const MAX_ACTIVE_BUGS = 6
export const MAX_ACTIVE_BUGS_EMPTY = 8

/** 見えていない側の草がゆれる合図の間隔 */
export const RUSTLE_EVERY_MS = 6000
/** 横へなぞる合図を見せるまで */
export const LOOK_HINT_DELAY_MS = 2600
