const words = (en, traditional, simplified) => ({
  en,
  'zh-Hant': traditional,
  'zh-Hans': simplified
});

export const copy = {
  navigation: words('Main navigation', '主導覽', '主导航'),
  skip: words('Skip to toolkit', '跳到工具區', '跳到工具区'),
  toolkit: words('Toolkit', '工具箱', '工具箱'),
  fieldNotes: words('Field notes', '實驗筆記', '实验笔记'),
  language: words('Language', '語言', '语言'),
  heroKicker: words('THE BASEBALL SCIENCE WORKSPACE', '棒球科學工作台', '棒球科学工作台'),
  heroFirst: words('The game,', '用數據', '用数据'),
  heroSecond: words('measured.', '看懂棒球。', '看懂棒球。'),
  heroSummary: words(
    'Explore the science behind every pitch, swing, and step with an interactive toolkit and synthetic baseball data.',
    '用互動工具與合成棒球資料，探索投球、揮棒與跑壘背後的科學。',
    '用互动工具与合成棒球数据，探索投球、挥棒与跑垒背后的科学。'
  ),
  explore: words('Explore the toolkit', '探索工具箱', '探索工具箱'),
  heroCaption: words('FICTIONAL DEMO · SYNTHETIC DATA', '虛構示範 · 合成資料', '虚构演示 · 合成数据'),
  toolkitTitle: words('The analysis bench', '數據分析台', '数据分析台'),
  searchLabel: words('Search tools', '搜尋工具', '搜索工具'),
  placeholder: words('Find a tool…', '尋找工具…', '查找工具…'),
  favorites: words('Favorites', '收藏', '收藏'),
  favoriteAdd: words('Add to favorites', '加入收藏', '加入收藏'),
  favoriteRemove: words('Remove from favorites', '移除收藏', '移除收藏'),
  categoryLabel: words('Tool categories', '工具類別', '工具类别'),
  all: words('All tools', '所有工具', '所有工具'),
  noResults: words('No tools match these filters.', '沒有符合篩選條件的工具。', '没有符合筛选条件的工具。'),
  toolSingular: words('tool', '項工具', '项工具'),
  toolPlural: words('tools', '項工具', '项工具'),
  open: words('Open tool', '開啟工具', '打开工具'),
  railLabel: words('Sample data and activity', '範例資料與使用紀錄', '示例数据与使用记录'),
  sampleKicker: words('DATA SNAPSHOT', '數據快照', '数据快照'),
  sampleTitle: words('Pitch movement', '投球位移', '投球位移'),
  sampleSummary: words(
    'A sample bullpen session, viewed from the catcher’s perspective.',
    '從捕手視角觀察一組牛棚練投範例。',
    '从捕手视角观察一组牛棚练投示例。'
  ),
  chartLabel: words(
    'Synthetic pitch movement scatterplot. Horizontal break on the x-axis, induced vertical break on the y-axis. Detailed values are in the explorer.',
    '合成球路位移散佈圖。橫軸為水平位移，縱軸為誘導垂直位移。詳細數值可在工具中查看。',
    '合成球路位移散点图。横轴为水平位移，纵轴为诱导垂直位移。详细数值可在工具中查看。'
  ),
  chartAxis: words('Horizontal break (in)', '水平位移（in）', '水平位移（in）'),
  chartVertical: words('Induced vertical break (in)', '誘導垂直位移（in）', '诱导垂直位移（in）'),
  openMovement: words('Open movement explorer', '開啟球路位移分析', '打开球路位移分析'),
  recent: words('Recently opened', '最近開啟', '最近打开'),
  recentEmpty: words('Tools you open will appear here.', '已開啟的工具會出現在這裡。', '已打开的工具会出现在这里。'),
  notesBody: words(
    'Seamline Field Lab is a fictional baseball science company. Every measurement is synthetic. Language, favorites, and your recently opened tools are stored only in this browser.',
    'Seamline Field Lab 是虛構的棒球科學公司。所有量測值均為合成資料。語言、收藏與最近開啟的工具只儲存在此瀏覽器。',
    'Seamline Field Lab 是虚构的棒球科学公司。所有测量值均为合成数据。语言、收藏和最近打开的工具仅保存在此浏览器。'
  ),
  footerNote: words('Baseball science demo', '棒球科學示範', '棒球科学演示'),
  close: words('Close', '關閉', '关闭'),
  dataset: words('Sample group', '範例組別', '示例组别'),
  tableLabel: words('Synthetic measurements', '合成量測值', '合成测量值'),
  trial: words('Sample', '樣本', '样本'),
  average: words('Mean', '平均', '平均')
};

