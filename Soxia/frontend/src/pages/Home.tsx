import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

import Navbar from "@/components/Navbar";

export default function Home() {
  const [query, setQuery] = useState("");
  const [, setLocation] = useLocation();

  const slides = [
    {
      name: "Frank Miano",
      description:
        "He was already buried in code — solving problems before they ever surfaced.",
      image: "/images/Frank Miano.jpg",
    },
    {
      name: "Josh Mojica",
      description: "Designing systems with precision, logic, and creativity.",
      image: "/images/Josh Mojica.jpg",
    },
    {
      name: "Luxes",
      description:
        "Building modern solutions through collaboration and innovation.",
      image: "/images/Luxes.jpg",
    },
    {
      name: "MJ Lopez",
      description: "Transforming ideas into scalable digital experiences.",
      image: "/images/MJ Lopez.jpg",
    },
    {
      name: "Mr.Hassuru",
      description: "Creating technology that connects businesses and people.",
      image: "/images/Mr.Hassuru.jpg",
    },
    {
      name: "Soprono",
      description: "Creating technology that connects businesses and people.",
      image: "/images/Soprono.jpg",
    },
  ];

  const [current, setCurrent] = useState(0);

  // AUTO SLIDE

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    if (query.trim()) {
      setLocation(`/browse?q=${encodeURIComponent(query.trim())}`);
    } else {
      setLocation("/browse");
    }
  };

  // Side previews
  const leftIndex = current === 0 ? slides.length - 1 : current - 1;

  const rightIndex = current === slides.length - 1 ? 0 : current + 1;

  return (
    <div className="min-h-screen bg-[#02142b] flex flex-col overflow-hidden">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        {/* ───────────────────────────────────── */}
        {/* SOXIA TITLE */}
        {/* ───────────────────────────────────── */}
        <h1
          className="text-[90px] md:text-[120px] font-black tracking-tighter leading-none select-none mb-8"
          data-testid="text-brand"
          style={{
            background: "linear-gradient(135deg, #2563eb, #06b6d4)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          SOXIA
        </h1>

        {/* ───────────────────────────────────── */}
        {/* SEARCH BAR */}
        {/* ───────────────────────────────────── */}
        <form
          onSubmit={handleSearch}
          className="w-full max-w-xl mb-14"
          data-testid="form-search"
        >
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search businesses..."
              data-testid="input-search"
              className="
                w-full
                pl-11
                pr-5
                py-4
                rounded-full
                bg-white/95
                border
                border-white/10
                text-sm
                text-black
                placeholder:text-slate-400
                focus:outline-none
                focus:ring-2
                focus:ring-blue-500
                shadow-xl
              "
            />
          </div>
        </form>

        {/* ───────────────────────────────────── */}
        {/* SLIDER */}
        {/* ───────────────────────────────────── */}
        <div className="relative w-full max-w-7xl flex items-center justify-center">
          {/* LEFT BUTTON */}
          <button
            onClick={prevSlide}
            className="
              absolute
              left-0
              z-20
              w-14
              h-14
              rounded-full
              bg-white/10
              hover:bg-white/20
              backdrop-blur-md
              border
              border-white/10
              flex
              items-center
              justify-center
              transition-all
            "
          >
            <ChevronLeft className="text-white" />
          </button>

          {/* RIGHT BUTTON */}
          <button
            onClick={nextSlide}
            className="
              absolute
              right-0
              z-20
              w-14
              h-14
              rounded-full
              bg-white/10
              hover:bg-white/20
              backdrop-blur-md
              border
              border-white/10
              flex
              items-center
              justify-center
              transition-all
            "
          >
            <ChevronRight className="text-white" />
          </button>

          {/* SLIDER CONTENT */}
          <div className="w-full flex items-center justify-center gap-5">
            {/* LEFT PREVIEW */}
            <div
              className="
                hidden lg:block
                w-[26%]
                h-[340px]
                rounded-3xl
                overflow-hidden
                opacity-50
                scale-95
                transition-all
              "
            >
              <img
                src={slides[leftIndex].image}
                alt={slides[leftIndex].name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* CENTER ACTIVE */}
            <div className="w-full lg:w-[48%]">
              <div
                className="
                  relative
                  rounded-3xl
                  overflow-hidden
                  shadow-2xl
                  border
                  border-white/10
                "
              >
                <img
                  src={slides[current].image}
                  alt={slides[current].name}
                  className="
                    w-full
                    h-[420px]
                    md:h-[520px]
                    object-cover
                  "
                />

                {/* OVERLAY */}
                <div
                  className="
                    absolute
                    inset-0
                    bg-gradient-to-t
                    from-[#02142b]
                    via-[#02142b]/30
                    to-transparent
                  "
                />
              </div>

              {/* TEXT */}
              <div className="text-center mt-6 px-6">
                <h2 className="text-4xl font-bold text-white mb-3">
                  {slides[current].name}
                </h2>

                <p className="text-slate-300 text-lg leading-relaxed max-w-2xl mx-auto">
                  {slides[current].description}
                </p>
              </div>
            </div>

            {/* RIGHT PREVIEW */}
            <div
              className="
                hidden lg:block
                w-[26%]
                h-[340px]
                rounded-3xl
                overflow-hidden
                opacity-50
                scale-95
                transition-all
              "
            >
              <img
                src={slides[rightIndex].image}
                alt={slides[rightIndex].name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* ───────────────────────────────────── */}
        {/* DOT INDICATORS */}
        {/* ───────────────────────────────────── */}
        <div className="flex items-center gap-3 mt-10">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrent(index)}
              className={`
                w-3
                h-3
                rounded-full
                transition-all
                ${
                  current === index
                    ? "bg-white scale-125"
                    : "bg-white/30 hover:bg-white/60"
                }
              `}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
