import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

const books = [
  {
    label: '01 / 技术美术 · GAME DEV', title: '游戏研发知识全书',
    description: '从光照、材质到游戏手感，边读边调实验参数，对照画面看变化。',
    href: '/study/gamedev/开始阅读.html', cover: '/study/gamedev/05-资源/照归/P35/View2.png',
    action: '开始阅读',
  },
  {
    label: '02 / 英语 · ENGLISH', title: 'English Reader · 照片背面',
    description: '从一张照片读起，听英语原声，跟读句子，再到街区里练习日常对话。',
    href: '/study/english/index.html', cover: '/study/english/images/street-library.png',
    action: '进入英语阅读',
  },
];

export default function Learning() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-8 text-zinc-950 sm:px-10 sm:py-14">
      <Link to="/" className="inline-flex items-center gap-2 font-mono text-sm hover:underline"><ArrowLeft size={16} /> 返回首页</Link>
      <h1 className="mb-8 mt-12 border-b border-zinc-300 pb-6 text-3xl font-bold tracking-tight sm:text-5xl">LEARNING <span className="text-zinc-400">//</span> 学习</h1>
      <div className="grid gap-6 md:grid-cols-2">
        {books.map(book => (
          <a key={book.href} href={book.href} className="group flex flex-col overflow-hidden rounded-sm border border-zinc-300 bg-white transition-colors hover:border-zinc-950">
            <div className="aspect-video overflow-hidden bg-zinc-100">
              <img src={book.cover} alt="" className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <span className="font-mono text-xs tracking-widest text-zinc-500">{book.label}</span>
              <h2 className="mb-3 mt-4 text-2xl font-bold">{book.title}</h2>
              <p className="mb-8 text-sm leading-7 text-zinc-600">{book.description}</p>
              <span className="mt-auto flex items-center justify-between border-t border-zinc-200 pt-4 text-sm font-semibold">{book.action}<ArrowUpRight size={18} /></span>
            </div>
          </a>
        ))}
      </div>
    </main>
  );
}
