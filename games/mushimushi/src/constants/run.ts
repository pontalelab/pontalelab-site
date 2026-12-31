// 1回のゲームは3ステージ。最初の2つは決まっていて、3つ目は夜のステージから選ぶ
export const FIXED_STAGES: readonly string[] = ['grass_day', 'forest_evening']
export const NIGHT_STAGES: readonly string[] = ['night_field', 'forest_night']
export const CAPTURES_PER_STAGE = 3
