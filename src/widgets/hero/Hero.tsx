import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';

const Hero = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    navigate(`/search?q=${encodeURIComponent(suggestion)}`);
  };

  const suggestions = [
    "Публікація книг",
    "UGC відео",
    "Відеомонтаж",
    "Ігровий дизайн",
    "Веб-розробка",
    "SEO оптимізація"
  ];

  return (
   <div className="relative min-h-[640px] md:h-[480px] w-full flex flex-col justify-center px-5 sm:px-8 lg:px-[120px] pt-14 pb-10 lg:pb-[90px] bg-[#1E1E1E] overflow-hidden font-sans font-medium">

      <img
        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"
        alt="Фрілансери за роботою"
        className="absolute inset-0 w-full h-full object-cover opacity-60"
      />

      <div className="absolute inset-0 bg-black/40"></div>

      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent"></div>

      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-[#FF6B9E]/20 blur-[140px] rounded-full pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-[800px]">

        <h1 className="text-[40px] sm:text-[56px] lg:text-[76px] font-bold text-white mb-8 leading-[1.1] tracking-tight max-w-[700px]">
          Наші експерти <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF9B6A] to-[#FF6B9E]">
            зроблять усе за вас
          </span>
        </h1>

        <form 
          onSubmit={handleSearch} 
          className="w-full max-w-[600px] mb-8 rounded-[25px] border-2 border-transparent bg-clip-padding relative"
        >
            <div
                className="absolute inset-0 rounded-[25px] p-[2px] pointer-events-none"
                style={{
                  background: "linear-gradient(to right, #FF9B6A, #FF6B9E)",
                  WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                  WebkitMaskComposite: "xor",
                  maskComposite: "exclude",
                }}
            />

            <div className="relative flex items-center overflow-hidden rounded-[23px] bg-black/20 backdrop-blur-sm">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Що ви шукаєте?"
                  className="w-full h-[56px] sm:h-[60px] pl-5 sm:pl-6 pr-[64px] bg-transparent text-white placeholder-white/70 focus:outline-none"
                />
                <button 
                  type="submit" 
                  className="absolute right-0 top-0 h-full w-[64px] bg-gradient-to-r from-[#FF9B6A] to-[#FF6B9E] flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <Search className="w-5 h-5 text-white" />
                </button>
            </div>
        </form>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4 group">
          {suggestions.map((item) => (
            <button
              key={item}
              onClick={() => handleSuggestionClick(item)}
              type="button"
              className="
                px-5 py-3 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md 
                text-white text-[14px] sm:text-[15px] font-semibold 
                flex items-center gap-2.5 
                transition-all duration-300 ease-out
                hover:bg-white/20 hover:scale-105 hover:-translate-y-1 hover:border-[#FF6B9E]/50 hover:shadow-[0_8px_20px_rgba(255,107,158,0.2)]
                group-hover:opacity-40 hover:!opacity-100
              "
            >
              <ArrowUpRight className="w-4 h-4 text-[#FF9B6A]" />
              {item}
            </button>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Hero;