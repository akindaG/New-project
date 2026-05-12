"use client";

import Image from "next/image";
import { motion, useInView } from "framer-motion";
import {
  ArrowRight,
  Boxes,
  Building2,
  Check,
  ChefHat,
  ChevronDown,
  Droplets,
  Gauge,
  GraduationCap,
  Hand,
  Instagram,
  Layers3,
  Leaf,
  Linkedin,
  Mail,
  Menu,
  MoveHorizontal,
  PackageCheck,
  Play,
  Ruler,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Timer,
  Truck,
  Twitter,
  X
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type IconType = typeof Boxes;

type FeatureItem = {
  title: string;
  description: string;
  icon: IconType;
};

const navItems = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Showcase", href: "#solution" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" }
];

const problems: FeatureItem[] = [
  {
    title: "Kitchen clutter",
    description:
      "Stacks of cups, spoons, and loose tools take over drawers before cooking even starts.",
    icon: Boxes
  },
  {
    title: "Too many cup sizes",
    description:
      "Finding the right measure means sorting through a full set when one adjustable tool could do it.",
    icon: Ruler
  },
  {
    title: "Poor storage",
    description:
      "Traditional measuring sets nest awkwardly and still demand more room than small kitchens can spare.",
    icon: PackageCheck
  },
  {
    title: "Time wasted",
    description:
      "Switching tools mid-recipe slows down prep, especially when baking or cooking in shared spaces.",
    icon: Timer
  }
];

const solutionHighlights: FeatureItem[] = [
  {
    title: "Adjustable slider",
    description: "Glide to the exact measurement you need with no cup swapping.",
    icon: SlidersHorizontal
  },
  {
    title: "Etched markings",
    description: "Readable ml and cup units stay visible through daily kitchen use.",
    icon: Gauge
  },
  {
    title: "One-handed use",
    description: "Designed for grip, balance, and effortless pouring.",
    icon: Hand
  },
  {
    title: "Spill-reducing spout",
    description: "An ergonomic channel directs ingredients where you want them.",
    icon: Droplets
  },
  {
    title: "Dishwasher safe",
    description: "BPA-free Tritan body with top-rack ready cleaning.",
    icon: Sparkles
  },
  {
    title: "Compact storage",
    description: "Replaces six cups and fits into compact Sri Lankan kitchens.",
    icon: PackageCheck
  },
  {
    title: "Dry + liquid",
    description: "One tool for flour, rice, oil, water, sugar, and more.",
    icon: Ruler
  },
  {
    title: "Built to last",
    description: "Designed for thousands of slide, lock, and pour cycles.",
    icon: ShieldCheck
  }
];

const features: FeatureItem[] = [
  {
    title: "Space Saving",
    description:
      "Replaces bulky cup sets with one streamlined tool that earns its drawer space.",
    icon: Boxes
  },
  {
    title: "Multi-functional",
    description:
      "Built for rice, pasta, flour, sugar, oats, lentils, and everyday dry ingredients.",
    icon: Sparkles
  },
  {
    title: "Easy Cleaning",
    description:
      "Smooth surfaces and a simple chamber shape reduce trapped residue after use.",
    icon: Droplets
  },
  {
    title: "Precision Measurement",
    description:
      "Clearly marked volumes support consistent cooking, baking, and meal prep.",
    icon: Gauge
  },
  {
    title: "Portable",
    description:
      "Lightweight enough for dorms, apartments, picnics, and compact kitchen carts.",
    icon: Truck
  },
  {
    title: "Ergonomic Design",
    description:
      "A confident grip and balanced shape make measuring feel natural and controlled.",
    icon: Hand
  }
];

const surveyStats = [
  {
    value: 91,
    label: "prefer adjustable cups",
    note: "after seeing the space-saving concept"
  },
  {
    value: 84,
    label: "find traditional cups inconvenient",
    note: "because sets are bulky and hard to store"
  },
  {
    value: 76,
    label: "interested in purchasing",
    note: "at an introductory pre-order price"
  }
];

