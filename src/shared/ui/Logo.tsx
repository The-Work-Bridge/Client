 import myLogo from '@/assets/images/logo.svg';

const Logo = () => (
  <div className="flex items-center gap-2 cursor-pointer">
    
      <img src={myLogo} alt="WorkBridge Logo" className="w-16 h-16 object-contain" />
    
    
    <div className="flex flex-col">
      <span className="text-[22px] font-extrabold text-[#111827] leading-none tracking-tight">WorkBridge</span>
      <span className="text-[9px] text-[#6B7280] leading-none mt-1">Connect talent. Get work done.</span>
    </div>
  </div>
);

export default Logo;