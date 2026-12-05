/**
 * JLPT N5 Kanji Master - Complete 110 Kanji Database
 * Organized into 11 sets of exactly 10 Kanji each.
 * UTF-8 encoded for accurate Japanese Hiragana and Kanji rendering.
 */

const KANJI_DATA = [
  // ==========================================
  // SET 01 (1 - 10): Numbers 1 - 10
  // ==========================================
  { id: 1, set: 1, kanji: "一", hiragana: "いち", romaji: "ichi", meaning: "One" },
  { id: 2, set: 1, kanji: "二", hiragana: "に", romaji: "ni", meaning: "Two" },
  { id: 3, set: 1, kanji: "三", hiragana: "さん", romaji: "san", meaning: "Three" },
  { id: 4, set: 1, kanji: "四", hiragana: "よん・し", romaji: "yon / shi", meaning: "Four" },
  { id: 5, set: 1, kanji: "五", hiragana: "ご", romaji: "go", meaning: "Five" },
  { id: 6, set: 1, kanji: "六", hiragana: "ろく", romaji: "roku", meaning: "Six" },
  { id: 7, set: 1, kanji: "七", hiragana: "なな・しち", romaji: "nana / shichi", meaning: "Seven" },
  { id: 8, set: 1, kanji: "八", hiragana: "はち", romaji: "hachi", meaning: "Eight" },
  { id: 9, set: 1, kanji: "九", hiragana: "きゅう・く", romaji: "kyuu / ku", meaning: "Nine" },
  { id: 10, set: 1, kanji: "十", hiragana: "じゅう", romaji: "juu", meaning: "Ten" },

  // ==========================================
  // SET 02 (11 - 20): Large Numbers & Time Basics
  // ==========================================
  { id: 11, set: 2, kanji: "百", hiragana: "ひゃく", romaji: "hyaku", meaning: "Hundred" },
  { id: 12, set: 2, kanji: "千", hiragana: "せん", romaji: "sen", meaning: "Thousand" },
  { id: 13, set: 2, kanji: "万", hiragana: "まん", romaji: "man", meaning: "Ten thousand" },
  { id: 14, set: 2, kanji: "円", hiragana: "えん", romaji: "en", meaning: "Yen / Circle" },
  { id: 15, set: 2, kanji: "日", hiragana: "にち・ひ", romaji: "nichi / hi", meaning: "Day / Sun" },
  { id: 16, set: 2, kanji: "月", hiragana: "つき・がつ", romaji: "tsuki / gatsu", meaning: "Moon / Month" },
  { id: 17, set: 2, kanji: "年", hiragana: "とし・ねん", romaji: "toshi / nen", meaning: "Year" },
  { id: 18, set: 2, kanji: "時", hiragana: "とき・じ", romaji: "toki / ji", meaning: "Time / Hour" },
  { id: 19, set: 2, kanji: "分", hiragana: "ふん・わかる", romaji: "fun / wakaru", meaning: "Minute / Understand" },
  { id: 20, set: 2, kanji: "半", hiragana: "はん", romaji: "han", meaning: "Half" },

  // ==========================================
  // SET 03 (21 - 30): Elements & Nature
  // ==========================================
  { id: 21, set: 3, kanji: "火", hiragana: "か・ひ", romaji: "ka / hi", meaning: "Fire" },
  { id: 22, set: 3, kanji: "水", hiragana: "みず", romaji: "mizu", meaning: "Water" },
  { id: 23, set: 3, kanji: "木", hiragana: "き・もく", romaji: "ki / moku", meaning: "Tree / Wood" },
  { id: 24, set: 3, kanji: "金", hiragana: "かね・きん", romaji: "kane / kin", meaning: "Gold / Money" },
  { id: 25, set: 3, kanji: "土", hiragana: "つち", romaji: "tsuchi", meaning: "Earth / Soil" },
  { id: 26, set: 3, kanji: "山", hiragana: "やま", romaji: "yama", meaning: "Mountain" },
  { id: 27, set: 3, kanji: "川", hiragana: "かわ", romaji: "kawa", meaning: "River" },
  { id: 28, set: 3, kanji: "花", hiragana: "はな", romaji: "hana", meaning: "Flower" },
  { id: 29, set: 3, kanji: "天", hiragana: "てん", romaji: "ten", meaning: "Heaven / Sky" },
  { id: 30, set: 3, kanji: "空", hiragana: "そら", romaji: "sora", meaning: "Sky / Empty" },

  // ==========================================
  // SET 04 (31 - 40): Weather & Seasons
  // ==========================================
  { id: 31, set: 4, kanji: "雨", hiragana: "あめ", romaji: "ame", meaning: "Rain" },
  { id: 32, set: 4, kanji: "電", hiragana: "でん", romaji: "den", meaning: "Electricity" },
  { id: 33, set: 4, kanji: "気", hiragana: "き・け", romaji: "ki / ke", meaning: "Spirit / Mood" },
  { id: 34, set: 4, kanji: "海", hiragana: "うみ", romaji: "umi", meaning: "Sea / Ocean" },
  { id: 35, set: 4, kanji: "春", hiragana: "はる", romaji: "haru", meaning: "Spring" },
  { id: 36, set: 4, kanji: "夏", hiragana: "なつ", romaji: "natsu", meaning: "Summer" },
  { id: 37, set: 4, kanji: "秋", hiragana: "あき", romaji: "aki", meaning: "Autumn" },
  { id: 38, set: 4, kanji: "冬", hiragana: "ふゆ", romaji: "fuyu", meaning: "Winter" },
  { id: 39, set: 4, kanji: "風", hiragana: "かぜ", romaji: "kaze", meaning: "Wind" },
  { id: 40, set: 4, kanji: "雪", hiragana: "ゆき", romaji: "yuki", meaning: "Snow" },

  // ==========================================
  // SET 05 (41 - 50): People & Family
  // ==========================================
  { id: 41, set: 5, kanji: "人", hiragana: "ひと・じん", romaji: "hito / jin", meaning: "Person" },
  { id: 42, set: 5, kanji: "男", hiragana: "おとこ", romaji: "otoko", meaning: "Man / Male" },
  { id: 43, set: 5, kanji: "女", hiragana: "おんな", romaji: "onna", meaning: "Woman / Female" },
  { id: 44, set: 5, kanji: "子", hiragana: "こ", romaji: "ko", meaning: "Child" },
  { id: 45, set: 5, kanji: "父", hiragana: "ちち", romaji: "chichi", meaning: "Father" },
  { id: 46, set: 5, kanji: "母", hiragana: "はは", romaji: "haha", meaning: "Mother" },
  { id: 47, set: 5, kanji: "友", hiragana: "とも", romaji: "tomo", meaning: "Friend" },
  { id: 48, set: 5, kanji: "先", hiragana: "さき・せん", romaji: "saki / sen", meaning: "Ahead / Previous" },
  { id: 49, set: 5, kanji: "生", hiragana: "いきる・せい", romaji: "ikiru / sei", meaning: "Life / Birth" },
  { id: 50, set: 5, kanji: "名", hiragana: "な", romaji: "na", meaning: "Name" },

  // ==========================================
  // SET 06 (51 - 60): Body & Senses
  // ==========================================
  { id: 51, set: 6, kanji: "目", hiragana: "め", romaji: "me", meaning: "Eye" },
  { id: 52, set: 6, kanji: "耳", hiragana: "みみ", romaji: "mimi", meaning: "Ear" },
  { id: 53, set: 6, kanji: "口", hiragana: "くち", romaji: "kuchi", meaning: "Mouth" },
  { id: 54, set: 6, kanji: "手", hiragana: "て", romaji: "te", meaning: "Hand" },
  { id: 55, set: 6, kanji: "足", hiragana: "あし", romaji: "ashi", meaning: "Foot / Leg" },
  { id: 56, set: 6, kanji: "心", hiragana: "こころ", romaji: "kokoro", meaning: "Heart / Mind" },
  { id: 57, set: 6, kanji: "体", hiragana: "からだ", romaji: "karada", meaning: "Body" },
  { id: 58, set: 6, kanji: "声", hiragana: "こえ", romaji: "koe", meaning: "Voice" },
  { id: 59, set: 6, kanji: "力", hiragana: "ちから", romaji: "chikara", meaning: "Power / Strength" },
  { id: 60, set: 6, kanji: "病", hiragana: "やまい・びょう", romaji: "yamai / byou", meaning: "Illness" },

  // ==========================================
  // SET 07 (61 - 70): Directions & Positions
  // ==========================================
  { id: 61, set: 7, kanji: "上", hiragana: "うえ", romaji: "ue", meaning: "Up / Above" },
  { id: 62, set: 7, kanji: "下", hiragana: "した", romaji: "shita", meaning: "Down / Below" },
  { id: 63, set: 7, kanji: "左", hiragana: "ひだり", romaji: "hidari", meaning: "Left" },
  { id: 64, set: 7, kanji: "右", hiragana: "みぎ", romaji: "migi", meaning: "Right" },
  { id: 65, set: 7, kanji: "中", hiragana: "なか", romaji: "naka", meaning: "Inside / Middle" },
  { id: 66, set: 7, kanji: "外", hiragana: "そと", romaji: "soto", meaning: "Outside" },
  { id: 67, set: 7, kanji: "前", hiragana: "まえ", romaji: "mae", meaning: "Front / Before" },
  { id: 68, set: 7, kanji: "後", hiragana: "うしろ・あと", romaji: "ushiro / ato", meaning: "Behind / After" },
  { id: 69, set: 7, kanji: "北", hiragana: "きた", romaji: "kita", meaning: "North" },
  { id: 70, set: 7, kanji: "南", hiragana: "みなみ", romaji: "minami", meaning: "South" },

  // ==========================================
  // SET 08 (71 - 80): Places & Transportation
  // ==========================================
  { id: 71, set: 8, kanji: "東", hiragana: "ひがし", romaji: "higashi", meaning: "East" },
  { id: 72, set: 8, kanji: "西", hiragana: "にし", romaji: "nishi", meaning: "West" },
  { id: 73, set: 8, kanji: "国", hiragana: "くに", romaji: "kuni", meaning: "Country" },
  { id: 74, set: 8, kanji: "車", hiragana: "くるま", romaji: "kuruma", meaning: "Car / Vehicle" },
  { id: 75, set: 8, kanji: "駅", hiragana: "えき", romaji: "eki", meaning: "Station" },
  { id: 76, set: 8, kanji: "道", hiragana: "みち", romaji: "michi", meaning: "Road / Way" },
  { id: 77, set: 8, kanji: "校", hiragana: "こう", romaji: "kou", meaning: "School" },
  { id: 78, set: 8, kanji: "店", hiragana: "みせ", romaji: "mise", meaning: "Shop / Store" },
  { id: 79, set: 8, kanji: "社", hiragana: "しゃ・やしろ", romaji: "sha / yashiro", meaning: "Company / Shrine" },
  { id: 80, set: 8, kanji: "家", hiragana: "いえ", romaji: "ie", meaning: "House / Home" },

  // ==========================================
  // SET 09 (81 - 90): Common Verbs I
  // ==========================================
  { id: 81, set: 9, kanji: "行", hiragana: "いく", romaji: "iku", meaning: "Go" },
  { id: 82, set: 9, kanji: "来", hiragana: "くる", romaji: "kuru", meaning: "Come" },
  { id: 83, set: 9, kanji: "帰", hiragana: "かえる", romaji: "kaeru", meaning: "Return home" },
  { id: 84, set: 9, kanji: "食", hiragana: "たべる", romaji: "taberu", meaning: "Eat" },
  { id: 85, set: 9, kanji: "飲", hiragana: "のむ", romaji: "nomu", meaning: "Drink" },
  { id: 86, set: 9, kanji: "見", hiragana: "みる", romaji: "miru", meaning: "See / Look" },
  { id: 87, set: 9, kanji: "聞", hiragana: "きく", romaji: "kiku", meaning: "Listen / Hear / Ask" },
  { id: 88, set: 9, kanji: "読", hiragana: "よむ", romaji: "yomu", meaning: "Read" },
  { id: 89, set: 9, kanji: "書", hiragana: "かく", romaji: "kaku", meaning: "Write" },
  { id: 90, set: 9, kanji: "話", hiragana: "はなす", romaji: "hanasu", meaning: "Speak / Talk" },

  // ==========================================
  // SET 10 (91 - 100): Common Verbs II
  // ==========================================
  { id: 91, set: 10, kanji: "買", hiragana: "かう", romaji: "kau", meaning: "Buy" },
  { id: 92, set: 10, kanji: "休", hiragana: "やすむ", romaji: "yasumu", meaning: "Rest" },
  { id: 93, set: 10, kanji: "入", hiragana: "はいる・いれる", romaji: "hairu / ireru", meaning: "Enter / Put in" },
  { id: 94, set: 10, kanji: "出", hiragana: "でる・だす", romaji: "deru / dasu", meaning: "Exit / Take out" },
  { id: 95, set: 10, kanji: "立", hiragana: "たつ", romaji: "tatsu", meaning: "Stand" },
  { id: 96, set: 10, kanji: "思", hiragana: "おもう", romaji: "omou", meaning: "Think" },
  { id: 97, set: 10, kanji: "知", hiragana: "しる", romaji: "shiru", meaning: "Know" },
  { id: 98, set: 10, kanji: "住", hiragana: "すむ", romaji: "sumu", meaning: "Live / Reside" },
  { id: 99, set: 10, kanji: "作", hiragana: "つくる", romaji: "tsukuru", meaning: "Make / Create" },
  { id: 100, set: 10, kanji: "持", hiragana: "もつ", romaji: "motsu", meaning: "Hold / Carry" },

  // ==========================================
  // SET 11 (101 - 110): Adjectives & Essentials
  // ==========================================
  { id: 101, set: 11, kanji: "大", hiragana: "おおきい", romaji: "ookii", meaning: "Big / Large" },
  { id: 102, set: 11, kanji: "小", hiragana: "ちいさい", romaji: "chiisai", meaning: "Small / Little" },
  { id: 103, set: 11, kanji: "新", hiragana: "あたらしい", romaji: "atarashii", meaning: "New" },
  { id: 104, set: 11, kanji: "古", hiragana: "ふるい", romaji: "furui", meaning: "Old" },
  { id: 105, set: 11, kanji: "高", hiragana: "たかい", romaji: "takai", meaning: "High / Expensive" },
  { id: 106, set: 11, kanji: "安", hiragana: "やすい", romaji: "yasui", meaning: "Cheap / Peaceful" },
  { id: 107, set: 11, kanji: "長", hiragana: "ながい", romaji: "nagai", meaning: "Long" },
  { id: 108, set: 11, kanji: "白", hiragana: "しろい", romaji: "shiroi", meaning: "White" },
  { id: 109, set: 11, kanji: "黒", hiragana: "くろい", romaji: "kuroi", meaning: "Black" },
  { id: 110, set: 11, kanji: "本", hiragana: "ほん", romaji: "hon", meaning: "Book / Origin" }
];

