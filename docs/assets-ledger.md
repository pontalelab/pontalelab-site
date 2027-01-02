# 素材台帳

- 状態：**施行中**（2026-12-08 オーナー承認） ／ 最終更新：2026-12-26（Claude。保管中のゲーム6本を追加）
- 決まり：方針「技術・素材」（`docs/policies/tech.md`）

サイトとゲームで使っている素材の、出どころと利用条件の一覧です。
**「要確認」「出どころ不明」の行は、調べがつき次第うめます。**

## 音（BGM・効果音・声）

| 使っている場所 | 素材名・ファイル | 作者・提供元 | 取得元URL | 取得日 | ライセンス・利用条件 | 加工 | クレジット | 状態 |
|---|---|---|---|---|---|---|---|---|
| けんけんちず BGM | 「Funky droll street」 `games/kenkenchizu/public/bgm/theme.dat` | 蒲鉾さちこ／DOVA-SYNDROME（現 OpenTracks） | https://dova-s.jp/ | 不明 | 商用利用可・クレジット任意・大幅な改変や再配布は禁止（`games/kenkenchizu/README.md`） | 変換・難読化して配信 | 任意（利用規約に記載済み） | 確認済み。最新の規約は要確認 |
| むしたん BGM（3曲） | `grass_day`・`forest_evening`・`night_field`（`games/mushimushi/public/bgm/*.dat`） | 株式会社VSQ／VSQ plus+ | https://vsq.co.jp/plus/ | 不明 | ゲームでの商用利用可・クレジット任意・単体での配布や再配信は禁止（`games/mushimushi/README.md`） | 変換・難読化して配信 | 任意（利用規約に記載済み） | 確認済み。曲名・取得日は要確認 |
| アゲハのそら BGM | `games/agehanosora/bgm.dat`（約64秒） | **出どころ不明** | — | 2026-11-18 以前 | **要確認** | 変換・難読化して配信 | 要確認 | **出どころ不明**（オーナー判断：使い続けて調べる） |
| おさかなひらがな BGM | `games/pokopokosea/public/bgm.dat`（約62秒） | **要確認**（元の mp3 に「Logic Pro 12.0.1」で書き出した記録あり） | — | 2026-06-20 以前 | **要確認** | 変換・難読化して配信 | 要確認 | **出どころ不明**（オーナー判断：使い続けて調べる） |
| おさかなひらがな 声（6つ） | `voice-aji.wav`・`voice-fugu.wav`・`voice-hirame.wav`・`voice-iwashi.wav`・`voice-saba.wav`・`voice-tai.wav` | VOICEVOX・ずんだもん（オーナー確認 2026-12-08） | ずんだもん 音源利用規約：https://www.zunko.jp/con_ongen_kiyaku.html ／ VOICEVOX：https://voicevox.hiroshiba.jp/ | 2026-06-20 以前 | VOICEVOX・ずんだもん音源。商用・非商用ともに利用可能。ただし「**VOICEVOX:ずんだもん**」のクレジット表記が必須。音源共通規約の禁止事項を遵守する。2026-12-08 公式規約確認（確認者：ChatGPT。Claude は規約ページを直接は未確認） | 24kHz・モノラルの wav。2026-12-03 に音量を上げる加工 | **必須：「VOICEVOX:ずんだもん」**（2026-12-08 利用規約の素材一覧に追加） | 確認済み |
| おさかなひらがな「みつけた」の声 | `se-mitsuketa.wav` | VOICEVOX・ずんだもん（オーナー確認 2026-12-10） | ずんだもん 音源利用規約：https://www.zunko.jp/con_ongen_kiyaku.html ／ VOICEVOX：https://voicevox.hiroshiba.jp/ | 2026-06-20 以前 | 魚の声（6つ）と同じ（「VOICEVOX:ずんだもん」のクレジット表記が必須） | 24kHz・モノラルの wav。2026-12-03 に音量を上げる加工 | **必須：「VOICEVOX:ずんだもん」**（利用規約の「音声（おさかなひらがな）」の表記でカバー済み） | 確認済み |
| おとのえほん 曲のなぞり書き | 元の MIDI ファイル：`tools/otonoehon-build/midi-source/bunbunbun.mid`・`shabondama.mid`（2026-09-07 にリポジトリへ追加）。ゲームでは、ここから取り出した冒頭メロディの音の高さと長さを `games/otonoehon/index.html` に数値で記載（MIDI ファイル自体は配信していない） | 曲：ボヘミア民謡（ぶんぶんぶん）、中山晋平 作曲（シャボン玉）。**MIDI ファイルの作成者（編曲・打ち込み）は不明**（`shabondama.mid` の著作権欄は「Copyright(C) by ?」で空欄のまま。`bunbunbun.mid` は記載なし） | MIDI の入手先：**要確認** | 2026-09-07 以前 | 曲（原曲）の著作権は保護期間が切れていると考えられる（専門家の確認ではない）。**MIDI ファイル（編曲・打ち込み）の利用条件は要確認**。原曲と MIDI の権利は分けて扱う | メロディだけ抽出・1オクターブ下げ（シャボン玉） | MIDI の作成者が分かるまで判断できない | 要確認（MIDI の入手先） |
| おとのえほん・まぜまぜ研究室・あみあみうみ の効果音 | コード（Web Audio API・Tone.js）で合成 | 自作（コード） | — | — | Tone.js：MIT ライセンス | — | 不要 | コードの外部由来は未確認 |
| にょろにょろチンアナゴ BGM | 「In My Dreams」（ループ版）`games/chinanago/bgm.dat`（約176秒） | Kei Morimoto／OpenTracks（旧 DOVA-SYNDROME） | https://opentracks.com/bgm/detail/17366 | 2026-12-13（オーナーが提供） | OpenTracks 音源利用ライセンス：背景音楽として商用利用可・クレジット任意・加工可。音源のまま容易に取り出せる状態での利用と配布は禁止。2026-12-13 Claude がライセンスページを確認 | AAC に変換・難読化して配信（`tools/chinanago-build/make-bgm.py`） | 任意（利用規約に記載） | 確認済み |
| アメンボレース BGM | 「Obtain」`games/amenbo/bgm.dat`（約89秒のループ曲） | RockCapers／OpenTracks（旧 DOVA-SYNDROME） | https://opentracks.com/bgm/detail/24042 | 2026-12-24（オーナーが提供） | OpenTracks 音源利用ライセンス（https://opentracks.com/help/articles/license/）：商用・非商用とも無償で利用可・クレジット原則不要・加工可。コンバート等をせず容易に音源ファイルとして取り出せる状態での利用は禁止。2026-12-24 Claude がライセンスページを確認。作曲者から「【RockCapers】の表記をして頂けましたら幸いです」とのお願いあり | AAC に変換・難読化して配信（`tools/amenbo-build/make-bgm.py`） | 任意（作曲者の希望に合わせ、利用規約に記載） | 確認済み |
| アメンボレース 効果音 | コード（Web Audio API）で合成 | 自作（コード） | — | 2026-12-22 | — | — | 不要 | 確認済み |
| にょろにょろチンアナゴ の効果音 | コード（Web Audio API）で合成 | 自作（Claude がコードで作成、2026-12-13） | — | — | 外部の音源・ライブラリなし | — | 不要 | 確認済み |

