import Navbar from '../components/layout/Navbar.jsx';
import Footer from '../components/layout/Footer.jsx';
import Hero from '../components/landing/Hero.jsx';
import SupportedLanguages from '../components/landing/SupportedLanguages.jsx';
import Features from '../components/landing/Features.jsx';
import HowItWorks from '../components/landing/HowItWorks.jsx';
import Screenshots from '../components/landing/Screenshots.jsx';
import Testimonials from '../components/landing/Testimonials.jsx';
import FAQ from '../components/landing/FAQ.jsx';
import CTA from '../components/landing/CTA.jsx';

export default function LandingPage() {
  return (
    <div>
      <Navbar />
      <main>
        <Hero />
        <SupportedLanguages />
        <Features />
        <HowItWorks />
        <Screenshots />
        <Testimonials />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
