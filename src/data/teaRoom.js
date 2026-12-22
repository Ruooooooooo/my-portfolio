const captions = [
  '让休息发生在打开应用之前', '目标用户与使用场景', '等待过程中的休息机会', '用户痛点与设计机会',
  '竞品分析与提醒机制对比', '休息方式与交互路径对比', '产品定位与设计亮点', '从无意一瞥到身体觉察',
  '等待场景中的用户行为流程', '桌面、锁屏与副屏的提示设计', '手腕茶歇的典型任务流程图', '应用内页面架构图',
  '应用外入口与对应页面', '手腕茶歇低保真框架图', '器物造型与动作设计草图', '首页部位选择与视觉反馈',
  '锁屏与桌面小组件的休息提示', '手腕茶歇高保真界面设计', '图标、小组件与锁屏的状态变化', '有时候，看到茶水间，就已经休息了一下。',
]

export const teaRoom = {
  id: 'tea-room',
  href: '/project/tea-room',
  group: 'interaction',
  title: '茶水间',
  subtitle: '让休息发生在打开应用之前',
  category: '交互设计',
  tags: ['交互设计', '桌面小组件'],
  cover: '/images/tea-room/thumb/1.webp',
  imageCount: captions.length,
  images: captions.map((caption, i) => ({
    caption,
    src: `/images/tea-room/pages/${i + 1}.webp`,
    thumbnail: `/images/tea-room/thumb/${i + 1}.webp`,
  })),
}