const comparisonRows = [
  {
    label: "Space efficiency",
    traditional: "Bulky nested set",
    measuremate: "One compact chamber"
  },
  {
    label: "Convenience",
    traditional: "Search for the right cup",
    measuremate: "Slide to the exact volume"
  },
  {
    label: "Adjustable volumes",
    traditional: "Fixed sizes only",
    measuremate: "Flexible range in one tool"
  },
  {
    label: "Portability",
    traditional: "Multiple pieces to carry",
    measuremate: "Travel-friendly single unit"
  },
  {
    label: "Cleaning ease",
    traditional: "Many items to wash",
    measuremate: "Simple rinse-and-reset design"
  }
];

const testimonials = [
  {
    quote:
      "My hostel drawer finally has room for actual food. MeasureMate handles rice, oats, and pasta without the usual pile of cups.",
    name: "Aanya Perera",
    role: "University student",
    icon: GraduationCap
  },
  {
    quote:
      "For small-batch baking, the clear markings are the whole magic. I can move from flour to sugar without breaking my rhythm.",
    name: "Maya Fernando",
    role: "Home baker",
    icon: ChefHat
  },
  {
    quote:
      "Apartment kitchens punish clutter. This is the kind of product that quietly makes every recipe less annoying.",
    name: "Noah Silva",
    role: "Apartment resident",
    icon: Building2
  }
];

const pricingPlans = [
  {
    name: "Standard Edition",
    price: "$19",
    compareAt: "$29",
    description: "Everything you need for everyday measuring.",
    perks: [
      "Adjustable 50-250 ml range",
      "Clear measurement markings",
      "Introductory discount",
      "Free shipping on pre-orders"
    ],
    featured: false
  },
  {
    name: "Premium Edition",
    price: "$29",
    compareAt: "$44",
    description: "A refined finish with extra storage confidence.",
    perks: [
      "All Standard Edition features",
      "Premium grip finish",
      "Bonus storage pouch",
      "Priority first-batch shipping"
    ],
    featured: true
  }
];

const faqs = [
  {
    question: "Is MeasureMate dishwasher safe?",
    answer:
      "MeasureMate is designed for easy daily cleaning. For the first production run, hand washing is recommended to preserve the clear markings and slider finish."
  },
  {
    question: "What measurement range does it support?",
    answer:
      "The launch design supports common dry-ingredient volumes from 50 ml to 250 ml, covering frequent cooking, baking, and meal-prep needs."
  },
  {
    question: "What materials are used?",
    answer:
      "The body is planned with food-safe clear polymer and a durable slider assembly selected for repeated kitchen use."
  },
  {
    question: "Does it protect against leaking or spilling?",
    answer:
      "The sliding chamber and front pour path are shaped to guide dry ingredients cleanly. It is optimized for dry goods rather than liquids."
  },
  {
    question: "How durable is the adjustable mechanism?",
    answer:
      "The mechanism is being tested for repeated sliding, locking, and pouring cycles so it can handle everyday kitchen prep."
  }
];

const roadmap: FeatureItem[] = [
  {
    title: "Smart digital version",
    description:
      "A future model with digital readings for cooks who want more guided accuracy.",
    icon: Gauge
  },
  {
    title: "Eco-friendly materials",
    description:
      "Exploring recycled and lower-impact materials without losing kitchen durability.",
    icon: Leaf
  },
  {
    title: "Modular tool ecosystem",
    description:
      "A family of compact tools designed to work together in modern small kitchens.",
    icon: Layers3
  },
  {
    title: "International shipping",
    description:
      "Expanding availability for students, bakers, and home cooks across more regions.",
    icon: Truck
  }
];

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.22 },
  transition: { duration: 0.65, ease: "easeOut" }
};

function AnimatedCounter({
  value,
  suffix = "%",
  className
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    let frame = 0;
    const totalFrames = 60;
    const animate = () => {
      frame += 1;
      const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
      setDisplayValue(Math.round(value * progress));

      if (frame < totalFrames) {
        requestAnimationFrame(animate);
      }
    };

    const id = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(id);
  }, [isInView, value]);

  return (
    <span ref={ref} className={className}>
      {displayValue}
      {suffix}
    </span>
  );
}

