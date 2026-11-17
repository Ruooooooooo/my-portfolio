import React, { useEffect, useMemo, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Camera } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// ==========================================
// 🚀 神级组件 1：薛定谔的乱码文本 
// ==========================================
const DecryptText = ({ text, as: Component = "span", className }) => {
  const [displayText, setDisplayText] = useState(text);
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+/?=";
  const isAnimating = useRef(false);

  const triggerGlitch = () => {
    if (isAnimating.current || !text) return;
    isAnimating.current = true;
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplayText((prev) =>
        text
          .split("")
          .map((letter, index) => {
            if (index < iteration || letter === " ") return text[index];
            return letters[Math.floor(Math.random() * letters.length)];
          })
          .join("")
      );
      if (iteration >= text.length) {
        clearInterval(interval);
        isAnimating.current = false;
        setDisplayText(text);
      }
      iteration += 1 / 2;
    }, 30);
  };

  const handleMouseEnter = () => {
    if (Math.random() < 0.05) triggerGlitch();
  };

  useEffect(() => {
    const randomTimer = setInterval(() => {
      if (Math.random() < 0.02) triggerGlitch();
    }, 8000);
    return () => clearInterval(randomTimer);
  }, [text]);

  return (
    <Component onMouseEnter={handleMouseEnter} className={className}>
      {displayText}
    </Component>
  );
};

function Gallery() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const heroImage = '/images/gallery/hero.jpg'; 

  const photos = useMemo(() => {
    const originalPhotos = [
      '/images/gallery/1.jpg', '/images/gallery/2.jpg', '/images/gallery/3.jpg', '/images/gallery/4.jpg', '/images/gallery/5.jpg',
      '/images/gallery/6.jpg', '/images/gallery/7.jpg', '/images/gallery/8.jpg', '/images/gallery/9.jpg', '/images/gallery/10.jpg',
      '/images/gallery/11.jpg', '/images/gallery/12.jpg', '/images/gallery/13.jpg', '/images/gallery/14.jpg', '/images/gallery/15.jpg',
      '/images/gallery/16.jpg', '/images/gallery/17.jpg', '/images/gallery/18.jpg', '/images/gallery/19.jpg', '/images/gallery/20.jpg',
      '/images/gallery/21.jpg', '/images/gallery/22.jpg', '/images/gallery/23.jpg', '/images/gallery/24.jpg', '/images/gallery/25.jpg',
      '/images/gallery/26.jpg', '/images/gallery/27.jpg', '/images/gallery/28.jpg', '/images/gallery/29.jpg', '/images/gallery/30.jpg',
      '/images/gallery/31.jpg', '/images/gallery/32.jpg', '/images/gallery/33.jpg', '/images/gallery/34.jpg', '/images/gallery/35.jpg',
      '/images/gallery/36.jpg', '/images/gallery/37.jpg', '/images/gallery/38.jpg', '/images/gallery/39.jpg', '/images/gallery/40.jpg',
      '/images/gallery/41.jpg', '/images/gallery/42.jpg', '/images/gallery/43.jpg', '/images/gallery/44.jpg', '/images/gallery/45.jpg',
      '/images/gallery/46.jpg', '/images/gallery/47.jpg', '/images/gallery/48.jpg', '/images/gallery/49.jpg', '/images/gallery/50.jpg',
      '/images/gallery/51.jpg', '/images/gallery/52.jpg', '/images/gallery/53.jpg', '/images/gallery/54.jpg', '/images/gallery/55.jpg',
      '/images/gallery/56.jpg', '/images/gallery/57.jpg', '/images/gallery/58.jpg', '/images/gallery/59.jpg', '/images/gallery/60.jpg',
      '/images/gallery/61.jpg', '/images/gallery/62.jpg', '/images/gallery/63.jpg', '/images/gallery/64.jpg', '/images/gallery/65.jpg',
      '/images/gallery/66.jpg', '/images/gallery/67.jpg', '/images/gallery/68.jpg', '/images/gallery/69.jpg', '/images/gallery/70.jpg',
      '/images/gallery/71.jpg', '/images/gallery/72.jpg', '/images/gallery/73.jpg', '/images/gallery/74.jpg', '/images/gallery/75.jpg',
      '/images/gallery/76.jpg', '/images/gallery/77.jpg', '/images/gallery/78.jpg', '/images/gallery/79.jpg', '/images/gallery/80.jpg',
      '/images/gallery/81.jpg', '/images/gallery/82.jpg', '/images/gallery/83.jpg', '/images/gallery/84.jpg', '/images/gallery/85.jpg',
      '/images/gallery/86.jpg', '/images/gallery/87.jpg', '/images/gallery/88.jpg', '/images/gallery/89.jpg', '/images/gallery/90.jpg',
      '/images/gallery/91.jpg', '/images/gallery/92.jpg', '/images/gallery/93.jpg', '/images/gallery/94.jpg', '/images/gallery/95.jpg',
      '/images/gallery/96.jpg', '/images/gallery/97.jpg', '/images/gallery/98.jpg', '/images/gallery/99.jpg', '/images/gallery/100.jpg',
      '/images/gallery/101.jpg', '/images/gallery/102.jpg', '/images/gallery/103.jpg', '/images/gallery/104.jpg',
    ];

    const shuffled = [...originalPhotos];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    return shuffled;
  }, []);

  return (
    <div className="portfolio-collection-page min-h-screen flex flex-col bg-zinc-50 text-gray-900 selection:bg-zinc-900 selection:text-white">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="mb-12 md:mb-20">
            <Link to="/" className="inline-flex items-center text-gray-500 hover:text-gray-900 transition-colors mb-8 group">
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              <DecryptText text="返回首页" />
            </Link>
            <header className="project-page-header">
            <h1 className="text-3xl md:text-4xl font-bold flex items-center gap-4 cursor-default">
              <Camera className="w-8 h-8 md:w-10 md:h-10 text-gray-400" />
              <DecryptText text="光影日常 / Photography" />
            </h1>
            <p className="mt-4 text-gray-500 text-sm md:text-base max-w-2xl cursor-default">
              <DecryptText text="这里没有复杂的交互逻辑，只有我平时记录的一些瞬间。构图、色彩与光影的练习场。" />
            </p>
            </header>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="collection-frame w-full mb-8 overflow-hidden bg-white"
          >
            {/* 恢复清爽 */}
            <img
              src={heroImage}
              alt="Featured Landscape"
              className="w-full max-h-[60vh] object-cover"
            />
          </motion.div>

          <div className="columns-2 lg:columns-3 xl:columns-4 gap-3 sm:gap-6">
            {photos.map((src, index) => (
              <motion.div
                key={src}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "50px" }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="collection-frame break-inside-avoid inline-block w-full mb-3 sm:mb-6 transition-all duration-500 group bg-white overflow-hidden"
              >
                {/* 恢复清爽，保留原有的 hover 放大效果 */}
                <img 
                  src={src} 
                  alt={`Photography ${index + 1}`}
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
              </motion.div>
            ))}
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Gallery;
