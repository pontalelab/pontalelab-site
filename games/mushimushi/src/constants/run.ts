// 1回のゲームは3ステージ（昼 → 夕方 → 夜）。それぞれの候補から1つ選ぶ
export const DAY_STAGES: readonly string[] = ['grass_day', 'pond_day']
export const EVENING_STAGES: readonly string[] = ['forest_evening', 'rice_evening']
export const NIGHT_STAGES: readonly string[] = ['night_field', 'forest_night']
export const CAPTURES_PER_STAGE = 3