function SectionHeader({
  eyebrow,
  title,
  description
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      {...fadeUp}
      className="mx-auto mb-12 max-w-3xl text-center sm:mb-16"
    >
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-brass">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-semibold leading-tight text-moss sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-base leading-7 text-ink/70 sm:text-lg">
        {description}
      </p>
    </motion.div>
  );
}

function PrimaryButton({
  href,
  children,
  variant = "primary"
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
}) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition duration-300 focus:outline-none focus:ring-2 focus:ring-moss focus:ring-offset-2 focus:ring-offset-porcelain",
        variant === "primary"
          ? "bg-ink text-white shadow-soft hover:-translate-y-0.5 hover:bg-moss"
          : "border border-ink/10 bg-white/80 text-ink shadow-sm hover:-translate-y-0.5 hover:border-ink/20 hover:bg-white"
      )}
    >
      {children}
    </a>
  );
}

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/5 bg-[#fbfaf7]/92 backdrop-blur-xl">
      <nav className="mx-auto flex h-20 max-w-[1560px] items-center justify-between px-5 sm:px-8 lg:px-12 xl:px-16">
        <a href="#home" className="flex items-center gap-3" aria-label="MeasureMate home">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-base font-extrabold text-white shadow-sm">
            M
          </span>
          <span className="text-2xl font-extrabold text-ink">MeasureMate</span>
        </a>

        <div className="hidden items-center gap-10 lg:flex">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-base font-medium text-ink/65 transition hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden lg:block">
          <PrimaryButton href="#pricing">Pre-Order</PrimaryButton>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white text-ink lg:hidden"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {isOpen ? (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-t border-ink/5 bg-[#fbfaf7] px-5 py-5 lg:hidden"
        >
          <div className="flex flex-col gap-3">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="rounded-full px-4 py-3 text-sm font-semibold text-ink transition hover:bg-cream"
              >
                {item.label}
              </a>
            ))}
            <PrimaryButton href="#pricing">Pre-Order</PrimaryButton>
          </div>
        </motion.div>
      ) : null}
    </header>
  );
}

