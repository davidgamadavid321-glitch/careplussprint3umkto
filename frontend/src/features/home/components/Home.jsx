import { useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronRight } from "react-icons/fa";
import {
  Briefcase, Building2, BriefcaseMedical, HeartPulse,
  ShieldPlus, UserRound,
} from "lucide-react";
import { BsArrowRight } from "react-icons/bs";
import { MdLaptopChromebook } from "react-icons/md";
import HomeOcupacional  from "../../../assets/home/home-ocupacional.jpg";
import Humanizacao      from "../../../assets/home/humanizacao.jpg";
import SobreSoho        from "../../../assets/home/sobre_plano_soho.png";
import BannerSaude      from "../../../assets/home/bannersaude.jpg";
import recepcaomorumbi  from "../../../assets/home/recepcaomorumbi.jpg";
import recepcaorj       from "../../../assets/home/recepcaomorumbi.jpg";
import recepcaobrooklin from "../../../assets/home/recepcaobrooklin.webp";
import recepcaopinheiros from "../../../assets/home/recepcaopinheiros.webp";
import rh          from "../../../assets/home/rh.svg";
import credenciado from "../../../assets/home/credenciado.svg";
import corretor    from "../../../assets/home/corretor.svg";
import beneficiario from "../../../assets/home/beneficiario.svg";

const plans = [
  {
    title: "Care Plus Soho",
    subtitle: "De 10 a 29 vidas",
    description:
      "O Care Plus Soho apresenta planos para pequenas empresas, de 10 a 29 vidas e é indicado para aquelas que atuam em home office ou com operações mais enxutas.",
    image: SobreSoho,
    href: "/planos/soho",
    linkLabel: "Conheça o Care Plus Soho",
  },
  {
    title: "Clube Care Plus",
    subtitle: "De 30 a 200 vidas",
    description:
      "O Clube Care Plus apresenta planos para empresas, de 30 a 200 vidas e é indicado para aquelas que estão em crescimento e expandindo seus negócios.",
    image: Humanizacao,
    href: "/planos/clube",
    linkLabel: "Conheça o Clube Care Plus",
  },
  {
    title: "Care Plus Empresarial",
    subtitle: "Para mais de 200 vidas",
    description:
      "O Care Plus Empresarial apresenta planos totalmente customizáveis, para mais de 200 vidas e é indicado para grandes empresas.",
    image: HomeOcupacional,
    href: "/planos/empresarial",
    linkLabel: "Conheça o Care Plus Empresarial",
  },
];

const exclusivePrograms = [
  { title: "Programas Preventivos", Icon: ShieldPlus,
    description: "A Care Plus oferece diversos programas preventivos de saúde e acompanhamento, para uma vida saudável." },
  { title: "Serviços On-line", Icon: MdLaptopChromebook,
    description: "Os beneficiários podem aproveitar vantagens a distância com a qualidade, o carinho e o cuidado que só a Care Plus tem." },
  { title: "Programa de Prevenção a Doenças Cardiovasculares", Icon: HeartPulse,
    description: "A Care Plus oferece consultas em clínicas próprias com médicos, nutricionistas e psicólogos. Conheça os programas." },
  { title: "Programas Empresariais", Icon: BriefcaseMedical,
    description: "A Care Plus disponibiliza médicos, nutricionistas, enfermeiras e psicólogos para realizar atendimento no ambiente das empresas." },
];

const audienceProfiles = [
  { id: "beneficiario", label: "Sou Beneficiário", title: "Sou Beneficiário",
    description: "Acompanhe serviços, orientações e facilidades digitais para tornar o cuidado mais simples no seu dia a dia.",
    href: "/beneficiario", cta: "Visite sua área", image: beneficiario, imageAlt: "Beneficiária Care Plus", Icon: UserRound },
  { id: "rh", label: "Sou RH", title: "Sou RH",
    description: "Tenha acesso a um ambiente feito para gestão de saúde corporativa, suporte operacional e acompanhamento da carteira.",
    href: "/rh", cta: "Acessar portal RH", image: rh, imageAlt: "Área de RH Care Plus", Icon: Briefcase },
  { id: "corretor", label: "Sou Corretor", title: "Sou Corretor",
    description: "Consulte materiais comerciais, recursos de apoio e informações rápidas para apoiar suas negociações.",
    href: "/corretor", cta: "Entrar como corretor", image: corretor, imageAlt: "Área do corretor Care Plus", Icon: ShieldPlus },
  { id: "credenciado", label: "Sou Credenciado", title: "Sou Credenciado",
    description: "Para você que é nosso parceiro e oferece atendimento médico e odontológico aos nossos beneficiários.",
    href: "/credenciado", cta: "Visite sua área", image: credenciado, imageAlt: "Área do credenciado Care Plus", Icon: Building2 },
];

