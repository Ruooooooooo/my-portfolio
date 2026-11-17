import React, { useEffect, useRef } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'
import '../styles/technical-art.css'

export default function WorkImageViewer({ selection, setSelection, onClose }) {
  const panel = useRef(null)
  const closeButton = useRef(null)
  const { work, index } = selection
  const image = work.images[index]
  const move = (step) => setSelection(current => ({ ...current, index: (current.index + step + current.work.images.length) % current.work.images.length }))

  useEffect(() => {
    const previousFocus = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
      if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
      if (event.key === 'Tab') {
        const buttons = panel.current?.querySelectorAll('button:not([disabled]), a[href]')
        if (!buttons?.length) return
        const first = buttons[0], last = buttons[buttons.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus()
    }
  }, [])

  return (
    <div className="ta-viewer" ref={panel} role="dialog" aria-modal="true" aria-labelledby="ta-viewer-title" onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <header className="ta-viewer-header">
        <div><span className="ta-eyebrow">{work.category}</span><h2 id="ta-viewer-title">{work.title}</h2></div>
        <button ref={closeButton} className="ta-icon-button" onClick={onClose} aria-label="关闭大图"><X size={23} /></button>
      </header>
      <div className="ta-viewer-stage">
        <button className="ta-icon-button ta-viewer-previous" onClick={() => move(-1)} aria-label="上一张"><ChevronLeft size={27} /></button>
        <img src={image.src} alt={`${work.title}，${image.caption}`} />
        <button className="ta-icon-button ta-viewer-next" onClick={() => move(1)} aria-label="下一张"><ChevronRight size={27} /></button>
      </div>
      <footer className="ta-viewer-caption">
        <p><span>{String(index + 1).padStart(2, '0')} / {String(work.images.length).padStart(2, '0')}</span>{image.caption}</p>
        <a href={image.src} target="_blank" rel="noreferrer">单独打开图片 <ArrowUpRight size={15} /></a>
      </footer>
    </div>
  )
}
