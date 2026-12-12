import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import '../styles/project-card.css'

// 作品版面 / 构成主义
// 超大编号跨过黑白交界（反色混合），把黑块与白条缝成一个整体
export default function ProjectCard({ project, index = 0 }) {
  const groupNo = project.group === 'rendering' ? '01' : project.group === 'interaction' ? '02' : '03'
  const serial = String(index + 1).padStart(2, '0')

  return (
    <motion.article
      data-project-id={project.id}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.3 }}
      className="pass"
    >
      <Link to={project.href || `/project/${project.id}`} className="pass-link" aria-labelledby={`pass-title-${project.id}`}>
        {/* 黑色块：顶部档案 + 首页图，底部留白给跨界的超大编号 */}
        <div className="pass-black">
          <div className="pass-black-meta">
            <span>{project.isTechnical ? 'REALTIME / TECHNICAL ART' : 'DESIGN / SELECTED WORK'}</span>
            <span>{String(project.imageCount || 0).padStart(2, '0')} IMAGES</span>
          </div>
          <div className="pass-cover">
            <img src={project.cover || project.coverImage || project.image} alt="" decoding="async" />
          </div>
        </div>

        {/* 白色信息条：小档案 + 大标题 + 副题 + 标签 */}
        <div className="pass-white">
          <div className="pass-white-top">
            <span className="pass-code">{groupNo}—{serial}</span>
            <span className="pass-kind">{project.isTechnical ? 'RENDER' : 'PROJECT'}</span>
          </div>
          <h3 id={`pass-title-${project.id}`} className="pass-title">{project.title}</h3>
          {project.subtitle && <p className="pass-subtitle">{project.subtitle}</p>}
          <p className="pass-tags">{(project.tags || []).join(' · ')}</p>
        </div>

        {/* 超大编号：绝对定位跨过黑白交界，反色混合自动适配底色 */}
        <span className="pass-giant" aria-hidden="true">{serial}</span>
      </Link>
    </motion.article>
  )
}