## 画像

| 使っている場所 | 素材 | 作者・提供元 | ライセンス・利用条件 | 加工 | クレジット | 状態 |
|---|---|---|---|---|---|---|
| 各ゲームのイラスト・ロゴの多く、サムネ・共有画像の元 | 生成AI で作成 | **Gemini**（どのサービス・プランかは**要確認**） | **要確認**（Google は生成物の所有権を主張しないとされるが、第三者の権利は保証されない） | サムネ・共有画像は Claude が合成 | 不要と考えられる | 要確認 |
| むしたん・昆虫図鑑 のカブトムシの絵（`games/mushimushi/public/bugs/kabutomushi.png`） | もとの絵は生成AI で作成（上の行と同じ扱い） | **Gemini**（無料版。オーナー確認 2026-12-31） | 上の行と同じ | 2026-12-30 に Claude が色を直し、羽のすじを消してつやを足した。色は市販の図鑑の写真を見て合わせた（写真そのものは使っていない） | 不要と考えられる | 要確認 |
| むしたん 水辺（夜）の背景（`games/mushimushi/public/bg/waterside_night.png`） | 生成AI で作成（オーナー提供、2026-12-30） | **Gemini**（無料版。オーナー確認 2026-12-31） | 上の Gemini の画像と同じ | 形式の変換だけ | 不要と考えられる | 出どころ確認済み。利用条件は要確認 |
| むしたん エンマコオロギ・コクワガタの絵（`games/mushimushi/public/bugs/enma_korogi.png`・`kokuwagata.png`） | 生成AI で作成（オーナー提供、2026-12-30） | **Gemini**（無料版。オーナー確認 2026-12-31） | 上の Gemini の画像と同じ | Claude が背景を切り抜き。エンマコオロギは資料に合わせて黒褐色に調整 | 不要と考えられる | 出どころ確認済み。利用条件は要確認 |
| むしたん・昆虫図鑑 のオニヤンマの絵（`games/mushimushi/public/bugs/oniyanma.png`） | もとの絵は生成AI で作成（ほかの Gemini の画像と同じ扱い） | **Gemini**（無料版。オーナー確認 2026-12-31） | 上の Gemini の画像と同じ | 2026-12-30 に Claude が、羽に残っていた白い背景を透明にした | 不要と考えられる | 要確認 |
| むしたん・昆虫図鑑 のショウリョウバッタの絵（`games/mushimushi/public/bugs/syouryou_batta.png`） | 生成AI で作成（オーナー提供、2026-12-30 に差し替え） | **ChatGPT**（無料版） | [OpenAI 利用規約](https://openai.com/policies/row-terms-of-use/)：出力の権利は利用者のもの（2026-12-30 に検索結果で確認。本文は未確認） | Claude が白い背景を切り抜き、左右を反転し、大きさを調整。7本に見えた脚を6本に直した | 不要と考えられる | 出どころ・プラン確認済み。規約の本文は要確認 |
| むしたん ヒグラシ・オオカマキリの絵（`games/mushimushi/public/bugs/higurashi.png`・`ookamakiri.png`） | 生成AI で作成（オーナー提供、2026-12-31） | **Gemini**（無料版。オーナー確認 2026-12-31） | 上の Gemini の画像と同じ | Claude が白い背景を切り抜き、大きさを調整。ヒグラシの羽は半透明にした | 不要と考えられる | 出どころ・プラン確認済み。利用条件は要確認 |
| むしたん 池（昼）の背景（`games/mushimushi/public/bg/pond_day.png`） | 生成AI で作成（オーナー提供、2026-12-31） | **Gemini**（無料版） | 上の Gemini の画像と同じ | 形式の変換だけ | 不要と考えられる | 出どころ確認済み。利用条件は要確認 |
| むしたん シオカラトンボ・アメンボの絵（`games/mushimushi/public/bugs/shiokara_tonbo.png`・`amenbo.png`） | 生成AI で作成（オーナー提供、2026-12-31） | **ChatGPT**（無料版） | 上の ChatGPT の画像と同じ | Claude が白い背景を切り抜き、大きさを調整。シオカラトンボは羽を半透明にし、左右を反転。アメンボは7本あった脚を6本に直した | 不要と考えられる | 出どころ確認済み。規約の本文は要確認 |
| むしたん ハグロトンボの絵（`games/mushimushi/public/bugs/haguro_tonbo.png`） | 生成AI で作成（オーナー提供、2026-12-31） | **ChatGPT**（無料版）で作成し、**ChatGPT と Gemini**（どちらも無料版）で手直し | 上の ChatGPT・Gemini の画像と同じ | Claude が手直し後の2枚を合わせ、7本あった脚を6本に直し、白い背景を切り抜いて左右を反転 | 不要と考えられる | 出どころ確認済み。利用条件は要確認 |
| むしたん キアゲハ・オオムラサキの絵（`games/mushimushi/public/bugs/kiageha.png`・`oomurasaki.png`） | 生成AI で作成（オーナー提供、2026-12-31） | **ChatGPT**（無料版。オーナー確認 2026-12-31） | 上の ChatGPT の画像と同じ | Claude が白い背景を切り抜き、大きさを調整 | 不要と考えられる | 出どころ・プラン確認済み。規約の本文は要確認 |
| むしたん ギンヤンマの絵（`games/mushimushi/public/bugs/gin_yanma.png`） | 生成AI で作成（オーナー提供、2026-12-31） | **Gemini**（無料版。オーナー確認 2026-12-31） | 上の Gemini の画像と同じ | Claude が白い背景を切り抜き、羽を半透明にし、左右を反転。腹から出ていた余分な脚1本を消した | 不要と考えられる | 出どころ・プラン確認済み。利用条件は要確認 |
| むしたん チョウトンボ・スズムシ・クツワムシの絵（`games/mushimushi/public/bugs/chou_tonbo.png`・`suzumushi.png`・`kutsuwamushi.png`） | 生成AI で作成（オーナー提供、2027-01-01） | **Gemini**（無料版。オーナー確認 2027-01-01） | 上の Gemini の画像と同じ | Claude が白い背景を切り抜き、大きさを調整。チョウトンボは前の羽の先を半透明にし、頭から出ていた脚1本を消した。クツワムシは緑を落ち着いた色にし、背中と脚を茶色に変えた（2027-01-01） | 不要と考えられる | 出どころ・プラン確認済み。利用条件は要確認 |
| むしたん・昆虫図鑑 のノコギリクワガタの絵（`games/mushimushi/public/bugs/nokogiri_kuwagata.png`） | 生成AI で作成（オーナー提供、2027-01-01 に差し替え） | **ChatGPT**（無料版。オーナー確認 2027-01-01） | 上の ChatGPT の画像と同じ | Claude が白い背景を切り抜き、前の絵と同じ大きさ・位置に合わせた | 不要と考えられる | 出どころ・プラン確認済み。規約の本文は要確認 |
| むしたん ミヤマクワガタ・オオミズアオの絵（`games/mushimushi/public/bugs/miyama_kuwagata.png`・`oomizuao.png`） | 生成AI で作成（オーナー提供、2027-01-01） | **Gemini**（無料版。オーナー確認 2027-01-01） | 上の Gemini の画像と同じ | Claude が背景を切り抜き、大きさを調整。オオミズアオは少し傾けた | 不要と考えられる | 出どころ・プラン確認済み。利用条件は要確認 |
| むしたん 田んぼ（夕方）の背景（`games/mushimushi/public/bg/rice_evening.png`） | 生成AI で作成（オーナー提供、2027-01-02） | **Gemini**（無料版。オーナー確認 2027-01-02） | 上の Gemini の画像と同じ | 形式の変換だけ。手前の稲と草（`bg/layers/rice_evening/`）は Claude がコードで描いた | 不要と考えられる | 出どころ・プラン確認済み。利用条件は要確認 |
| むしたん アキアカネ・コバネイナゴ・ツクツクボウシ・ウスバキトンボの絵（`games/mushimushi/public/bugs/aki_akane.png`・`kobane_inago.png`・`tsukutsuku_boushi.png`・`usubaki_tonbo.png`） | 生成AI で作成（オーナー提供、2027-01-02） | **Gemini**（無料版。オーナー確認 2027-01-02） | 上の Gemini の画像と同じ | Claude が白い背景を切り抜き、大きさを調整。アキアカネ・ツクツクボウシ・ウスバキトンボの羽は半透明にした | 不要と考えられる | 出どころ・プラン確認済み。利用条件は要確認 |
| むしたん タマムシ・アブラゼミ・アオスジアゲハ・オオクワガタの絵（`games/mushimushi/public/bugs/tamamushi.png`・`aburazemi.png`・`aosuji_ageha.png`・`ookuwagata.png`） | 生成AI で作成（オーナー提供、2027-01-02） | **Gemini**（無料版。オーナー確認 2027-01-02） | 上の Gemini の画像と同じ | Claude が白い背景を切り抜き、大きさを調整 | 不要と考えられる | 出どころ・プラン確認済み。利用条件は要確認 |
| けんけんちず 都道府県の写真（47枚） | Wikimedia Commons | 各撮影者 | CC BY-SA / CC BY / CC0 / パブリックドメイン | 縮小・圧縮 | 必要なものはゲーム内に表示 | 確認済み（一覧はリポジトリ外の `クレジット一覧.txt`） |
| 昆虫図鑑の写真 | むしたんのイラスト、Wikimedia Commons など | 各撮影者 | 各図鑑ページに記載 | — | 各図鑑ページに表示 | 確認済み（`tools/zukan-build/image-sourcing.md`） |
| にょろにょろチンアナゴ の絵（チンアナゴ・背景・障害物）、サムネ・共有画像 | コード（Canvas）で描画。サムネ（`games/thumbs/chinanago.webp`）・共有画像（`ogp/chinanago.jpg`）はタイトル画面を撮影して作成 | 自作（Claude がコードで作成、2026-12-13） | 外部素材なし | — | 不要 | 確認済み |
| アメンボレース | アメンボの絵（水面4コマ・飛行4コマ。`games/amenbo/index.html` に画像データとして埋め込み） | 生成AI（**Gemini**）で作成（オーナー確認 2026-12-23）。どのサービス・プランかは**要確認** | ほかの Gemini 製の画像と同じ扱い（Google の利用規約の確認：**要確認**） | ゲーム用に切り抜き・コマ分け（詳細は不明） | 不要と考えられる | 出どころ確認済み。利用条件は要確認 |
| アメンボレース | 背景・水たまり・草花など。サムネ（`games/thumbs/amenbo.webp`）・共有画像（`ogp/amenbo.jpg`） | 背景はコード（Canvas）で描画。サムネ・共有画像はタイトル画面を撮影して作成（Claude） | 自作（コード）。サムネ・共有画像に写るアメンボの絵は上の行と同じ扱い | 撮影・縮小 | 不要 | 背景は確認済み |

## データ・フォント・ライブラリ

| 使っている場所 | 素材 | 提供元 | ライセンス・利用条件 | 状態 |
|---|---|---|---|---|
| けんけんちず 地図 | 都道府県データ／国土数値情報（行政区域データ）を加工 | Geolonia／国土交通省 | 利用規約に記載済み | 確認済み |
| アゲハのそら・おさかなひらがな・アメンボレース 文字 | Google Fonts | Google | 各フォントのライセンス（多くは SIL Open Font License）。フォント名ごとの確認は**要確認** | 要確認 |
| おとのえほん 音のライブラリ | Tone.js（cdnjs から読み込み） | Tone.js | MIT | 確認済み |
| Vite 製ゲームのライブラリ | React など（各 `package.json`） | 各提供元 | 各ライセンス | 一覧化は未着手 |

## 保管中のゲーム（`_archive/`・サイトには公開していない）

| 使っている場所 | 素材 | 作者・提供元 | ライセンス・利用条件 | 状態 |
|---|---|---|---|---|
| カブトムシのポイポイ | 画像33枚（`_archive/kabutomushi-poipoi/` の背景27・虫5・タイトル1） | 生成AI（**Gemini**）で作成（オーナー確認 2026-12-26）。どのサービス・プランかは**要確認** | 上の Gemini の画像と同じ | 要確認 |
| いきものサイコロ | 生き物の絵18枚（`_archive/ikimono-saikoro/index.html` に埋め込み） | 生成AI（**Gemini**）で作成（オーナー確認 2026-12-26）。どのサービス・プランかは**要確認** | 上の Gemini の画像と同じ | 要確認 |
| どうぶつカードとり | 動物の絵18枚とタイトルの絵1枚（`_archive/doubutsu-card/` の `animals/` と `index.html` に埋め込み） | 生成AI（**Gemini**）で作成（オーナー確認 2026-12-26）。どのサービス・プランかは**要確認** | 上の Gemini の画像と同じ | 要確認 |
| ダンゴムシのめいろ | ダンゴムシの絵（`_archive/dangomushi-meiro/index.html` に埋め込み） | 生成AI（**Gemini**）で作成（オーナー確認 2026-12-26）。どのサービス・プランかは**要確認** | 上の Gemini の画像と同じ | 要確認 |
| まてまてハンミョウ | 画像49点（`_archive/matemate-hanmyo/index.html` に埋め込み） | 生成AI（**Gemini**）で作成（オーナー確認 2026-12-26）。どのサービス・プランかは**要確認** | 上の Gemini の画像と同じ | 要確認 |
| むしむしパニック！ | 絵はすべてコードで描画（画像ファイルなし） | 自作（コード） | — | 確認済み |
| 保管中のゲームの効果音（どうぶつカードとりは音なし） | コード（Web Audio API）で合成（音声ファイルなし） | 自作（コード） | — | 確認済み |
| いきものサイコロ以外の5本 文字 | Google Fonts（M PLUS Rounded 1c・Mochiy Pop One・Zen Maru Gothic） | Google | フォント名ごとの確認は**要確認** | 要確認 |

## 補足
- ずんだもんの**音声**の利用条件と、ずんだもんの**キャラクター画像・立ち絵**の利用条件は別。イラストなどを使う場合は、別に確認する。
