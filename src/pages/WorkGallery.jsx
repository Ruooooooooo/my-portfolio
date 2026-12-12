import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Maximize2 } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import WorkImageViewer from '../components/WorkImageViewer'
import works from '../data/technicalArt'
import '../styles/work-gallery.css'

// 渲染过程录屏：只给对应作品挂视频，其余作品不受影响
const showcaseVideo = {
  palace: { src: '/videos/palace-raw.mp4', label: '叠构 · Unity 实时渲染录屏' },
  water: { src: '/videos/water-raw.mp4', label: '一池光 · Unity 水体渲染录屏' },
}

export default function WorkGallery() {
  const { id } = useParams()
  const work = works.find(item => item.id === id)
  const [section, setSection] = useState('全部')
  const [selection, setSelection] = useState(null)
  useEffect(() => { window.scrollTo(0, 0) }, [id])
  if (!work) return <div className="ta-page"><Navbar /><main className="ta-main"><h1>暂未找到这个作品</h1><Link to="/">返回作品首页</Link></main><Footer /></div>
  const visibleSections = section === '全部' ? work.galleryCategories : work.galleryCategories.filter(item => item === section)
  const open = (index) => setSelection({ work, index })
  return (
    <div className="ta-page work-gallery-page">
      <Navbar />
      <main className="ta-main">
        <Link to="/" className="ta-back"><ArrowLeft size={15} /> 返回作品首页</Link>
        <header className="ta-page-header project-page-header">
          <div><span className="ta-eyebrow">{work.category}</span><h1>{work.title}</h1><p>{work.description}</p></div>
        </header>
        <button className="work-gallery-cover" onClick={() => open(work.coverIndex)} aria-label={`放大查看${work.images[work.coverIndex].caption}`}>
          <img src={work.images[work.coverIndex].src} alt={`${work.title}，${work.images[work.coverIndex].caption}`} />
          <span><Maximize2 size={14} /> 放大查看</span>
        </button>

        {/* 渲染过程录屏：保留 Unity 原画面，点击才加载 */}
        {showcaseVideo[id] && (
          <figure className="work-showcase-video">
            <figcaption>{showcaseVideo[id].label}</figcaption>
            <video
              src={showcaseVideo[id].src}
              poster={work.images[work.coverIndex].thumbnail}
              controls
              preload="none"
              playsInline
            />
          </figure>
        )}

        <nav className="work-gallery-nav" aria-label="图集分类">
          <button className={section === '全部' ? 'is-active' : ''} aria-pressed={section === '全部'} onClick={() => setSection('全部')}>全部<span>{work.images.length}</span></button>
          {work.galleryCategories.map(item => <button key={item} className={section === item ? 'is-active' : ''} aria-pressed={section === item} onClick={() => setSection(item)}>{item}<span>{work.images.filter(image => image.section === item).length}</span></button>)}
        </nav>
        {visibleSections.map(category => {
          const images = work.images.map((image, index) => ({ ...image, index })).filter(image => image.section === category)
          return <section className="work-gallery-section" key={category} aria-labelledby={`album-${category}`}>
            <header><h2 id={`album-${category}`}>{category}</h2></header>
            <div className="work-gallery-grid">{images.map(image => <figure key={image.src}>
              <button onClick={() => open(image.index)} aria-label={`放大查看：${image.caption}`}><img src={image.thumbnail} alt={`${work.title}，${image.caption}`} loading="lazy" decoding="async" /><span><Maximize2 size={15} /></span></button>
              <figcaption>{image.caption}</figcaption>
            </figure>)}</div>
          </section>
        })}
        <Link to="/" className="work-gallery-back-bottom"><ArrowLeft size={15} /> 浏览其他作品</Link>
      </main>
      <Footer />
      {selection && <WorkImageViewer selection={selection} setSelection={setSelection} onClose={() => setSelection(null)} />}
    </div>
  )
}
