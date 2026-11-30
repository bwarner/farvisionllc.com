"use client";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";

interface IntroSectionProps {
  className?: string;
}

const IntroSection: React.FC<IntroSectionProps> = ({ className }) => {
  const { ref, inView } = useInView({
    threshold: 0.1, // Trigger when 50% of the section is visible
    initialInView: true,
  });
  useEffect(() => {
    if (inView) {
      window.location.hash = "#intro";
    }
  }, [inView]);
  return (
    <section ref={ref} id="intro" className="wrapper style1 fullscreen fade-up">
      <div className="inner">
        <h1>Farvision</h1>
        <p>
            I design and build software &mdash; from AI-powered products to
            the online stores that sell them &mdash; taking ideas from first
            sketch to production.
          </p>

        <ul className="actions">
          <li>
            <a href="#services" className="button">
              Services
            </a>
          </li>
          <li>
            <a href="#products" className="button">
              Products
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
};

export default IntroSection;
