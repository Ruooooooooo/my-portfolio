import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Gamepad2, ArrowUpRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import games from '../data/miniGames.json';

// ==========================================
// 小作品集合页 / PLAYGROUND
// 视觉沿用主页：黑底终端 header + 亮灰内容区 + 等宽大写小字 + 状态灯
// 新作品只需往 src/data/miniGames.json 加一条，这里自动渲染
// ==========================================
function MiniGames() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 font-sans">
      <Navbar />

      <main>
        {/* ===== 黑色终端感 header ===== */}
        <div className="bg-black text-white px-6 pt-28 pb-16 lg:px-24 lg:pt-36 lg:pb-20 relative overflow-hidden">
          <div className="absolute top-10 right-10 text-[10px] font-mono tracking-widest text-zinc-600">
            SYS.INDEX / PLAYGROUND
          </div>
          <div className="absolute top-28 left-6 w-8 h-8 border-l-2 border-t-2 border-white/30"></div>

          <div className="max-w-5xl relative z-10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[11px] font-mono tracking-widest text-zinc-500 hover:text-white transition-colors mb-10"
            >
              <ArrowLeft size={13} /> RETURN_TO_INDEX
            </Link>

            <div className="flex items-center gap-4 mb-5">
              <Gamepad2 className="w-9 h-9 text-zinc-500" strokeWidth={1.5} />
              <h1 className="text-4xl md:text-6xl font-light tracking-tight">
                MINI_LABS <span className="text-zinc-600">//</span> 小作品集合
              </h1>
            </div>

            <p className="text-zinc-500 text-sm md:text-base max-w-2xl font-mono leading-relaxed">
              一些还没长成完整项目的想法，先在这里跑起来。
              <br className="hidden md:block" />
              点开卡片就能玩，手机和电脑都可以试。
            </p>

            <div className="mt-10 flex items-center gap-3 text-[10px] font-mono tracking-widest text-zinc-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
              SYSTEM ONLINE — {String(games.length).padStart(2, '0')} ENTRIES MOUNTED
            </div>
          </div>
        </div>

        {/* ===== 亮灰内容区 ===== */}
        <div className="px-6 py-16 lg:px-24 lg:py-24">
          <div className="w-full border-t border-dashed border-zinc-300 mb-10 relative">
            <span className="absolute -top-3 left-0 bg-zinc-50 pr-4 text-[10px] font-mono text-zinc-400 tracking-widest">
              [ ENTRY_LIST // PHASE_00 ]
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-7">
            {games.map((game, index) => (
              <motion.a
                key={game.id}
                href={game.path}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25 }}
                className="group relative bg-white rounded-sm border border-zinc-200 hover:border-zinc-800 transition-all duration-500 overflow-hidden flex flex-col"
              >
                {/* 顶部主题色细条：每个游戏保留自己的主题 */}
                <div className="h-1 w-full" style={{ backgroundColor: game.accent }}></div>

                {/* 作品首页图 */}
                <div
                  className="w-full aspect-[2/1] border-b border-zinc-200 relative overflow-hidden"
                  style={{ backgroundColor: game.paper }}
                >
                  {game.cover ? (
                    <img
                      src={game.cover}
                      alt={game.title}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-[11px] font-mono tracking-[0.3em] uppercase" style={{ color: game.accent }}>
                        {game.subtitle}
                      </span>
                    </div>
                  )}
                  <span className="absolute bottom-2 right-3 text-[10px] font-mono bg-white/85 px-1.5 py-0.5" style={{ color: game.accent }}>
                    NO.{game.no}
                  </span>
                </div>

                <div className="p-5 lg:p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg lg:text-xl font-bold text-zinc-900 tracking-tight group-hover:text-black">
                        {game.title}
                      </h2>
                      <p className="text-[11px] font-mono text-zinc-400 mt-1 uppercase tracking-widest">
                        {game.tagline}
                      </p>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-zinc-300 group-hover:text-zinc-900 transition-colors shrink-0 mt-1" />
                  </div>

                  <p className="text-sm text-zinc-500 leading-relaxed mt-4 flex-1">
                    {game.desc}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-5">
                    {game.tags.map((tag) => (
                      <span key={tag} className="text-[10px] font-mono tracking-wide text-zinc-500 border border-zinc-200 px-2 py-1 rounded-sm">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-zinc-100">
                    <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-zinc-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                      {game.status} · {game.year}
                    </div>
                    <span className="text-[10px] font-mono tracking-widest text-zinc-400 group-hover:text-zinc-900 transition-colors">
                      进入作品 &gt;
                    </span>
                  </div>
                </div>

                {/* 四角细线装饰，呼应主页入口卡片 */}
                <div className="absolute top-1 left-0 w-2 h-2 border-l border-t border-transparent group-hover:border-zinc-500 transition-colors duration-500 pointer-events-none"></div>
                <div className="absolute top-1 right-0 w-2 h-2 border-r border-t border-transparent group-hover:border-zinc-500 transition-colors duration-500 pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-2 h-2 border-l border-b border-transparent group-hover:border-zinc-500 transition-colors duration-500 pointer-events-none"></div>
                <div className="absolute bottom-0 right-0 w-2 h-2 border-r border-b border-transparent group-hover:border-zinc-500 transition-colors duration-500 pointer-events-none"></div>
              </motion.a>
            ))}

            {games.length % 2 === 1 && (
              <div className="rounded-sm border border-dashed border-zinc-300 flex flex-col items-center justify-center min-h-[420px] text-zinc-300 gap-4">
                <div className="w-10 h-10 rounded-sm border border-dashed border-zinc-300 flex items-center justify-center text-xl font-mono">+</div>
                <p className="text-[10px] font-mono tracking-[0.25em] uppercase">SLOT RESERVED</p>
                <p className="text-[11px] font-mono text-zinc-400 tracking-wide">更多小作品，做了就往这里挂</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default MiniGames;
