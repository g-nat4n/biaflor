"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    id: 1,
    eyebrow: "Bia Flor · Curitiba",
    image: "/instagram/post-8.jpg",
    position: "object-[center_20%]",
    title: "Moda íntima & pijamas com carinho",
    subtitle: "Peças fofas e confortáveis para você se sentir incrível no dia a dia.",
    cta: "Ver coleção",
    href: "/produtos",
  },
  {
    id: 2,
    eyebrow: "Pijamas",
    image: "/instagram/post-1.jpg",
    position: "object-[center_15%]",
    title: "Pijamas divertidos para relaxar",
    subtitle: "Conjuntos leves, macios e cheios de personalidade para as suas noites.",
    cta: "Ver pijamas",
    href: "/categoria/pijamas",
  },
  {
    id: 3,
    eyebrow: "Novidades",
    image: "/instagram/post-5.jpg",
    position: "object-center",
    title: "Delicadeza em cada detalhe",
    subtitle: "Conjuntos românticos com acabamento especial e muito conforto.",
    cta: "Ver novidades",
    href: "/produtos?badge=Novidade",
  },
  {
    id: 4,
    eyebrow: "Lingerie",
    image: "/instagram/post-6.jpg",
    position: "object-center",
    title: "Conforto que valoriza você",
    subtitle: "Peças com renda e toque macio para o seu momento especial.",
    cta: "Explorar peças",
    href: "/categoria/conjuntos",
  },
  {
    id: 5,
    eyebrow: "Para presentear",
    image: "/instagram/post-4.jpg",
    position: "object-center",
    title: "Surpreenda com carinho",
    subtitle: "Conjuntos fofos prontos para presentear quem você ama — ou a si mesma.",
    cta: "Ver presentes",
    href: "/categoria/presentes",
  },
];

export function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const go = (direction: -1 | 1) => {
    setIndex((current) => (current + direction + slides.length) % slides.length);
  };

  const slide = slides[index];

  return (
    <section className="relative bg-sand">
      <div className="relative overflow-hidden">
        {/* Mobile: full-bleed image with text overlay */}
        <div className="relative aspect-[3/4] w-full sm:aspect-[4/5] lg:hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={`mobile-${slide.id}`}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={index === 0}
                sizes="100vw"
                className={`object-cover ${slide.position}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-burgundy/80 via-burgundy/25 to-transparent" />
            </motion.div>
          </AnimatePresence>

          <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-14 pt-24">
            <AnimatePresence mode="wait">
              <motion.div
                key={`mobile-content-${slide.id}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-md space-y-3"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cream/80">
                  {slide.eyebrow}
                </p>
                <h1 className="font-script text-[2.35rem] leading-[1.05] text-cream">
                  {slide.title}
                </h1>
                <p className="text-sm leading-relaxed text-cream/85">{slide.subtitle}</p>
                <Link
                  href={slide.href}
                  className="btn-primary bg-cream text-burgundy hover:bg-white"
                >
                  {slide.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Desktop: split layout */}
        <div className="relative hidden lg:grid lg:min-h-[76vh] lg:grid-cols-[0.95fr_1.05fr]">
          <div className="relative z-10 flex items-center px-12 py-14 xl:px-16">
            <AnimatePresence mode="wait">
              <motion.div
                key={`content-${slide.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-lg space-y-5"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose">
                  {slide.eyebrow}
                </p>
                <h1 className="font-script text-6xl leading-[1.08] text-burgundy">
                  {slide.title}
                </h1>
                <p className="max-w-md text-base leading-relaxed text-muted">
                  {slide.subtitle}
                </p>
                <Link href={slide.href} className="btn-primary">
                  {slide.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="relative min-h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={index === 0}
                  sizes="55vw"
                  className={`object-cover ${slide.position}`}
                />
                <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-sand to-transparent" />
              </motion.div>
            </AnimatePresence>
          </div>

          <button
            type="button"
            aria-label="Slide anterior"
            onClick={() => go(-1)}
            className="absolute left-5 top-1/2 z-20 -translate-y-1/2 rounded-full border border-burgundy/20 bg-cream/70 p-2.5 text-burgundy backdrop-blur-sm transition hover:bg-cream"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Próximo slide"
            onClick={() => go(1)}
            className="absolute right-5 top-1/2 z-20 -translate-y-1/2 rounded-full border border-burgundy/20 bg-cream/70 p-2.5 text-burgundy backdrop-blur-sm transition hover:bg-cream"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-cream/25 bg-burgundy/35 px-3.5 py-2.5 backdrop-blur-md lg:bottom-5 lg:left-[22%] lg:translate-x-0 lg:border-burgundy/15 lg:bg-cream/90 lg:shadow-[var(--shadow-card)]">
          {slides.map((item, dotIndex) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Ir para banner ${dotIndex + 1}`}
              onClick={() => setIndex(dotIndex)}
              className={`rounded-full transition-all duration-300 ${
                dotIndex === index
                  ? "h-2.5 w-8 bg-cream lg:bg-burgundy"
                  : "h-2.5 w-2.5 bg-cream/45 hover:bg-cream/70 lg:bg-burgundy/30 lg:hover:bg-burgundy/55"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
