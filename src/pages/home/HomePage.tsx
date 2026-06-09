
import { useAuthStore } from "@/entities/user/model/authStore";

import Header from "@/widgets/header/Header";
import Footer from "@/widgets/footer/Footer";

import Hero from "@/widgets/hero/Hero";
import Categories from "@/widgets/categories/Categories";
import Features from "@/widgets/features/Features";
import Guides from "@/widgets/guides/Guides";

import AuthHomePage from "@/pages/home-auth/AuthHomePage";

const HomePage = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <div className="relative min-h-screen bg-white overflow-x-hidden flex flex-col">

      <div
        className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,155,106,0.25)_1.5px,rgba(255,107,158,0.12)_1.5px,transparent_2px)] [background-size:26px_26px] pointer-events-none z-0"
      />

     
      <div className="relative z-20">
        <Header />
      </div>

   
      <div className="relative z-10 flex-1 flex flex-col">
        {isAuthenticated ? (
          <AuthHomePage />
        ) : (
          <>
            <Hero />
            <Categories />
            <Features />
            <Guides />
          </>
        )}
      </div>

    
      <div className="relative z-10">
        <Footer />
      </div>

    </div>
  );
};

export default HomePage;