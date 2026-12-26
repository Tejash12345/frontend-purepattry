import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";

type Props = {
  children: React.ReactNode;
  showHero?: boolean;
};

const Layout = ({ children, showHero = false }: Props) => {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      {showHero && <Hero />}
      <main className="container mx-auto flex-1 py-6 md:py-10">{children}</main>
      <Footer />
    </div>
  );
};

export default Layout;
