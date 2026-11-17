import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import '../styles/project-card.css'

export default function ProjectCard({ project }) {
  return (
    <motion.article
      data-project-id={project.id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.35 }}
      className="work-pass"
    >
      <Link to={project.href || `/project/${project.id}`} className="work-pass-link" aria-labelledby={`work-pass-${project.id}`}>
        <div className="work-pass-image">
          <img src={project.coverImage || project.image} alt="" decoding="async" />
        </div>
        <h3 id={`work-pass-${project.id}`} className="work-pass-name">{project.title}</h3>
        <p className="work-pass-intro">{project.cardDescription || project.description}</p>
        <span className="work-pass-stripe" aria-hidden="true" />
        <span className="work-pass-rule" aria-hidden="true" />
        <span className="work-pass-divider" aria-hidden="true" />
        <span className="work-pass-square" aria-hidden="true" />
      </Link>
    </motion.article>
  )
}
