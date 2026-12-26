import hero from "../assets/food.jpg";

const Hero = () => {
  return (
    <img
      src={hero}
      alt=""
      className="h-44 w-full object-cover sm:h-60 lg:h-72 2xl:h-96"
    />
  );
};

export default Hero;