const KANJI_SETS_META = [
  { set: 1, title: "Set 01", subtitle: "Numbers 1–10", range: "Kanji 1–10" },
  { set: 2, title: "Set 02", subtitle: "Large Numbers & Time", range: "Kanji 11–20" },
  { set: 3, title: "Set 03", subtitle: "Elements & Nature", range: "Kanji 21–30" },
  { set: 4, title: "Set 04", subtitle: "Weather & Seasons", range: "Kanji 31–40" },
  { set: 5, title: "Set 05", subtitle: "People & Family", range: "Kanji 41–50" },
  { set: 6, title: "Set 06", subtitle: "Body & Senses", range: "Kanji 51–60" },
  { set: 7, title: "Set 07", subtitle: "Directions & Positions", range: "Kanji 61–70" },
  { set: 8, title: "Set 08", subtitle: "Places & Transport", range: "Kanji 71–80" },
  { set: 9, title: "Set 09", subtitle: "Common Verbs I", range: "Kanji 81–90" },
  { set: 10, title: "Set 10", subtitle: "Common Verbs II", range: "Kanji 91–100" },
  { set: 11, title: "Set 11", subtitle: "Adjectives & Essentials", range: "Kanji 101–110" }
];

/**
 * Helper to retrieve all 10 Kanji belonging to a specific set (1..11).
 */
function getKanjiBySet(setNumber) {
  return KANJI_DATA.filter((item) => item.set === Number(setNumber));
}

/**
 * Helper to find a single Kanji object by its numeric ID (1..110).
 */
function getKanjiById(id) {
  return KANJI_DATA.find((item) => item.id === Number(id)) || null;
}
