/** 背景の動きの強さ。ここに名前がある背景だけが動く（下地は tools/mushitan-bg/make_masks.py で作る） */
export type MotionSettings = {
  /** 水面のゆれ */
  water: number
  /** 水面のきらめき */
  glint: number
  /** ときどき広がる波の輪 */
  ripple: number
  /** 葉と草の、風でのゆれ */
  sway: number
  /** 地面を流れる雲の影 */
  cloudShadow: number
}

export const backgroundMotion: Record<string, MotionSettings> = {
  pond_day: { water: 1, glint: 1, ripple: 1, sway: 1, cloudShadow: 1 },
}
