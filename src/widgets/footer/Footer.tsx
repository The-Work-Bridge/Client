import Logo from "@/shared/ui/Logo";

const Footer = () => {
  const Title = ({ children }: { children: React.ReactNode }) => (
    <h4 className="font-bold text-[16px] mb-6 bg-gradient-to-r from-[#FF9B6A] to-[#FF6B9E] bg-clip-text text-transparent">
      {children}
    </h4>
  );

  const LinkList = ({ links }: { links: string[] }) => (
    <ul className="space-y-4">
      {links.map((link, idx) => (
        <li key={idx}>
          <a
            href="#"
            className="text-[14px] text-[#4B5563] hover:text-[#111827] transition-colors"
          >
            {link}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <footer className="w-full px-4 sm:px-8 pb-10">

      
      <div className="max-w-[1400px] mx-auto bg-[#FFFFFF] isolate opacity-100 border border-[#E5E7EB] shadow-[0_8px_24px_rgba(0,0,0,0.08)] rounded-[24px] pt-16 pb-8 px-6 sm:px-12 lg:px-[120px]">
       
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-16">

          <div>
            <Title>Категорії</Title>
            <LinkList
              links={[
                "Графіка та дизайн",
                "Цифровий маркетинг",
                "Тексти та переклад",
                "Відео та анімація",
                "Музика та аудіо",
                "Програмування та IT",
                "Послуги ШІ",
                "Консалтинг",
                "Дані",
                "Бізнес",
                "Особистий розвиток та хобі",
                "Фотографія",
                "Фінанси",
                "Проєкти під ключ",
                "Каталоги послуг",
              ]}
            />
          </div>

          <div>
            <Title>Для замовників</Title>
            <LinkList
              links={[
                "Як працює Bridge?",
                "Посібник з якості",
                "Гайди Bridge",
                "Відповіді Bridge",
              ]}
            />
          </div>

          <div>
            <Title>Для фрілансерів</Title>
            <LinkList
              links={[
                "Стати фрілансером Bridge",
                "Стати агентством",
                "Спільнота",
                "Форум",
                "Події",
              ]}
            />
          </div>

          <div>
            <Title>Бізнес-рішення</Title>
            <LinkList
              links={[
                "BridgePro",
                "Управління проєктами",
                "Підбір експертів",
                "Відділ продажів",
              ]}
            />
          </div>

          <div>
            <Title>Компанія</Title>
            <LinkList
              links={[
                "Про Bridge",
                "Довідковий центр",
                "Кар'єра",
                "Умови використання",
                "Політика конфіденційності",
                "Партнерство",
                "Запросити друга",
                "Преса та новини",
                "Для інвесторів",
              ]}
            />
          </div>

        </div>

      
        <div className="flex flex-col md:flex-row justify-between items-center border-t border-[#F3F4F6] pt-8 gap-4">

          <Logo />

          <div className="flex items-center gap-6">

            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#FCE7F3] text-[#FF6B9E] flex items-center justify-center font-bold text-sm cursor-pointer hover:bg-[#FF6B9E] hover:text-white transition-colors">
                f
              </div>

              <div className="w-8 h-8 rounded-full bg-[#FCE7F3] text-[#FF6B9E] flex items-center justify-center font-bold text-sm cursor-pointer hover:bg-[#FF6B9E] hover:text-white transition-colors">
                in
              </div>

              <div className="w-8 h-8 rounded-full bg-[#FCE7F3] text-[#FF6B9E] flex items-center justify-center font-bold text-sm cursor-pointer hover:bg-[#FF6B9E] hover:text-white transition-colors">
                t
              </div>
            </div>

            <span className="text-[13px] text-[#6B7280]">
              © WorkBridge. Усі права захищено. 2026
            </span>

          </div>

        </div>

      </div>
    </footer>
  );
};

export default Footer;