const locations = [
  { title: "Care Plus Barueri",       subtitle: "Unidade Alphaville", image: BannerSaude,      href: "/unidades/alphaville",  imagePosition: "center center" },
  { title: "Care Plus São Paulo",     subtitle: "Unidade Morumbi",    image: recepcaomorumbi,  href: "/unidades/morumbi",     imagePosition: "center center" },
  { title: "Care Plus Rio de Janeiro",subtitle: "Unidade Rio Sul",    image: recepcaorj,       href: "/unidades/rj",          imagePosition: "center center" },
  { title: "Care Plus São Paulo",     subtitle: "Unidade Brooklin",   image: recepcaobrooklin, href: "/unidades/brooklin",    imagePosition: "center center" },
];

/* ── Location card ── */
function LocationCard({ location, compact = false }) {
  return (
    <Link
      to={location.href}
      className={`relative block h-full ${compact ? "aspect-[1.2/1]" : "aspect-square"} rounded-[14px] overflow-hidden no-underline bg-[#dce9f5] shadow-[0_16px_36px_rgba(122,209,128,0.12)] group`}
    >
      <img
        src={location.image}
        alt={location.title}
        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-[350ms] group-hover:scale-[1.04]"
        style={{ objectPosition: location.imagePosition }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[rgba(4,16,29,0.74)] via-[rgba(4,16,29,0.22)] to-[rgba(4,16,29,0.02)]" />
      <div className="absolute right-6 bottom-[22px] left-6 z-[1]">
        <h3 className="flex items-center flex-wrap gap-2 text-white font-bold font-[Roboto,sans-serif] text-[clamp(1.1rem,2.4vw,1.5rem)] leading-[1.12] [text-shadow:0_4px_18px_rgba(0,0,0,0.28)] sm:text-[1.7rem]">
          {location.title}
          <FaChevronRight aria-hidden="true" />
        </h3>
        <p className="mt-[10px] text-white text-sm font-normal font-[Roboto,sans-serif] leading-[1.35] [text-shadow:0_4px_18px_rgba(0,0,0,0.28)]">
          {location.subtitle}
        </p>
      </div>
    </Link>
  );
}

function Home() {
  const [activeAudienceId, setActiveAudienceId] = useState("credenciado");
  const activeAudience = audienceProfiles.find((p) => p.id === activeAudienceId) ?? audienceProfiles[0];
  const ActiveIcon = activeAudience.Icon;

  return (
    <section className="relative overflow-hidden py-[72px] pb-10 font-[Roboto,sans-serif]">
      {/* decorative rings */}
      <span className="pointer-events-none absolute right-[-140px] top-[140px] w-[360px] h-[360px] rounded-full border border-[rgba(52,148,163,0.55)]" />
      <span className="pointer-events-none absolute left-[-110px] bottom-[210px] w-[300px] h-[300px] rounded-full border border-[rgba(187,137,76,0.45)]" />

      <div className="relative z-[1] mx-auto w-full max-w-custom px-4">

        {/* ── Plans copy ── */}
        <div className="flex justify-center">
          <div className="max-w-[780px] px-6 flex flex-col items-center text-center">
            <p className="text-[#1c9770] text-[0.95rem] font-bold tracking-[0.06em] font-[Roboto,sans-serif] mb-3">
              NOSSOS PLANOS
            </p>
            <h2 className="text-[#1c9770] text-[clamp(2.3rem,4.6vw,2.5rem)] leading-[1.08] tracking-[-0.05em] font-bold font-[Roboto,sans-serif] mb-3">
              Soluções personalizadas em saúde<br />com absoluta dedicação e cuidado
            </h2>
            <p className="max-w-[620px] text-black font-[Roboto,sans-serif] text-[1.18rem] leading-[1.42] sm:text-base">
              Humanização, qualidade de vida e experiência com<br />a melhor relação custo-benefício
            </p>
          </div>
        </div>

        {/* ── Plan cards ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-[52px] md:mt-10">
          {plans.map((plan) => (
            <article key={plan.title} className="plan-card">
              <div className="p-[10px] pb-0">
                <img
                  className="block w-full h-[260px] object-cover rounded-[22px] shadow-[0_10px_24px_rgba(20,43,67,0.12)] md:h-[230px]"
                  src={plan.image}
                  alt={plan.title}
                />
              </div>
              <div className="relative z-[1] flex flex-col min-h-[300px] p-[22px] md:min-h-0">
                <h3 className="m-0 text-[#7AD180] font-bold font-[Roboto,sans-serif]">{plan.title}</h3>
                <p className="mt-1 mb-[18px] text-[#93CB52] text-[1.1rem] leading-[1.12] font-normal font-[Roboto,sans-serif]">{plan.subtitle}</p>
                <p className="text-black text-base leading-[1.55] font-normal font-[Roboto,sans-serif]">{plan.description}</p>
                <Link
                  to={plan.href}
                  className="inline-flex items-center gap-[10px] mt-auto pt-5 font-bold no-underline text-[#7AD180]"
                >
                  <span>{plan.linkLabel}</span>
                  <FaChevronRight aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* ── Plans CTA ── */}
        <div className="flex justify-center mt-[34px]">
          <Link
            to="/planos"
            className="relative inline-flex items-center gap-3 px-[26px] py-4 rounded-[999px] border border-[rgba(255,255,255,0.62)] text-[#1c9770] font-bold no-underline shadow-[0_18px_36px_rgba(23,56,92,0.14),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-[22px] before:content-[''] before:absolute before:inset-[1px] before:rounded-[999px] before:bg-gradient-to-b before:from-[rgba(255,255,255,0.34)] before:to-[rgba(255,255,255,0.04)] before:pointer-events-none"
          >
            Ver Planos e Produtos
            <FaChevronRight aria-hidden="true" />
          </Link>
        </div>

        {/* ── Exclusive programs ── */}
        <section className="exclusive-programs-section mt-[72px] px-7 py-[76px] rounded-[40px] md:mt-14 md:px-5 md:py-14 sm:mt-14 sm:px-4 sm:py-12 sm:rounded-[28px]">
          <div className="flex justify-center">
            <div className="relative z-[1] max-w-[760px] text-center">
              <h2 className="m-0 text-[#1c9770] text-[clamp(2rem,4vw,3rem)] leading-[1.14] tracking-[-0.04em] font-bold font-[Roboto,sans-serif]">
                Programas e serviços exclusivos:<br />
                <span className="font-bold">a melhor experiência em saúde</span>
              </h2>
              <p className="mt-[18px] text-black text-[1.14rem] leading-[1.55] font-normal font-[Roboto,sans-serif] sm:text-base">
                Mais do que cuidado, a Care Plus proporciona facilidade e comodidade<br />
                para todos os beneficiários e empresas.
              </p>
            </div>
          </div>

          <div className="relative z-[1] grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-12">
            {exclusivePrograms.map((item) => {
              const IconComponent = item.Icon;
              return (
                <article key={item.title} className="h-full px-[10px]">
                  {/* icon floats above the card */}
                  <div className="relative z-[2] flex items-center justify-center w-[62px] h-[62px] mx-auto -mb-[31px] rounded-[20px] bg-gradient-to-b from-[rgba(122,209,195,0.98)] to-[rgba(122,209,128,0.92)] text-white shadow-[0_10px_24px_rgba(122,209,128,0.16),inset_0_1px_0_rgba(255,255,255,0.9)]">
                    <IconComponent size={28} aria-hidden="true" />
                  </div>
                  <div className="relative h-full pt-14 pb-7 px-7 rounded-[18px] bg-[rgba(255,255,255,0.72)] border border-[rgba(255,255,255,0.64)] shadow-[0_18px_36px_rgba(76,173,63,0.12)] text-center backdrop-blur-[12px] sm:pt-[52px] sm:px-[22px] sm:pb-6">
                    <h3 className="m-0 mb-[18px] text-[#1c9770] text-[1.2rem] leading-[1.28] font-bold font-[Roboto,sans-serif]">{item.title}</h3>
                    <p className="text-black text-base leading-[1.55] font-normal font-[Roboto,sans-serif]">{item.description}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="relative z-[1] flex justify-center mt-[34px]">
            <Link
              to="/gestao-de-saude"
              className="inline-flex items-center gap-[10px] mx-auto mt-5 px-[30px] py-4 rounded-[18px] bg-gradient-to-r from-[#1c9770] to-[#93CB52] text-white font-medium no-underline shadow-[0_18px_30px_rgba(36,196,63,0.2),inset_0_1px_0_rgba(255,255,255,0.35)]"
            >
              Conheça a Gestão de Saúde
              <FaChevronRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* ── Audience tabs ── */}
        <section className="audience-section">
          <div className="flex justify-center">
            <div className="w-full xl:w-8/12">
              <div className="audience-copy text-center mx-auto">
                <p className="home-plans-eyebrow mb-3">PARA QUEM BUSCA</p>
                <h2 className="audience-title">
                  Um espaço personalizado
                  <br />
                  para o seu perfil
                </h2>
              </div>
            </div>
          </div>

          {/* Tab bar */}
          <div
            className="audience-tabs"
            role="tablist"
            aria-label="Perfis de acesso Care Plus"
          >
            {audienceProfiles.map((profile) => {
              const IconComponent = profile.Icon;
              const isActive = profile.id === activeAudienceId;
              return (
                <button
                  key={profile.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveAudienceId(profile.id)}
                  className={`audience-tab ${isActive ? "is-active" : ""}`}
                >
                  <span className="audience-tab__icon">
                    <IconComponent size={20} aria-hidden="true" />
                  </span>
                  <span>{profile.label}</span>
                </button>
              );
            })}
          </div>

          {/* Panel */}
          <div className="audience-panel">
            {/* Visual */}
            <div className="audience-panel__visual">
              <img
                src={activeAudience.image}
                alt={activeAudience.imageAlt}
                className="audience-panel__image"
              />
            </div>

            {/* Card */}
            <div className="audience-panel__card">
              <div className="audience-panel__icon">
                <ActiveIcon size={28} aria-hidden="true" />
              </div>

              <div className="audience-panel__content">
                <h3 className="audience-panel__title">
                  {activeAudience.title}
                </h3>
                <p className="audience-panel__description">
                  {activeAudience.description}
                </p>
                <Link
                  to={activeAudience.href}
                  className="audience-panel__button"
                >
                  <span>{activeAudience.cta}</span>
                  <BsArrowRight size={24} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Locations ── */}
        <section className="mt-[72px] pb-3 font-[Roboto,sans-serif] md:mt-14 sm:mt-14">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-4 xl:gap-5 items-stretch">
            <div className="flex flex-col justify-center h-full max-w-[340px] px-3 py-[10px] sm:max-w-full">
              <p className="text-[#1c9770] text-[0.95rem] font-bold tracking-[0.06em] mb-3">NOSSAS UNIDADES</p>
              <h2 className="text-[#1c9770] text-[clamp(2rem,3.5vw,3rem)] leading-[1.08] font-bold">Locais de atendimento</h2>
              <p className="mt-[22px] text-black text-[1.12rem] leading-[1.6] sm:text-base sm:mt-4">
                Conheça mais sobre as unidades Care Plus e escolha o ponto de atendimento ideal para a sua empresa e seus beneficiários.
              </p>
              <div className="pt-2">
                <Link
                  to="/unidades"
                  className="inline-flex items-center justify-center min-h-[56px] px-7 mt-7 border-2 border-[#93CB52] rounded-[999px] text-[#1c9770] bg-white font-semibold no-underline transition-all duration-[250ms] hover:text-[#7AD1C3] hover:bg-[#f6f9ff] hover:shadow-[0_12px_26px_rgba(122,209,128,0.12)] hover:-translate-y-[2px] sm:w-full sm:mt-[22px]"
                >
                  Explorar todas as unidades
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {locations.slice(0, 2).map((loc) => (
                <LocationCard key={loc.title + loc.subtitle} location={loc} />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
            {locations.slice(2).map((loc) => (
              <LocationCard key={loc.title + loc.subtitle} location={loc} compact />
            ))}
            <LocationCard
              location={{
                title: "Care Plus São Paulo",
                subtitle: "Unidade Pinheiros",
                image: recepcaopinheiros,
                href: "/unidades/internacional",
                imagePosition: "center center",
              }}
              compact
            />
          </div>
        </section>

      </div>
    </section>
  );
}

export default Home;