function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[linear-gradient(105deg,#fbf6ee_0%,#fffefa_47%,#f4faf5_100%)] px-5 pb-16 pt-32 sm:px-8 lg:px-12 lg:pb-20 lg:pt-40 xl:px-16"
    >
      <div className="mx-auto grid min-h-[calc(100vh-6rem)] max-w-[1560px] items-center gap-12 lg:grid-cols-[0.92fr_1.08fr] xl:gap-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        >
          <div className="mb-10 inline-flex items-center gap-3 rounded-full border border-ink/10 bg-white/80 px-5 py-2.5 text-sm font-bold text-ink/65 shadow-sm backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-navy" />
            Now accepting pre-orders
          </div>
          <h1 className="max-w-4xl text-6xl font-extrabold leading-[0.96] text-ink sm:text-7xl lg:text-[5.7rem] xl:text-[6.7rem]">
            Replace every measuring cup with one smart tool.
          </h1>
          <p className="mt-9 max-w-2xl text-xl leading-9 text-ink/65 sm:text-2xl">
            MeasureMate simplifies cooking with adjustable precision, compact
            storage, and effortless usability - engineered for the modern
            kitchen.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <PrimaryButton href="#pricing">
              Pre-Order Now <ArrowRight size={18} />
            </PrimaryButton>
            <PrimaryButton href="#how-it-works" variant="secondary">
              <Play size={17} fill="currentColor" /> Watch Demo
            </PrimaryButton>
          </div>

          <div className="mt-12 grid max-w-lg grid-cols-2 divide-x divide-ink/10">
            <div className="pr-8">
                <AnimatedCounter
                value={12000}
                suffix="+"
                className="block text-3xl font-extrabold text-ink sm:text-4xl"
                />
              <span className="mt-1 block text-base font-medium text-ink/60">
                Waitlist signups
                </span>
              </div>
            <div className="pl-8">
              <div className="flex items-center gap-1 text-3xl font-extrabold text-ink sm:text-4xl">
                4.9
                <Star size={28} fill="currentColor" className="text-ink" />
              </div>
              <span className="mt-1 block text-base font-medium text-ink/60">
                Early-tester rating
              </span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.12, ease: "easeOut" }}
          className="relative"
        >
          <div className="absolute -inset-10 rounded-[4rem] bg-white/45 blur-3xl" />
          <div className="relative overflow-hidden rounded-[2.4rem] bg-white shadow-[0_30px_110px_rgba(23,35,30,0.10)]">
            <Image
              src="/images/measuremate-pour.png"
              alt="MeasureMate adjustable measuring cup pouring ingredients into a bowl"
              width={1154}
              height={1536}
              priority
              sizes="(max-width: 1024px) 100vw, 52vw"
              className="aspect-[4/5] w-full object-cover object-center"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ProblemSection() {
  return (
    <section
      id="problem"
      className="scroll-mt-28 bg-porcelain px-5 py-28 sm:px-8 lg:px-12 xl:px-16"
    >
      <div className="mx-auto max-w-[1560px]">
        <motion.div {...fadeUp} className="max-w-4xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.34em] text-brass">
            The problem
          </p>
          <h2 className="text-5xl font-extrabold leading-[1.03] text-ink sm:text-6xl lg:text-7xl">
            Your kitchen drawer is a mess of measuring cups.
          </h2>
          <p className="mt-7 max-w-3xl text-xl leading-9 text-ink/65">
            Five sizes. Three sets. Two materials. One drawer that will not
            close. Sound familiar?
          </p>
        </motion.div>

        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          <motion.article
            {...fadeUp}
            className="overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-soft"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-[linear-gradient(135deg,#f4eee5,#fffdf8)] p-7 sm:p-9">
              <div className="absolute left-10 top-8 h-28 w-28 rounded-full bg-linen/60 blur-2xl" />
              <div className="absolute bottom-10 right-10 h-32 w-32 rounded-full bg-sage blur-2xl" />
              <div className="relative grid h-full grid-cols-4 items-end gap-4">
                {[
                  { label: "1 cup", icon: Boxes, tilt: "-rotate-6", y: "translate-y-8" },
                  { label: "1/2", icon: Ruler, tilt: "rotate-3", y: "-translate-y-2" },
                  { label: "1/3", icon: PackageCheck, tilt: "-rotate-2", y: "translate-y-6" },
                  { label: "1/4", icon: Timer, tilt: "rotate-6", y: "translate-y-0" }
                ].map((cup) => (
                  <div
                    key={cup.label}
                    className={cn(
                      "flex min-h-[78%] flex-col items-center justify-center rounded-[1.4rem] border border-ink/10 bg-white shadow-sm",
                      cup.tilt,
                      cup.y
                    )}
                  >
                    <cup.icon size={38} className="text-ink/52" />
                    <span className="mt-5 text-sm font-extrabold uppercase tracking-[0.18em] text-ink/45">
                      {cup.label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="absolute inset-x-8 bottom-8 rounded-2xl bg-ink px-5 py-4 text-sm font-semibold text-white shadow-soft">
                Traditional measuring sets multiply fast and store badly.
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 bg-cream px-8 py-6">
              <span className="text-sm font-semibold uppercase tracking-[0.3em] text-ink/65">
                Before
              </span>
              <span className="text-right text-lg text-ink">
                Cluttered. Confusing. Hard to clean.
              </span>
            </div>
          </motion.article>

          <motion.article
            {...fadeUp}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-soft"
          >
            <Image
              src="/images/measuremate-drawer.png"
              alt="MeasureMate stored neatly inside a kitchen drawer"
              width={1254}
              height={1254}
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="flex items-center justify-between gap-4 bg-sage px-8 py-6">
              <span className="text-sm font-semibold uppercase tracking-[0.3em] text-ink/65">
                After
              </span>
              <span className="text-right text-lg text-ink">
                One tool. Clean counter. Calm mind.
              </span>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}

function SolutionSection() {
  return (
    <section
      id="features"
      className="scroll-mt-28 bg-section-warm px-5 py-24 sm:px-8 lg:px-12 xl:px-16"
    >
      <div className="mx-auto max-w-[1560px]">
        <motion.div {...fadeUp} className="mb-16 max-w-4xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.34em] text-brass">
            The solution
          </p>
          <h2 className="text-5xl font-extrabold leading-[1.02] text-ink sm:text-6xl">
            Eight cups. One MeasureMate.
          </h2>
          <p className="mt-7 text-xl leading-9 text-ink/65">
            Every detail engineered to make measuring instant, accurate, and
            beautiful for Sri Lankan homes, hostels, and apartments.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {solutionHighlights.map((highlight, index) => (
            <motion.article
              key={highlight.title}
              {...fadeUp}
              transition={{ duration: 0.55, delay: index * 0.04 }}
              className="rounded-[1.8rem] border border-ink/10 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-full bg-sage text-ink">
                <highlight.icon size={24} />
              </div>
              <h3 className="text-xl font-extrabold text-ink">{highlight.title}</h3>
              <p className="mt-3 text-lg leading-7 text-ink/65">
                {highlight.description}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      title: "Slide",
      description: "Move the chamber to your recipe volume.",
      icon: MoveHorizontal
    },
    {
      title: "Lock",
      description: "Secure the position with one steady motion.",
      icon: ShieldCheck
    },
    {
      title: "Pour",
      description: "Tip forward for a controlled, clean release.",
      icon: Droplets
    }
  ];

  return (
    <section
      id="how-it-works"
      className="scroll-mt-28 bg-porcelain px-5 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          eyebrow="How it works"
          title="Three simple moves from ingredient to bowl."
          description="MeasureMate keeps the action familiar and fast, so it works for weekday cooking and careful baking alike."
        />
        <div className="grid gap-5 lg:grid-cols-3">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              {...fadeUp}
              transition={{ duration: 0.55, delay: index * 0.1 }}
              className="relative rounded-[2rem] border border-moss/10 bg-white p-8 shadow-sm"
            >
              <div className="mb-8 flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-moss text-white">
                  <step.icon size={24} />
                </div>
                <span className="text-5xl font-semibold text-linen">
                  0{index + 1}
                </span>
              </div>
              <h3 className="text-2xl font-semibold text-moss">{step.title}</h3>
              <p className="mt-3 leading-7 text-ink/67">{step.description}</p>
              {index < steps.length - 1 ? (
                <motion.div
                  aria-hidden="true"
                  animate={{ x: [0, 8, 0] }}
                  transition={{
                    repeat: Infinity,
                    duration: 1.8,
                    ease: "easeInOut"
                  }}
                  className="absolute -right-6 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-moss/10 bg-porcelain text-moss shadow-sm lg:flex"
                >
                  <ArrowRight size={20} />
                </motion.div>
              ) : null}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section
      id="solution"
      className="scroll-mt-28 bg-porcelain px-5 py-24 sm:px-8 lg:px-12 xl:px-16"
    >
      <div className="mx-auto max-w-[1560px]">
        <motion.div {...fadeUp} className="mb-14">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.34em] text-brass">
            Showcase
          </p>
          <h2 className="text-5xl font-extrabold leading-[1.02] text-ink sm:text-6xl">
            Every angle. Every detail.
          </h2>
        </motion.div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_1fr]">
          <motion.div
            {...fadeUp}
            className="overflow-hidden rounded-[2rem] bg-white shadow-soft lg:row-span-2"
          >
            <Image
              src="/images/measuremate-pour.png"
              alt="MeasureMate pouring measured ingredients"
              width={1154}
              height={1536}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="h-full min-h-[520px] w-full object-cover lg:min-h-[720px]"
            />
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="self-start overflow-hidden rounded-[2rem] bg-white shadow-soft"
          >
            <Image
              src="/images/measuremate-drawer.png"
              alt="MeasureMate stored in a kitchen drawer"
              width={1254}
              height={1254}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="h-[300px] w-full object-cover"
            />
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="grid self-start gap-6 sm:grid-cols-2"
          >
            <div className="overflow-hidden rounded-[2rem] bg-white shadow-soft">
              <Image
                src="/images/measuremate-shelf.png"
                alt="MeasureMate containers on a kitchen shelf"
                width={1254}
                height={1254}
                sizes="(max-width: 1024px) 100vw, 25vw"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-[2rem] bg-white shadow-soft">
              <Image
                src="/images/measuremate-collage.png"
                alt="MeasureMate product collage"
                width={1536}
                height={1024}
                sizes="(max-width: 1024px) 100vw, 25vw"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function SurveyValidationSection() {
  return (
    <section className="bg-section-warm px-5 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          eyebrow="Survey validation"
          title="Early users understand the problem immediately."
          description="Concept testing showed strong demand from people who cook in compact kitchens and want fewer single-purpose tools."
        />
        <div className="grid gap-5 lg:grid-cols-3">
          {surveyStats.map((stat, index) => (
            <motion.div
              key={stat.label}
              {...fadeUp}
              transition={{ duration: 0.55, delay: index * 0.08 }}
              className="rounded-[2rem] border border-moss/10 bg-white p-6 shadow-sm"
            >
              <AnimatedCounter
                value={stat.value}
                className="text-5xl font-semibold text-moss"
              />
              <h3 className="mt-3 text-xl font-semibold text-moss">
                {stat.label}
              </h3>
              <p className="mt-2 min-h-12 text-sm leading-6 text-ink/65">
                {stat.note}
              </p>
              <div className="mt-6 h-3 overflow-hidden rounded-full bg-linen">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${stat.value}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.25 }}
                  className="h-full rounded-full bg-moss"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparisonSection() {
  return (
    <section className="scroll-mt-28 bg-section-warm px-5 py-28 sm:px-8 lg:px-12 xl:px-16">
      <div className="mx-auto max-w-[1220px]">
        <motion.div {...fadeUp} className="mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.34em] text-brass">
            Comparison
          </p>
          <h2 className="text-5xl font-extrabold leading-[1.04] text-ink sm:text-6xl">
            MeasureMate vs traditional cups.
          </h2>
        </motion.div>
        <div className="overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-soft">
          <div className="grid grid-cols-[1fr_0.8fr_0.8fr] bg-cream text-base font-extrabold text-ink">
            <div className="p-5 sm:p-7">Feature</div>
            <div className="p-5 text-center sm:p-7">MeasureMate</div>
            <div className="p-5 text-center text-ink/65 sm:p-7">
              Traditional cups
            </div>
          </div>
          {comparisonRows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-[1fr_0.8fr_0.8fr] border-t border-ink/8 text-base sm:text-lg"
            >
              <div className="p-5 font-semibold text-ink sm:p-7">{row.label}</div>
              <div className="flex items-center justify-center p-5 text-navy sm:p-7">
                <Check size={22} />
              </div>
              <div className="flex items-center justify-center p-5 text-ink/45 sm:p-7">
                <X size={20} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  return (
    <section className="bg-section-warm px-5 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          eyebrow="Early reactions"
          title="Built for the people who actually run out of space."
          description="From hostel rooms to apartment kitchens, MeasureMate speaks to cooks who want clean prep without a crowded drawer."
        />
        <div className="grid gap-5 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <motion.article
              key={testimonial.name}
              {...fadeUp}
              transition={{ duration: 0.55, delay: index * 0.08 }}
              className="rounded-[2rem] border border-moss/10 bg-white p-7 shadow-sm"
            >
              <div className="mb-6 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage text-moss">
                  <testimonial.icon size={22} />
                </div>
                <div className="flex text-brass" aria-label="Five star review">
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <Star key={starIndex} size={17} fill="currentColor" />
                  ))}
                </div>
              </div>
              <p className="text-base leading-7 text-ink/72">
                &quot;{testimonial.quote}&quot;
              </p>
              <div className="mt-6">
                <h3 className="font-semibold text-moss">{testimonial.name}</h3>
                <p className="text-sm text-ink/55">{testimonial.role}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  const boxItems = [
    "Free delivery across Sri Lanka",
    "30-day launch batch replacement support",
    "Durable etched measurement markings",
    "Early bird pre-order pricing",
    "Recipe measurement guide bundled free"
  ];

  return (
    <section
      id="pricing"
      className="scroll-mt-28 bg-porcelain px-5 py-28 sm:px-8 lg:px-12 xl:px-16"
    >
      <div className="mx-auto max-w-[1220px]">
        <motion.div {...fadeUp} className="mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.34em] text-brass">
            Pricing
          </p>
          <h2 className="text-5xl font-extrabold leading-[1.04] text-ink sm:text-6xl">
            One price. Everything included.
          </h2>
        </motion.div>

        <motion.div
          {...fadeUp}
          className="grid overflow-hidden rounded-[2rem] border border-ink/10 bg-white shadow-soft lg:grid-cols-2"
        >
          <div className="bg-sage p-8 sm:p-12">
            <span className="inline-flex rounded-full bg-white px-4 py-2 text-sm font-bold text-ink">
              Sri Lanka early bird
            </span>
            <h3 className="mt-7 text-4xl font-extrabold text-ink">MeasureMate</h3>
            <div className="mt-8 flex flex-wrap items-end gap-4">
              <span className="text-6xl font-extrabold tracking-tight text-ink sm:text-7xl">
                Rs. 2,990
              </span>
              <span className="pb-3 text-xl text-ink/45 line-through">
                Rs. 3,990
              </span>
            </div>
            <p className="mt-4 text-lg text-ink/65">
              Limited launch batch for Colombo and islandwide delivery.
            </p>
            <a
              href="#contact"
              className="mt-10 inline-flex min-h-14 w-full items-center justify-center rounded-full bg-ink px-6 text-base font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-navy"
            >
              Reserve Yours Today
            </a>
          </div>

          <div className="p-8 sm:p-12">
            <h3 className="text-2xl font-extrabold text-ink">
              What&apos;s in the box
            </h3>
            <ul className="mt-8 space-y-5">
              {boxItems.map((item) => (
                <li key={item} className="flex items-center gap-4 text-lg text-ink">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage text-navy">
                    <Check size={16} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      className="scroll-mt-28 bg-porcelain px-5 py-28 sm:px-8 lg:px-12 xl:px-16"
    >
      <div className="mx-auto max-w-4xl">
        <motion.div {...fadeUp} className="mb-16 text-center">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.34em] text-brass">
            FAQ
          </p>
          <h2 className="text-5xl font-extrabold leading-[1.04] text-ink sm:text-6xl">
            Questions, answered.
          </h2>
        </motion.div>
        <div>
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="border-b border-ink/10"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="flex w-full items-center justify-between gap-4 py-7 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-xl font-extrabold text-ink">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={20}
                    className={cn(
                      "shrink-0 text-ink/70 transition",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                {isOpen ? (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    className="overflow-hidden"
                  >
                    <p className="pb-7 text-lg leading-8 text-ink/65">
                      {faq.answer}
                    </p>
                  </motion.div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FutureVisionSection() {
  const roadmapItems = [
    {
      label: "v2",
      title: "Smart digital edition",
      description: "Built-in scale and app sync for precision cooking."
    },
    {
      label: "Eco",
      title: "Recyclable material option",
      description: "Lower-impact production choices for future batches."
    },
    {
      label: "Pro",
      title: "Baker's edition",
      description: "Extended range with fine etched markings."
    },
    {
      label: "Kit",
      title: "Modular toolkit",
      description: "Adjustable spoon, scoop, and funnel system."
    }
  ];

  return (
    <section className="bg-ink px-5 py-28 text-white sm:px-8 lg:px-12 xl:px-16">
      <div className="mx-auto max-w-[1560px]">
        <motion.div {...fadeUp} className="mb-16 max-w-4xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.34em] text-white/70">
            Roadmap
          </p>
          <h2 className="text-5xl font-extrabold leading-[1.04] sm:text-6xl">
            Where MeasureMate is going.
          </h2>
          <p className="mt-7 max-w-3xl text-xl leading-9 text-white/70">
            A Sri Lankan kitchen product today. A compact measuring platform
            tomorrow.
          </p>
        </motion.div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {roadmapItems.map((item, index) => (
            <motion.article
              key={item.title}
              {...fadeUp}
              transition={{ duration: 0.55, delay: index * 0.06 }}
              className="rounded-[1.8rem] border border-white/12 bg-white/[0.06] p-8"
            >
              <span className="inline-flex rounded-full bg-white px-4 py-1 text-sm font-bold text-ink">
                {item.label}
              </span>
              <h3 className="mt-7 text-2xl font-extrabold">{item.title}</h3>
              <p className="mt-4 text-lg leading-7 text-white/65">
                {item.description}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTASection() {
  return (
    <section className="bg-[linear-gradient(105deg,#fff9ef_0%,#ffffff_55%,#eef1f3_100%)] px-5 py-28 sm:px-8 lg:px-12 xl:px-16">
      <motion.div
        {...fadeUp}
        className="mx-auto max-w-5xl text-center"
      >
        <div>
          <h2 className="text-5xl font-extrabold leading-[1.04] text-ink sm:text-7xl">
            Upgrade your kitchen experience.
          </h2>
          <p className="mx-auto mt-7 max-w-3xl text-xl leading-9 text-ink/65">
            Join Sri Lankan cooks reclaiming drawer space and prep time.
          </p>
        </div>
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <a
            href="#pricing"
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-ink px-8 text-base font-extrabold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-navy"
          >
            Pre-Order Now <ArrowRight size={18} />
          </a>
          <a
            href="#contact"
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-ink/10 bg-white px-8 text-base font-extrabold text-ink shadow-sm transition hover:-translate-y-0.5"
          >
            Join Waitlist <Mail size={18} />
          </a>
        </div>
      </motion.div>
    </section>
  );
}

function Footer() {
  return (
    <footer
      id="contact"
      className="scroll-mt-28 bg-ink px-5 py-20 text-white sm:px-8 lg:px-12 xl:px-16"
    >
      <div className="mx-auto grid max-w-[1560px] gap-12 lg:grid-cols-[1.2fr_0.6fr_0.7fr_1fr]">
        <div>
          <a href="#home" className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl font-extrabold text-ink">
              M
            </span>
            <span className="text-2xl font-extrabold">MeasureMate</span>
          </a>
          <p className="mt-6 max-w-md text-xl leading-8 text-white/62">
            One Tool. Every Measurement. A compact adjustable measuring cup for
            modern Sri Lankan kitchens.
          </p>
          <div className="mt-6 flex gap-3">
            {[
              { label: "Instagram", icon: Instagram },
              { label: "Twitter", icon: Twitter },
              { label: "LinkedIn", icon: Linkedin }
            ].map((social) => (
              <a
                key={social.label}
                href="#home"
                aria-label={social.label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/75 transition hover:bg-white/10 hover:text-white"
              >
                <social.icon size={18} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-extrabold">Product</h3>
          <div className="mt-4 grid gap-3">
            {[...navItems].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-lg text-white/62 transition hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-extrabold">Company</h3>
          <div className="mt-4 grid gap-3">
            {["About", "Press", "Contact", "Support"].map((item) => (
              <a
                key={item}
                href="#contact"
                className="text-lg text-white/62 transition hover:text-white"
              >
                {item}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-extrabold">Get launch updates</h3>
          <p className="mt-4 text-lg leading-7 text-white/62">
            Get launch updates, shipping windows, and early-access pricing.
          </p>
          <form className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col">
            <input
              type="email"
              required
              placeholder="you@kitchen.com"
              aria-label="Email address"
              className="min-h-12 flex-1 rounded-full border border-white/15 bg-white/10 px-5 text-sm text-white outline-none placeholder:text-white/38 focus:border-white/60"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-extrabold text-ink transition hover:bg-cream"
            >
              Join List <ArrowRight size={17} />
            </button>
          </form>
          <div className="mt-6 space-y-2 text-sm text-white/62">
            <p>hello@measuremate.lk</p>
            <p>Colombo, Sri Lanka - islandwide delivery planned</p>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-16 flex max-w-[1560px] flex-col gap-3 border-t border-white/10 pt-8 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
        <p>(c) 2026 MeasureMate. All rights reserved.</p>
        <p>Built for Vercel deployment with Next.js App Router.</p>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <main className="overflow-hidden bg-porcelain">
      <Navbar />
      <HeroSection />
      <ProblemSection />
      <SolutionSection />
      <HowItWorksSection />
      <FeaturesSection />
      <SurveyValidationSection />
      <ComparisonSection />
      <TestimonialsSection />
      <PricingSection />
      <FAQSection />
      <FutureVisionSection />
      <FinalCTASection />
      <Footer />
    </main>
  );
}
