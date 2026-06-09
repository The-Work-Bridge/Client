import { useRef } from "react";
import playIcon from "@/assets/images/play.svg";

const images = [
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71",
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
  "https://images.unsplash.com/photo-1556761175-4b46a572b786",
  "https://images.unsplash.com/photo-1553877522-43269d4ea984",
  "https://images.unsplash.com/photo-1551836022-d5d88e9218df",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c",
  "https://images.unsplash.com/photo-1552664730-d307ca884978",
];

const texts = [
  "Grow your business with AI",
  "How to scale your startup fast",
  "Freelancing tips for beginners",
  "Boost productivity with tools",
  "Design trends 2026",
  "Marketing strategies that work",
  "AI automation workflows",
  "Build passive income online",
];

type Direction = "left" | "right";

const Guides = () => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const scroll = (direction: Direction) => {
    if (!scrollRef.current) return;

    scrollRef.current.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  return (
    <div className="w-full px-4 sm:px-8 mt-10 mb-16">
      <div className="max-w-[1400px] mx-auto bg-white rounded-3xl border border-[#E5E7EB] shadow-sm p-6 sm:p-10">

        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <h2 className="text-[26px] sm:text-[40px] font-bold text-[#111827]">
              Гайди та поради для вашого успіху
            </h2>

            <button className="
              w-full sm:w-auto
              px-6 py-3 sm:py-2
                text-[16px] sm:text-[22px]
              rounded-full
              border border-[#E5E7EB]
              bg-white
              hover:border-[#FF6B9E]
              hover:text-[#FF6B9E]
              transition
            ">
              View All
            </button>
          </div>

          <div className="mt-3 h-0.5 w-full bg-gradient-to-r from-[#FF9B6A] to-[#FF6B9E]" />
        </div>

        <div className="relative flex items-center">

          <div className="flex items-center justify-center w-16 sm:w-24">
            <button
              onClick={() => scroll("left")}
              className="
                w-12 h-12 sm:w-14 sm:h-14
                bg-white
                rounded-full
                shadow-md
                border border-[#E5E7EB]
                flex items-center justify-center
                hover:scale-105 transition
              "
            >
              <img src={playIcon} className="w-5 h-5 rotate-180" />
            </button>
          </div>

         
          <div
            ref={scrollRef}
            className="
              flex gap-5
              overflow-x-auto
              scroll-smooth
              no-scrollbar
              snap-x snap-mandatory
              px-2
              flex-1
            "
            style={{ scrollbarWidth: "none" }}
          >
            {texts.map((text, idx) => (
              <div
                key={idx}
                className="
                  min-w-[260px]
                  h-[330px]
                  rounded-2xl
                  overflow-hidden
                  border border-[#E5E7EB]
                  bg-white
                  snap-center
                  group
                  hover:shadow-lg
                  transition
                  flex flex-col
                "
              >

             
                <div className="h-[60%] relative overflow-hidden">

                  <div
                    className="
                      absolute inset-0
                      bg-cover bg-center
                      transition
                      duration-300
                      group-hover:blur-sm
                      scale-105
                    "
                    style={{ backgroundImage: `url(${images[idx]})` }}
                  />

                  <div className="absolute inset-0 group-hover:bg-black/20 transition" />

                  <button className="
                    absolute inset-0 m-auto
                    w-fit h-fit
                    px-5 py-1.5
                    border border-white
                    text-white
                    rounded-full
                    opacity-0 group-hover:opacity-100
                    backdrop-blur-sm
                    transition
                  ">
                    View
                  </button>
                </div>

              
                <div className="h-[40%] p-4 flex items-center">
                  <p className="text-[#111827] font-medium text-[24px]">
                    {text}
                  </p>
                </div>

              </div>
            ))}
          </div>

         
          <div className="flex items-center justify-center w-16 sm:w-24">
            <button
              onClick={() => scroll("right")}
              className="
                w-12 h-12 sm:w-14 sm:h-14
                bg-white
                rounded-full
                shadow-md
                border border-[#E5E7EB]
                flex items-center justify-center
                hover:scale-105 transition
              "
            >
              <img src={playIcon} className="w-5 h-5" />
            </button>
          </div>

        </div>
      </div>

      
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default Guides;