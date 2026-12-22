import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import '../styles/project-card.css'

// 封面之外再挑两个有差异的视角，避免同一场景连续出现。
const alternateViews = {
  palace: [19, 5],
  cloudpost: [10, 23],
  water: [12, 16],
  unraveling: [3, 5],
  'mono-city': [3, 4],
}

export default function ProjectCard({ project, index }) {
  const [choice, setChoice] = useState(0)
  const views = project.isTechnical
    ? [project.coverIndex, ...(alternateViews[project.id] || [])].map(i => project.images[i]).filter(Boolean)
    : []
  const view = views[choice]
  const cover = view?.thumbnail || project.cover
  const full = view?.src || (project.id === 'tea-room' && project.images[0].src)
  const titleId = `card-title-${project.id}`
  const series = project.english || (project.group === 'interaction' ? 'INTERACTION' : 'SPACE & PLAY')

  return (
    <article data-project-id={project.id} className="work-preview">
      <Link className="work-preview-link" to={project.href} aria-labelledby={titleId}>
        <div className="work-spine" aria-hidden="true">
          <span className="work-serial">{String(index + 1).padStart(2, '0')}</span>
          <span className="work-axis" />
          <span className="work-series">{series}</span>
          <span className="work-cross" />
        </div>
        <picture className="work-preview-art">
          {full && (
            <source
              media="(min-width: 1472px), (min-width: 768px) and (max-width: 1023px), (min-resolution: 1.5dppx)"
              srcSet={full}
            />
          )}
          <img
            src={cover}
            alt={view?.caption || ''}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
        </picture>
        <div className="work-preview-info">
          <h3 id={titleId}>{project.title}</h3>
          <div className="work-caption">
            <p>{project.subtitle}</p>
            <span>{project.tags.join('　/　')}</span>
          </div>
        </div>
        <div className="work-corner" aria-hidden="true">
          <ArrowUpRight strokeWidth={1.5} strokeLinecap="square" strokeLinejoin="miter" />
        </div>
      </Link>
      {views.length > 1 ? (
        <div className="work-preview-options" role="group" aria-label={project.title + '封面预览'}>
          {views.map((image, i) => (
            <button
              key={image.src}
              aria-label={image.caption}
              title={image.caption}
              aria-pressed={i === choice}
              onClick={() => setChoice(i)}
              onPointerEnter={event => { if (event.pointerType === 'mouse') setChoice(i) }}
            >
              <img src={image.thumbnail} loading="lazy" alt="" />
            </button>
          ))}
        </div>
      ) : (
        <div className="work-index-count"><span>{String(project.imageCount).padStart(2, '0')} IMAGES</span></div>
      )}
    </article>
  )
}
