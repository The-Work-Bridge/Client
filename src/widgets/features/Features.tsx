import { Link } from 'react-router-dom';
import gridIcon from '@/assets/images/grid.svg';
import gameIcon from '@/assets/images/game.svg';
import statIcon from '@/assets/images/stat.svg';

const Features = () => {
  return (
    <div className="w-full px-4 sm:px-8 mt-12">

      <div className="max-w-[1400px] mx-auto w-full bg-white rounded-[24px] shadow-sm border border-[#E5E7EB] p-6 sm:p-10">

        <div className="pb-6">

          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">

            <h2 className="text-[24px] sm:text-[40px] font-bold text-[#111827] leading-tight">
              Зробіть це можливим з WorkBridge
            </h2>

            <Link 
              to="/register" 
              className="
                w-full sm:w-auto
                px-5 sm:px-6 py-3 sm:py-2 rounded-full
                text-[16px] sm:text-[22px]
                border border-[#E5E7EB]
                text-[#111827] font-medium
                hover:border-[#FF6B9E]
                hover:text-[#FF6B9E]
                transition-colors
                text-center
              "
            >
              Приєднатися
            </Link>

          </div>

          <div className="mt-3 h-[2px] rounded-full bg-gradient-to-r from-[#FF9B6A] to-[#FF6B9E]" />

        </div>

       
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 mt-6 sm:mt-8">

          <div className="flex flex-col gap-3 sm:gap-4">
            <img src={gridIcon} alt="Grid" className="w-10 sm:w-16 h-10 sm:h-16 object-contain" />
            <p className="text-[#4B5563] text-[16px] sm:text-[24px] font-medium leading-relaxed">
              Отримуйте доступ до найкращих талантів<br />у понад 700 категоріях
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:gap-4">
            <img src={gameIcon} alt="Game" className="w-10 sm:w-16 h-10 sm:h-16 object-contain" />
            <p className="text-[#4B5563] text-[16px] sm:text-[24px] font-medium leading-relaxed">
              Насолоджуйтесь простим та зручним<br />процесом підбору
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:gap-4">
            <img src={statIcon} alt="Stat" className="w-10 sm:w-16 h-10 sm:h-16 object-contain" />
            <p className="text-[#4B5563] text-[16px] sm:text-[24px] font-medium leading-relaxed">
              Отримуйте якісну роботу<br />швидко та в межах бюджету
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Features;