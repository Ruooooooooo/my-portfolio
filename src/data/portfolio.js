import projects from './projects.json'
import technicalArt from './technicalArt'
import { teaRoom } from './teaRoom'

const legacySummary = {
  'p1-strata-data-vis': '把日常记录转化为会沉积、风化与封存的数字地层。',
  'p2-guanque-tower': '从唐诗、土地与行走体验出发，组织游客中心的空间叙事。',
  'p3-family-link-steady': '围绕异地家庭的健康守护，探索更有温度的适老交互。',
  'p4-unity-corridor': '通过无限走廊、视角与触发机制，构建心理密室体验。',
  'p5-check-in-app': '以习惯记录为载体，练习界面风格、反馈与交互仪式。',
}
const overviewById = {
  palace: [
    { label: '模块构成', text: '柱梁、屋顶与围护的组合' },
    { label: '展示内容', text: '建筑层次、暖雪对照与工具拆解' },
  ],
  cloudpost: [
    { label: '场景组织', text: '花墙、书架与屋顶座位' },
    { label: '展示内容', text: '空间镜头、材质细节与光照对照' },
  ],
  water: [
    { label: '水体表现', text: '通透水色、倒影与岸边层次' },
    { label: '展示内容', text: '场景镜头、水面细节与运动反馈' },
  ],
  unraveling: [
    { label: '材质研究', text: '木、金属与织物的表现' },
    { label: '展示内容', text: '悬丝姿态、舞台镜头与材质对照' },
  ],
  'mono-city': [
    { label: '画面构成', text: '黑白块面、轮廓与远近细节' },
    { label: '展示内容', text: '日间街道镜头与渲染版本对照' },
  ],
  'p1-strata-data-vis': [
    { label: '交互机制', text: '沉降、风化与封存' },
    { label: '设计重点', text: '以数字地层表达情绪和记忆' },
  ],
  'p2-guanque-tower': [
    { label: '空间叙事', text: '唐诗视角、地域材料与唐代木构' },
    { label: '体验触点', text: 'AR 探索、造物工坊与数字光影' },
  ],
  'p3-family-link-steady': [
    { label: '使用场景', text: '异地家庭的日常陪伴与健康守护' },
    { label: '交互重点', text: '适老触控、家庭连接与紧急响应' },
  ],
  'p4-unity-corridor': [
    { label: '体验机制', text: '无限走廊、触发循环与分支结局' },
    { label: '空间语言', text: '以视角和空间挤压表达心理压力' },
  ],
  'p5-check-in-app': [
    { label: '设计迭代', text: '从极简界面到工业视觉' },
    { label: '交互重点', text: '打卡反馈与完成仪式感' },
  ],
}
const interactionIds = ['p1-strata-data-vis', 'p3-family-link-steady', 'p5-check-in-app']
const cardDescriptions = {
  palace: '以模块组合搭建中式殿堂，探索建筑层次。',
  cloudpost: '悬崖书店的风格化场景与材质练习。',
  water: '通透水色、岸边倒影与水面运动。',
  unraveling: '机械木偶舞台中的材质与灯光表现。',
  'mono-city': '以黑白块面与轮廓，组织漫画街道的空间层次。',
  'p1-strata-data-vis': '把情绪记录转化为可沉积、风化与封存的数字地层。',
  'p2-guanque-tower': '以唐诗、地域材料与互动体验组织空间叙事。',
  'p3-family-link-steady': '面向异地家庭的适老交互与健康守护。',
  'p4-unity-corridor': '通过无限走廊与触发循环，构建心理密室体验。',
  'p5-check-in-app': '围绕习惯打卡，探索工业视觉与完成反馈。',
}
// 标签统一中文：英文技术名在这里一次性翻译，卡片与详情页共用同一份数据
const tagCN = {
  'Data Visualization': '数据可视化', 'UI/UX': '交互设计', 'UI/UX Design': '交互设计',
  'UX Research': '用户研究', 'Visual Identity': '视觉识别', 'System Design': '系统设计',
  'Spatial Design': '空间设计', 'Service Design': '服务设计', 'Culture': '文化叙事',
  'Elderly Care': '适老设计', 'Game Design': '游戏设计', 'Interactive Metaphor': '交互隐喻',
  'Psychological Horror': '心理恐怖', 'AR Interaction': 'AR 交互', 'React': '前端开发',
  'Unity': 'Unity', 'C#': 'C#',
}
const toCN = tag => tagCN[tag] || tag

const originalWorks = projects.map(project => ({
  id: project.id,
  title: project.title.split(' - ')[0],
  subtitle: project.title.split(' - ').slice(1).join(' - ') || project.subtitle,
  description: legacySummary[project.id],
  cardDescription: cardDescriptions[project.id],
  overview: overviewById[project.id],
  href: `/project/${project.id}`,
  cover: `/images/portfolio-covers/${project.id}.webp`,
  tags: (project.tech || project.tags || []).slice(0, 2).map(toCN),
  imageCount: project.images?.length || 0,
  group: interactionIds.includes(project.id) ? 'interaction' : 'experience',
  featured: project.id === 'p1-strata-data-vis',
}))
const artSubtitles = {
  palace: '模块化建筑与可控组合',
  cloudpost: '悬崖书店与风格化场景',
  water: '通透水体与运动反馈',
  unraveling: '机械木偶舞台与材质表现',
  'mono-city': '黑白漫画渲染与远近层次',
}
const artSummary = {
  palace: '用可重复组合的模块，搭建可调整的中式殿堂。',
  cloudpost: '通过悬崖书店，练习风格化场景的色彩、材质与空间关系。',
  water: '围绕浅湾与小屋，练习水面在静态镜头与运动中的表现。',
  unraveling: '以机械木偶为主体，练习舞台光下的材质表现与镜头组织。',
  'mono-city': '在日间街道中练习漫画渲染，处理近景细节与远景的关系。',
}
const renderWorks = technicalArt.map(work => ({
  ...work,
  title: work.title,
  subtitle: artSubtitles[work.id],
  description: artSummary[work.id],
  cardDescription: cardDescriptions[work.id],
  overview: overviewById[work.id],
  cover: work.images[work.coverIndex].thumbnail,
  tags: [work.category, toCN('Unity')],
  imageCount: work.images.length,
  group: 'rendering',
  featured: work.id === 'palace',
  isTechnical: true,
}))
export const groups = [
  { id: 'rendering', number: '01', label: '实时渲染与技术美术', short: '实时渲染', english: 'REALTIME & TECHNICAL ART', description: '材质、水体、生成工具与风格化场景。' },
  { id: 'interaction', number: '02', label: '交互与信息设计', short: '交互与信息', english: 'INTERACTION & INFORMATION', description: '从信息组织到界面与工具的使用体验。' },
  { id: 'experience', number: '03', label: '空间与游戏体验', short: '空间与游戏', english: 'SPACE & PLAY', description: '通过空间、行走与互动展开叙事。' },
]
export const allWorks = [...renderWorks, teaRoom, ...originalWorks]
