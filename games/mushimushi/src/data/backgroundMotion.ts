/** 背景の動きの強さ。ここに名前がある背景だけが動く（下地は tools/mushitan-bg/make_masks.py で作る）。0 なら、その動きはなし */
export type MotionSettings = {
  /** 水面のゆれ */
  water: number
  /** 水面のきらめき */
  glint: number
  /** きらめく水面の明るさの下限（0〜1）。暗い場面では下げる */
  glintFrom: number
  /** ときどき広がる波の輪 */
  ripple: number
  /** 葉と草の、風でのゆれ */
  sway: number
  /** 草の上を風が渡る、明るい波 */
  breeze: number
  /** 地面を流れる雲の影（夜は 0。下地の同じ色を星に使うため） */
  cloudShadow: number
  /** 星のまたたき（夜だけ） */
  stars: number
  /** 地面の近くにただよう、うすい霧 */
  mist: number
  /** 光のすじの強さ、出どころ（絵の左上が 0,0、右下が 1,1）、色 */
  rays: number
  raysFrom: [number, number]
  raysColor: [number, number, number]
}

const still: MotionSettings = {
  water: 0, glint: 0, glintFrom: 0.45, ripple: 0, sway: 1, breeze: 0, cloudShadow: 0, stars: 0, mist: 0,
  rays: 0, raysFrom: [0, 0], raysColor: [0, 0, 0],
}

export const backgroundMotion: Record<string, MotionSettings> = {
  grass_day: { ...still, sway: 1.15, breeze: 1, cloudShadow: 1.3 },
  pond_day: { ...still, water: 1, glint: 1, ripple: 1, cloudShadow: 1 },
  forest_evening: { ...still, rays: 1, raysFrom: [0.29, 0.43], raysColor: [1, 0.72, 0.3] },
  rice_evening: { ...still, sway: 1.1, breeze: 1.3, cloudShadow: 0.6, rays: 0.45, raysFrom: [0.343, 0.463], raysColor: [1, 0.74, 0.4] },
  waterside_night: { ...still, water: 1.15, glint: 0.8, glintFrom: 0.2, stars: 1, mist: 0.5 },
  night_field: { ...still, sway: 0.8, stars: 1, mist: 1, rays: 0.55, raysFrom: [0.303, 0.15], raysColor: [0.45, 0.68, 1] },
}
