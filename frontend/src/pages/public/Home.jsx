import React from "react";
import HeroSection from "../../components/HeroSection";
import AllFoodSection from "../../components/AllFoodSection";
import DrinkSection from "../../components/DrinkSection";
import FoodDeal from "../../components/FoodDeal";
import FoodTestimonials from "../../components/FoodTestimonials";

const Home = () => {
  return (
    <div>
      <HeroSection />
      <AllFoodSection />
      <DrinkSection />
      <FoodDeal />
      <FoodTestimonials />
    </div>
  );
};

export default Home;
