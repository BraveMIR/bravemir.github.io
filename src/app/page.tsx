import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Vision } from "@/components/Vision";
import { Work } from "@/components/Work";
import { Values } from "@/components/Values";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <Intro />
      <main id="main">
        <Hero />
        <About />
        <Vision />
        <Work />
        <Values />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
