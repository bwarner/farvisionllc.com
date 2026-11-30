"use client";
import React, { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import clsx from "clsx";

const SERVICES = [
  {
    icon: "icon solid major fa-laptop-code",
    title: "Custom software & AI",
    body: "Web apps, APIs, and AI features built end to end on Next.js, Supabase, Couchbase, AWS, and Claude. The products below are built this way.",
    href: "#products",
    cta: "See the products",
  },
  {
    icon: "icon brands major fa-shopify",
    title: "E-commerce setup",
    body: "Shopify storefronts, Amazon and eBay channels, Klaviyo email, and shipping, set up by someone who runs his own store. Fixed scope, quoted up front.",
    href: "/ecommerce",
    cta: "E-commerce setup",
  },
] as const;

const Services: React.FC = () => {
  const { ref, inView } = useInView({ threshold: 0.3 });

  useEffect(() => {
    if (inView) {
      window.location.hash = "#services";
    }
  }, [inView]);

  return (
    <section
      id="services"
      ref={ref}
      className={clsx(
        { active: inView, inactive: !inView },
        "wrapper style3 fade-up"
      )}
    >
      <div className="inner">
        <h2>Services</h2>
        <p>
          Alongside my own products, I build for clients. Every engagement
          starts with a written plan, so you know the scope before any work
          begins.
        </p>
        <div className="features">
          {SERVICES.map((service) => (
            <section key={service.title}>
              <span className={service.icon} aria-hidden="true"></span>
              <h3>{service.title}</h3>
              <p>{service.body}</p>
              <ul className="actions">
                <li>
                  <a href={service.href} className="button">
                    {service.cta}
                  </a>
                </li>
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
