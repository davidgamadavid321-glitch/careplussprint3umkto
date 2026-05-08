import { createElement, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ChevronLeft, Stethoscope, FileText } from "lucide-react";
import { MdHealthAndSafety } from "react-icons/md";
import { FaUserMd } from "react-icons/fa";
import recepcaoBrooklin from "../../../assets/home/recepcaobrooklin.webp";
import recepcaoMorumbi  from "../../../assets/home/recepcaomorumbi.jpg";
import recepcaoRio      from "../../../assets/home/recepcaorj.jpg";

const bannerSlides = [
  {
    image: recepcaoBrooklin,
    alt: "Recepção da unidade Brooklin",
    title: "Recepção moderna para um atendimento mais leve no Brooklin",
    objectPosition: "center center",
  },
  {
    image: recepcaoMorumbi,
    alt: "Recepção da unidade Morumbi",
    title: "Ambiente acolhedor para você chegar bem desde o primeiro contato",
    objectPosition: "center center",
  },
  {
    image: recepcaoRio,
    alt: "Recepção da unidade do Rio de Janeiro",
    title: "Estrutura pronta para receber adultos e famílias com mais proximidade",
    objectPosition: "center 22%",
  },
];

const linkCards = [
  { icon: MdHealthAndSafety, label: "Programas Preventivos" },
  { icon: Stethoscope,       label: "Encontre um Médico" },
  { icon: FileText,          label: "Resultados de Exames" },
];

function Banner() {
  const [current, setCurrent] = useState(0);
  const slide = bannerSlides[current];

  useEffect(() => {
    const id = window.setInterval(() => {
      setCurrent((c) => (c + 1) % bannerSlides.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  const prev = () => setCurrent((c) => (c - 1 + bannerSlides.length) % bannerSlides.length);
  const next = () => setCurrent((c) => (c + 1) % bannerSlides.length);

  return (
    <section className="health-banner-section">
      <div className="mx-auto w-full max-w-custom px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">

          {/* ── Left ── */}
          <div className="flex flex-col justify-center h-full">
            <h1 className="text-[clamp(2.1rem,3.7rem,3.7rem)] leading-[1.08] font-bold text-[#1c9770] font-[Roboto,sans-serif] max-w-[620px] mb-7 sm:text-[2.7rem] lg:text-[3.7rem]">
              Soluções personalizadas em saúde com absoluta dedição e cuidado
            </h1>

            <div className="flex flex-col gap-4 max-w-[560px]">
              {linkCards.map(({ icon, label }) => (
                <a
                  key={label}
                  href="#"
                  className="flex items-center gap-4 border-[1.5px] border-[#1c9770] rounded-[18px] px-[18px] py-4 bg-white no-underline transition-all duration-[250ms] hover:-translate-y-[2px] hover:shadow-[0_10px_24px_rgba(0,0,0,0.08)] sm:px-4 sm:rounded-[14px]"
                >
                  <span className="w-[34px] h-[34px] min-w-[34px] rounded-[10px] bg-[#1c9770] text-white flex items-center justify-center">
                    {createElement(icon, { size: 18 })}
                  </span>
                  <span className="flex-1 text-[1.05rem] text-[#1f2d3d] font-normal font-[Roboto,sans-serif] sm:text-[0.98rem]">
                    {label}
                  </span>
                  <ChevronRight size={18} className="text-[#1c9770]" />
                </a>
              ))}

              <Link
                to="/planos"
                className="flex items-center gap-4 border-[1.5px] border-[#1c9770] rounded-[18px] px-[18px] py-4 bg-white no-underline transition-all duration-[250ms] hover:-translate-y-[2px] hover:shadow-[0_10px_24px_rgba(0,0,0,0.08)] sm:px-4 sm:rounded-[14px]"
              >
                <span className="w-[34px] h-[34px] min-w-[34px] rounded-[10px] bg-[#1c9770] text-white flex items-center justify-center">
                  <FaUserMd size={18} />
                </span>
                <span className="flex-1 text-[1.05rem] text-[#1f2d3d] font-normal font-[Roboto,sans-serif] sm:text-[0.98rem]">
                  Programas Empresariais
                </span>
                <ChevronRight size={18} className="text-[#1c9770]" />
              </Link>
            </div>
          </div>

          {/* ── Right card ── */}
          <div className="relative min-h-[430px] rounded-[28px] overflow-hidden h-full md:min-h-[380px] sm:min-h-[320px] sm:rounded-[22px]">
            <img
              src={slide.image}
              alt={slide.alt}
              className="w-full h-full object-cover block"
              style={{ objectPosition: slide.objectPosition }}
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[rgba(7,31,68,0.85)] via-[rgba(7,31,68,0.45)] to-[rgba(7,31,68,0.05)]" />

            {/* Card title (top-left) */}
            <div className="absolute left-6 top-6 z-[2]">
              <h2 className="max-w-[500px] text-white text-[2rem] leading-[1.1] font-bold mb-[22px] font-[Roboto,sans-serif] md:text-[1.7rem] sm:text-[1.35rem] sm:mb-4">
                {slide.title}
              </h2>
            </div>

            {/* CTA (bottom-left) */}
            <div className="absolute bottom-5 left-6 z-[3]">
              <Link
                to="/planos"
                className="inline-flex items-center justify-center min-w-[200px] px-[26px] py-[14px] rounded-[12px] bg-white text-[#1c9770] no-underline text-[1.3rem] font-bold transition-all duration-[250ms] hover:bg-[#f2f7ff] sm:min-w-[160px] sm:text-base sm:px-[18px] sm:py-3"
              >
                Saiba mais
              </Link>
            </div>

            {/* Dots (bottom-left above CTA) — reposition via flex */}
            <div className="absolute left-6 bottom-[72px] z-[3] flex gap-[10px]" aria-label="Navegacao do carrossel">
              {bannerSlides.map((s, i) => (
                <button
                  key={s.alt}
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={`Ir para imagem ${i + 1}`}
                  aria-pressed={i === current}
                  className={`h-3 rounded-[999px] border-0 transition-all duration-200 ${
                    i === current
                      ? "w-[34px] bg-white"
                      : "w-3 bg-[rgba(255,255,255,0.45)]"
                  }`}
                />
              ))}
            </div>

            {/* Arrows (bottom-right) */}
            <div className="absolute right-6 bottom-6 z-[3] flex gap-3">
              <button
                type="button"
                onClick={prev}
                aria-label="Imagem anterior"
                className="w-[46px] h-[46px] rounded-full border-2 border-white bg-transparent text-white flex items-center justify-center transition-all duration-[250ms] hover:bg-[rgba(255,255,255,0.14)]"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Próxima imagem"
                className="w-[46px] h-[46px] rounded-full border-2 border-white bg-transparent text-white flex items-center justify-center transition-all duration-[250ms] hover:bg-[rgba(255,255,255,0.14)]"
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Banner;
