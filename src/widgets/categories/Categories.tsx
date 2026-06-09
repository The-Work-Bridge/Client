import codeIcon from '@/assets/images/code.svg';
import megaphoneIcon from '@/assets/images/megaphone.svg';
import musicIcon from '@/assets/images/music.svg';
import aiIcon from '@/assets/images/ai.svg';
import businessIcon from '@/assets/images/business.svg';
import videoIcon from '@/assets/images/video.svg';

const Categories = () => {
  const categories = [
    { name: "Програмування та\nIT", iconSrc: codeIcon },
    { name: "Цифровий маркетинг", iconSrc: megaphoneIcon },
    { name: "Музика та\nАудіо", iconSrc: musicIcon },
    { name: "Послуги ШІ", iconSrc: aiIcon },
    { name: "Бізнес", iconSrc: businessIcon },
    { name: "Відео та Анімація", iconSrc: videoIcon },
  ];

  return (
    <div className="relative mt-[40px] z-20 px-4 sm:px-8 ">

      <div className="
      
        flex flex-wrap
        gap-6 sm:gap-10
        justify-center
      ">

        {categories.map((cat, idx) => (
          <div
            key={idx}
            className="
              relative
              bg-white
              rounded-[16px]
              border border-[#F3F4F6]
              shadow-[0_8px_24px_rgba(0,0,0,0.18)]
              p-5
              flex flex-col items-start
              gap-4
              cursor-pointer
              transition-all duration-300
              hover:-translate-y-1
              hover:shadow-[0_12px_30px_rgba(0,0,0,0.10)]
              hover:bg-[radial-gradient(circle_at_center,rgba(255,107,158,0.12),transparent_65%)]
              overflow-hidden

              w-[calc(50%-12px)]
              sm:flex-1
              min-w-[110px]
            "
          >
          
            <div className="
              absolute inset-0 opacity-0
              hover:opacity-100 transition-opacity duration-300
              bg-[radial-gradient(circle_at_center,rgba(255,107,158,0.18),transparent_65%)]
            " />

            <img
              src={cat.iconSrc}
              alt={cat.name}
              className="w-9 h-9 object-contain relative z-10"
            />

          
            <span className="text-[16px] font-semibold text-[#111827] leading-snug relative z-10 whitespace-pre-line">
              {cat.name}
            </span>

          </div>
        ))}

      </div>
    </div>
  );
};

export default Categories;