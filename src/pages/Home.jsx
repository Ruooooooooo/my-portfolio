import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Github, Mail, Linkedin, Globe, Crosshair, Camera, Gamepad2, BookOpen } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import profileData from '../data/profile.json';
import TechStack from "../components/TechStack";
import { allWorks, groups } from '../data/portfolio';

const orderedGroups = ['rendering', 'interaction', 'experience'].map(id => groups.find(group => group.id === id));
const homeProjects = allWorks.map(work => ({ ...work, coverImage: work.cover }));

const Home = () => {
  const { hash } = useLocation();
  const linkedGroup = orderedGroups.find(group => hash === '#' + group.id);
  const [activeGroup, setActiveGroup] = useState(linkedGroup?.id || 'all');
  React.useEffect(() => {
    if (linkedGroup) {
      setActiveGroup(linkedGroup.id);
      document.getElementById('project-groups')?.scrollIntoView();
    }
  }, [linkedGroup]);
  const visibleGroups = activeGroup === 'all' ? orderedGroups : orderedGroups.filter(group => group.id === activeGroup);
  return (
    <div className="min-h-screen flex flex-col lg:flex-row font-sans bg-black">
      
      {/* =======================
          LEFT HERO SECTION 
          (黑色区域 - 暗黑控制台)
         ======================= */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
        className="relative w-full lg:w-[38%] bg-black text-white min-h-screen lg:h-screen lg:sticky lg:top-0 flex flex-col justify-center p-8 lg:p-16 border-r border-zinc-800 overflow-hidden"
      >
        
        {/* --- INDUSTRIAL FRAME SYSTEM (白色线条框架) --- */}
        <div className="absolute top-20 left-6 w-8 h-8 border-l-2 border-t-2 border-white/80"></div>
        <div className="absolute top-20 left-16 text-[10px] font-mono tracking-widest text-zinc-500 mt-1">
          RAW_DATA // V.2.0
        </div>

        <div className="absolute top-20 right-6 w-8 h-8 border-r-2 border-t-2 border-white/80">
          <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-white"></div>
        </div>

        <div className="absolute bottom-6 left-6 w-8 h-8 border-l-2 border-b-2 border-white/80"></div>

        <div className="absolute bottom-6 right-6 w-8 h-8 border-r-2 border-b-2 border-white/80">
          <div className="absolute bottom-1 right-2 text-[10px] font-mono text-zinc-500">
            X: 001 Y: 004
          </div>
        </div>

        <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col gap-2 items-end opacity-30">
           {[...Array(10)].map((_, i) => (
             <div key={i} className={`h-[1px] bg-white ${i % 2 === 0 ? 'w-4' : 'w-2'}`}></div>
           ))}
        </div>

        {/* --- CONTENT --- */}
        <div className="relative z-10 max-w-lg mt-10 pb-20 lg:pb-0">
          
          <div className="mb-8 relative inline-block">
             <img 
               src={profileData.avatar} 
               alt="Profile" 
               className="w-24 h-24 object-cover grayscale border border-zinc-700 p-1 bg-zinc-900"
             />
             <div className="absolute -bottom-2 -right-2 text-[10px] bg-white text-black px-2 py-0.5 font-bold font-mono">
               IMG_01
             </div>
          </div>

          <h1 className="text-4xl lg:text-6xl font-bold tracking-tighter mb-4 text-white">
            {profileData.name}
          </h1>
          <div className="flex items-center gap-3 mb-8">
            <span className="h-[1px] w-8 bg-zinc-500"></span>
            <p className="text-xl text-zinc-400 font-light tracking-wide">
              {profileData.role}
            </p>
          </div>

          <p className="text-zinc-400 leading-relaxed max-w-sm mb-6 text-sm">
            {profileData.bio}
          </p>

          <div className="mb-10">
            <TechStack />
          </div>

          <div className="flex gap-5 text-zinc-500">
             {profileData.socialLinks.email && (
               <a href={`mailto:${profileData.socialLinks.email}`} className="hover:text-white transition-colors"><Mail size={20}/></a>
             )}
             {profileData.socialLinks.github && (
               <a href={profileData.socialLinks.github} target="_blank" rel="noreferrer" className="hover:text-white transition-colors"><Github size={20}/></a>
             )}
             {profileData.socialLinks.linkedin && (
               <a href={profileData.socialLinks.linkedin} target="_blank" rel="noreferrer" className="hover:text-white transition-colors"><Linkedin size={20}/></a>
             )}
          </div>
        </div>

        <div className="absolute bottom-10 left-16 flex items-center gap-2 text-zinc-600 animate-pulse">
           <Crosshair size={14} />
           <span className="text-[10px] tracking-widest font-mono">SCROLL TO EXPLORE</span>
           <ArrowDown size={14} />
        </div>

      </motion.div>


      {/* =======================
          RIGHT PROJECTS SECTION 
          (保持亮灰色 - 形成黑白切割)
         ======================= */}
      <div className="flex-1 bg-zinc-50 min-h-screen pt-16 px-6 lg:pt-24 lg:px-24 relative">
        
        {/* Header Line & Label */}
        <div className="w-full border-t border-dashed border-zinc-300 mb-10 relative">
           <span className="absolute -top-3 left-0 bg-zinc-50 pr-4 text-[10px] font-mono text-zinc-400 tracking-widest">
             [ PROJECT_INDEX // PHASE_01 ]
           </span>
        </div>

        {/* 🔥 重新设计：现代主义工业风摄影入口 🔥 */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <Link 
            to="/gallery" 
            // 1. 去掉大圆角，改为小圆角 rounded-sm，更直边
            // 2. 改为黑底白字 bg-zinc-950，去掉软阴影
            className="group relative flex flex-row items-center justify-between p-5 lg:p-6 w-full rounded-sm bg-zinc-950 border border-zinc-800 hover:border-zinc-400 transition-all duration-500 overflow-hidden"
          >
            <div className="flex items-center gap-5 relative z-10">
              {/* 图标区：从圆形改为带小圆角的正方形 */}
              <div className="w-12 h-12 rounded bg-zinc-900 flex items-center justify-center group-hover:bg-zinc-800 transition-colors shrink-0 border border-zinc-800">
                <Camera className="w-5 h-5 text-zinc-500 group-hover:text-white transition-colors" />
              </div>
              
              <div>
                {/* 标题文字：更硬朗的字体粗细，黑白灰配色 */}
                <h3 className="text-base lg:text-lg font-bold text-white tracking-tight">
                  RAW_GALLERY // 光影日常
                </h3>
                {/* 辅助文字：全用等宽字体 (font-mono) 和大写，像系统日志一样 */}
                <p className="text-[11px] font-mono text-zinc-500 mt-1 uppercase tracking-widest group-hover:text-zinc-400 transition-colors">
                  B-Side : 自己拍的摄影作品。
                </p>
              </div>
            </div>

            {/* 右侧交互区：极简设计，增加一个状态指示点 */}
            <div className="hidden sm:flex flex-row items-center gap-3 text-zinc-600 group-hover:text-white transition-colors font-mono text-xs pr-2 relative z-10">
              {/* 绿色状态点，像控制台的指示灯 */}
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
              STATUS: ACTIVE -&gt;
            </div>

            {/* 🔥 悬浮装饰：四角的细线条，呼应左侧框架风格，鼠标悬停时浮现 🔥 */}
            <div className="absolute top-0 left-0 w-2 h-2 border-l border-t border-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute top-0 right-0 w-2 h-2 border-r border-t border-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 border-l border-b border-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 border-r border-b border-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </Link>
        </motion.div>

        {/* 小作品集合入口：与摄影入口同一套视觉语言 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-6"
        >
          <Link
            to="/mini-labs"
            className="group relative flex flex-row items-center justify-between p-5 lg:p-6 w-full rounded-sm bg-zinc-950 border border-zinc-800 hover:border-zinc-400 transition-all duration-500 overflow-hidden"
          >
            <div className="flex items-center gap-5 relative z-10">
              <div className="w-12 h-12 rounded bg-zinc-900 flex items-center justify-center group-hover:bg-zinc-800 transition-colors shrink-0 border border-zinc-800">
                <Gamepad2 className="w-5 h-5 text-zinc-500 group-hover:text-white transition-colors" />
              </div>
              <div>
                <h3 className="text-base lg:text-lg font-bold text-white tracking-tight">
                  MINI_LABS // 小作品集合
                </h3>
                <p className="text-[11px] font-mono text-zinc-500 mt-1 uppercase tracking-widest group-hover:text-zinc-400 transition-colors">
                  B-Side : 一些还没长成项目的想法，先跑起来。
                </p>
              </div>
            </div>
            <div className="hidden sm:flex flex-row items-center gap-3 text-zinc-600 group-hover:text-white transition-colors font-mono text-xs pr-2 relative z-10">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
              STATUS: PLAYABLE -&gt;
            </div>
            <div className="absolute top-0 left-0 w-2 h-2 border-l border-t border-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute top-0 right-0 w-2 h-2 border-r border-t border-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 border-l border-b border-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 border-r border-b border-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </Link>
        </motion.div>

        <Link to="/learning" className="group mb-6 flex items-center gap-5 rounded-sm border border-zinc-300 bg-white p-5 transition-colors hover:border-zinc-900 lg:p-6">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded border border-zinc-200 bg-zinc-50 transition-colors group-hover:bg-zinc-950 group-hover:text-white">
            <BookOpen size={20} />
          </span>
          <div>
            <h3 className="text-base font-bold tracking-tight text-zinc-950 lg:text-lg">LEARNING // 学习</h3>
            <p className="mt-1 font-mono text-[11px] tracking-widest text-zinc-600">B-SIDE：自己学东西的时候，顺手做成了网站。</p>
          </div>
          <span className="ml-auto hidden pr-2 font-mono text-xs text-zinc-600 sm:block">OPEN LIBRARY -&gt;</span>
        </Link>

        <nav id="project-groups" aria-label="作品分组" className="scroll-mt-8 flex flex-wrap gap-x-6 gap-y-3 border-b border-zinc-300 pb-4 mb-6 font-mono text-xs">
          {[{ id: 'all', short: '全部作品' }, ...orderedGroups].map(group => (
            <button key={group.id} onClick={() => setActiveGroup(group.id)} aria-pressed={activeGroup === group.id}
              className={`relative py-1 transition-colors ${activeGroup === group.id ? 'text-zinc-950 font-semibold after:absolute after:left-0 after:right-0 after:-bottom-[17px] after:h-px after:bg-zinc-950' : 'text-zinc-400 hover:text-zinc-900'}`}>
              {group.short}
            </button>
          ))}
        </nav>
        <div className="space-y-24 lg:space-y-32 pb-20">
          {visibleGroups.map(group => (
            <section key={group.id} aria-labelledby={`group-${group.id}`}>
              <header className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-8">
                <h2 id={`group-${group.id}`} className="text-base font-bold text-zinc-900">{group.label}</h2>
                <span className="text-[9px] font-mono tracking-widest text-zinc-400">[ {group.english} ]</span>
                <span aria-hidden="true" className="flex-1 min-w-[24px] border-t border-dashed border-zinc-300" />
              </header>
              <div className="grid grid-cols-1 gap-y-9 lg:gap-y-10">
                {homeProjects.filter(project => project.group === group.id).map((project, index) => (
                  <ProjectCard key={project.id} project={project} index={index} />
                ))}
              </div>
            </section>
          ))}
        </div>

      </div>

    </div>
  );
};

export default Home;
