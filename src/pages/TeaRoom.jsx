import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowDown, ArrowUpRight, Maximize2 } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WorkImageViewer from '../components/WorkImageViewer'
import { teaRoom } from '../data/teaRoom'
import '../styles/tea-room.css'

const states = [
  ['平时', '手松开了，鼠标没跑。'],
  ['久未打开', '壶盖歪了。肩膀也松了。'],
  ['烧水专注', '烧水中，专注还剩 22 分钟。'],
  ['专注暂停', '专注已暂停，时间停在 22 分钟。'],
  ['最后一分钟', '水快开了，快到休息时间了。'],
  ['到点休息', '歇一会儿。肩膀松下来了。'],
  ['放松中', '手腕放松，休息还剩 18 秒。'],
]
const steps = ['选择手腕', '放下手机', '跟着水声张开手', '泡好柠檬茶', '查看个人茶席']
const number = n => String(n).padStart(2, '0')
const asset = (type, i) => `/images/tea-room/${type}-${i}.webp`

function KettlePreview() {
  const [active, setActive] = useState(0)
  const [name, description] = states[active]
  return (
    <section className="tea-demo">
      <div className="tea-wrap tea-demo-layout">
        <div>
          <p className="tea-kicker">01　/　锁屏与桌面小组件</p>
          <h2>手松开了，鼠标没跑。</h2>
          <p className="tea-copy">等图片导出时，你抬眼看了下时间。锁屏上写着「手松开了」，你才发现自己还攥着鼠标。松一松手指，这几秒就算一次茶歇。</p>
          <div className="tea-widget" aria-live="polite">
            <img src={asset('widget', active)} alt={name + '小组件，' + description} width="1011" height="474" />
          </div>
          <p className="tea-tip">点茶壶，切换小组件和锁屏。</p>
          <div className="tea-icons" role="group" aria-label="切换茶壶状态">
            {states.map(([label], index) => (
              <button key={label} aria-pressed={index === active} onClick={() => setActive(index)}>
                <img src={asset('icon', index)} alt="" width="540" height="540" />
                {label}
              </button>
            ))}
          </div>
        </div>
        <img className="tea-lock" src={asset('lock', active)} width="1179" height="2556" alt={name + '锁屏，' + description} />
      </div>
    </section>
  )
}

export default function TeaRoom() {
  const [selection, setSelection] = useState(null)
  const openPage = index => setSelection({ work: teaRoom, index })
  useEffect(() => {
    const original = document.title
    document.title = '茶水间 · 交互设计'
    window.scrollTo(0, 0)
    return () => { document.title = original }
  }, [])

  return (
    <div className="tea-page">
      <Navbar />
      <main>
        <header className="tea-wrap tea-hero">
          <div className="tea-bar">
            <Link to="/#interaction"><ArrowLeft size={16} /> 交互与信息设计</Link>
            <a href="#tea-pages">查看完整设计稿 · {teaRoom.imageCount} 页 <ArrowDown size={15} /></a>
          </div>
          <h1 className="sr-only">{teaRoom.title} · {teaRoom.subtitle}</h1>
          <button className="tea-cover" onClick={() => openPage(0)} aria-label="放大查看茶水间封面">
            <img src={teaRoom.images[0].src} alt="茶水间，让休息发生在打开应用之前。桌上的小组件、横屏时钟和靠着台灯的手机。" width="2112" height="1061" />
          </button>
        </header>
        <KettlePreview />
        <section className="tea-wrap tea-flow">
          <p className="tea-kicker">02　/　应用内的茶歇</p>
          <h2>多歇半分钟，泡一杯柠檬茶。</h2>
          <p className="tea-copy">有空时，点开小组件，选「手腕」。放下手机，跟着水声慢慢张开手。30 秒后，刚泡好的茶就会出现在个人茶席上。</p>
          <div className="tea-steps">
            {steps.map((step, i) => (
              <figure key={step}>
                <img src={asset('wrist', i)} width="786" height="1704" alt={step + '界面'} loading="lazy" />
                <figcaption><span>{number(i + 1)}</span>{step}</figcaption>
              </figure>
            ))}
          </div>
          <button className="tea-more" onClick={() => openPage(17)}>放大查看五屏流程 <Maximize2 size={14} /></button>
        </section>
        <section className="tea-wrap tea-pages" id="tea-pages">
          <p className="tea-kicker">03　/　完整设计稿</p>
          <div className="tea-gallery-head">
            <h2>从等待场景到界面设计</h2>
            <button className="tea-more" onClick={() => openPage(0)}>从头浏览 <ArrowUpRight size={16} /></button>
          </div>
          <div className="tea-grid">
            {teaRoom.images.map((page, index) => (
              <button key={page.src} onClick={() => openPage(index)}>
                <img loading="lazy" src={page.thumbnail} alt="" />
                <span><b>{number(index + 1)}</b>{page.caption}</span>
              </button>
            ))}
          </div>
          <Link className="tea-more" to="/#interaction"><ArrowLeft size={16} /> 返回交互与信息设计</Link>
        </section>
      </main>
      <Footer />
      {selection && <WorkImageViewer selection={selection} setSelection={setSelection} onClose={() => setSelection(null)} />}
    </div>
  )
}
