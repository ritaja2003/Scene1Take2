import { useEffect } from 'react';
import { Hero } from '../components/landing/Hero';
import { HowItWorks } from '../components/landing/HowItWorks';
import { ForEveryCreative } from '../components/landing/ForEveryCreative';
import { FeaturedTalent } from '../components/landing/FeaturedTalent';
import { Opportunities } from '../components/landing/Opportunities';
import { FinalCta } from '../components/landing/FinalCta';

export default function Landing() {
  useEffect(() => {
    document.title = 'Scene1Take2 — Every Story Deserves Its Spotlight';
  }, []);
  return (
    <>
      <Hero />
      <HowItWorks />
      <ForEveryCreative />
      <FeaturedTalent />
      <Opportunities />
      <FinalCta />
    </>
  );
}