export const categories = {
  pitching: words('Pitching', '投球', '投球'),
  contact: words('Batted ball', '擊球', '击球'),
  running: words('Baserunning', '跑壘', '跑垒')
};

export const tools = [
  {
    id: 'movement',
    category: 'pitching',
    glyph: '◎',
    name: words('Pitch movement explorer', '球路位移分析', '球路位移分析'),
    description: words(
      'Compare horizontal break and induced vertical break by pitch type.',
      '依球種比較水平位移與誘導垂直位移。',
      '按球种比较水平位移与诱导垂直位移。'
    ),
    metrics: [
      words('Horizontal break (in)', '水平位移（in）', '水平位移（in）'),
      copy.chartVertical
    ],
    groups: [
      { name: words('Fastball', '速球', '速球'), rows: [[-8, 15], [-10, 17], [-5, 19], [-7, 16], [-9, 20], [-4, 17]] },
      { name: words('Slider', '滑球', '滑球'), rows: [[8, 3], [10, 1], [12, 4], [14, 2], [9, 6], [11, 0]] },
      { name: words('Changeup', '變速球', '变速球'), rows: [[-12, 5], [-15, 7], [-11, 8], [-14, 3], [-16, 6], [-10, 4]] }
    ]
  },
  {
    id: 'release',
    category: 'pitching',
    glyph: '⌖',
    name: words('Release point tracker', '出手點追蹤', '出手点追踪'),
    description: words(
      'Compare release height and extension across two simulated bullpen sets.',
      '比較兩組模擬牛棚練投的出手高度與延伸距離。',
      '比较两组模拟牛棚练投的出手高度与延伸距离。'
    ),
    metrics: [words('Height (ft)', '高度（ft）', '高度（ft）'), words('Extension (ft)', '延伸距離（ft）', '延伸距离（ft）')],
    groups: [
      { name: words('Set A', 'A 組', 'A 组'), rows: [[5.9, 6.1], [5.8, 6.3], [6.0, 6.2], [5.9, 6.2]] },
      { name: words('Set B', 'B 組', 'B 组'), rows: [[5.7, 6.3], [5.9, 6.4], [5.8, 6.3], [5.8, 6.4]] }
    ]
  },
  {
    id: 'exit-speed',
    category: 'contact',
    glyph: '◈',
    name: words('Exit velocity lab', '擊球初速實驗室', '击球初速实验室'),
    description: words(
      'Compare the speed and launch angle of simulated tee and front-toss contact.',
      '比較模擬打擊座與正面拋球練習的擊球初速及仰角。',
      '比较模拟打击座与正面抛球练习的击球初速和仰角。'
    ),
    metrics: [words('Exit velocity (mph)', '擊球初速（mph）', '击球初速（mph）'), words('Launch angle (°)', '擊球仰角（°）', '击球仰角（°）')],
    groups: [
      { name: words('Tee work', '打擊座練習', '打击座练习'), rows: [[78, 11], [84, 17], [85, 7], [82, 14], [87, 19]] },
      { name: words('Front toss', '正面拋球練習', '正面抛球练习'), rows: [[83, 5], [88, 15], [92, 18], [86, 11], [89, 23]] }
    ]
  },
  {
    id: 'spray',
    category: 'contact',
    glyph: '◜',
    name: words('Batted-ball direction', '擊球方向分析', '击球方向分析'),
    description: words(
      'Compare direction relative to center field and estimated carry by field sector.',
      '以中外野為基準，比較各區的擊球方向與估計飛行距離。',
      '以中外野为基准，比较各区的击球方向与估算飞行距离。'
    ),
    metrics: [words('Direction (°)', '方向（°）', '方向（°）'), words('Carry (ft)', '飛行距離（ft）', '飞行距离（ft）')],
    groups: [
      { name: words('Left field', '左外野', '左外野'), rows: [[-32, 258], [-25, 275], [-20, 290], [-28, 243]] },
      { name: words('Center field', '中外野', '中外野'), rows: [[-6, 301], [1, 325], [3, 310], [8, 283]] },
      { name: words('Right field', '右外野', '右外野'), rows: [[20, 296], [31, 239], [24, 272], [29, 257]] }
    ]
  },
  {
    id: 'sprint',
    category: 'running',
    glyph: '◷',
    name: words('Sprint split review', '衝刺分段分析', '冲刺分段分析'),
    description: words(
      'Compare the first and second 30-foot intervals of a simulated 60-foot sprint.',
      '比較模擬 60 英尺衝刺前後兩個 30 英尺區間的時間。',
      '比较模拟 60 英尺冲刺前后两个 30 英尺区间的时间。'
    ),
    metrics: [words('First 30 ft (s)', '前 30 ft（s）', '前 30 ft（s）'), words('Next 30 ft (s)', '後 30 ft（s）', '后 30 ft（s）')],
    groups: [
      { name: words('Standing start', '站姿起跑', '站姿起跑'), rows: [[1.82, 1.09], [1.86, 1.08], [1.79, 1.12], [1.81, 1.10]] },
      { name: words('Crossover start', '交叉步起跑', '交叉步起跑'), rows: [[1.74, 1.10], [1.76, 1.07], [1.78, 1.09], [1.73, 1.11]] }
    ]
  },
  {
    id: 'turn',
    category: 'running',
    glyph: '◇',
    name: words('Base turn comparison', '繞壘路線比較', '绕垒路线比较'),
    description: words(
      'Compare route length and elapsed time over a simulated turning segment.',
      '比較模擬繞壘區段的路線長度與經過時間。',
      '比较模拟绕垒区段的路线长度与用时。'
    ),
    metrics: [words('Route length (ft)', '路線長度（ft）', '路线长度（ft）'), words('Elapsed time (s)', '經過時間（s）', '用时（s）')],
    groups: [
      { name: words('Tight arc', '小弧線', '小弧线'), rows: [[36.2, 1.88], [35.9, 1.82], [36.5, 1.9], [36.3, 1.86]] },
      { name: words('Wide arc', '大弧線', '大弧线'), rows: [[39.1, 1.81], [39.5, 1.83], [39.2, 1.79], [39.4, 1.84]] }
    ]
  }
];

const toolIds = new Set(tools.map(({ id }) => id));

export function validToolIds(value) {
  return Array.isArray(value) ? [...new Set(value.filter(id => toolIds.has(id)))] : [];
}

export function filterTools({ term, category, favoritesOnly, favorites, locale }) {
  const query = term.trim().toLocaleLowerCase(locale);
  return tools.filter(tool => {
    const fields = [tool.name[locale], tool.description[locale], categories[tool.category][locale]];
    return (category === 'all' || category === tool.category)
      && (!favoritesOnly || favorites.includes(tool.id))
      && fields.some(field => field.toLocaleLowerCase(locale).includes(query));
  });
}

export function meanMeasurements(rows) {
  return rows[0].map((_, column) => rows.reduce((sum, row) => sum + row[column], 0) / rows.length);
}
