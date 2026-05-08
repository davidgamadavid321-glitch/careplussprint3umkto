import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, User, HeadsetIcon, Target, Sprout, Menu, X, ChevronDown } from "lucide-react";
import CarePlus from "../../../assets/branding/CarePlus.svg";
import { clearAuthenticatedUser, readAuthenticatedUser } from "../../auth/authStorage";
import { clearOnboardingFlowContext } from "../../onboarding/flowStorage";

function resolvePrimaryName(user) {
  const fullName = user?.full_name?.trim();
  if (!fullName) return "";
  return fullName.split(/\s+/)[0];
}

const dropdowns = [
  {
    id: "careplus",
    label: "A CarePlus",
    cols: true,
    width: "w-[580px]",
    items: [
      { label: "A Empresa" }, { label: "Perguntas Frequentes" },
      { label: "Diferenciais" }, { label: "Materiais de Saúde" },
      { label: "Rede Plus" }, { label: "Declaração de Cookies" },
      { label: "Gestão de Saúde" }, { label: "Termos e Condições" },
      { label: "O Lado Plus da Saúde" }, { label: "Portal de Privacidade" },
      { label: "Responsabilidade Social" }, { label: "Resultados Financeiros" },
      { label: "Exerça seus Direitos" },
    ],
  },
  {
    id: "planos",
    label: "Planos e Produtos",
    cols: true,
    width: "w-[430px]",
    items: [
      { label: "Planos individuais" },
      { label: "Planos empresariais", to: "/planos" },
      { label: "Coberturas" },
      { label: "Benefícios", to: "/planos" },
      { label: "Tabela de Preços" },
      { label: "Comparar planos", to: "/planos" },
    ],
  },
  {
    id: "carreira",
    label: "Carreira",
    width: "w-[240px]",
    items: [{ label: "Carreiras" }, { label: "Vagas" }],
  },
  {
    id: "faleconosco",
    label: "Fale Conosco",
    width: "w-[240px]",
    items: [
      { label: "Solicite uma proposta" },
      { label: "Contato" },
      { label: "Canal de Denúncias" },
    ],
  },
];

/* shared class for topbar hover-slide effect */
const topbarInteractive =
  "relative overflow-hidden inline-flex items-center justify-center px-5 py-[10px] border-0 bg-transparent text-[#444] font-bold no-underline transition-all duration-300 z-[1] " +
  "before:content-[''] before:absolute before:top-0 before:left-0 before:h-0 before:w-full before:transition-[height] before:duration-300 before:-z-10 " +
  "hover:before:h-full";

function Header() {
  const navigate = useNavigate();
  const [authenticatedUser, setAuthenticatedUser] = useState(() => readAuthenticatedUser());
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const primaryName = resolvePrimaryName(authenticatedUser);
  const ctaLabel = primaryName || "Seja Plus";

  function handleLogout() {
    clearAuthenticatedUser();
    clearOnboardingFlowContext();
    setAuthenticatedUser(null);
    navigate("/login");
  }

  function toggleDropdown(id) {
    setOpenDropdown((cur) => (cur === id ? null : id));
  }

  return (
    <header className="border-t-[5px] border-[#404040] bg-white font-[Manrope,sans-serif]">

      {/* ── Topbar ───────────────────────────────────────── */}
      <div className="border-b border-[#e5e5e5]">
        <div className="mx-auto w-full max-w-custom px-4">
          <div className="flex items-center justify-between min-h-[40px] text-[#666] text-sm">

            {/* Left icons */}
            <div className="flex items-center gap-2">
              <Link
                to="/missoes"
                aria-label="Missões"
                className={`${topbarInteractive} before:bg-[#7AD1C3]`}
              >
                <Target size={18} />
              </Link>
              <Link
                to="/mundo"
                aria-label="Mundo"
                className={`${topbarInteractive} before:bg-[#7AD180]`}
              >
                <Sprout size={18} />
              </Link>
            </div>

            {/* Center links (desktop only) */}
            <div className="hidden lg:flex justify-center gap-0">
              {["Benefício", "RH", "Corretor", "Credenciado"].map((lbl) => (
                <a
                  key={lbl}
                  href="#"
                  className={`${topbarInteractive} before:bg-[#7AD180]`}
                >
                  {lbl}
                </a>
              ))}
            </div>

            {/* Right phone */}
            <div className="flex items-center gap-2 md:gap-3">
              <HeadsetIcon size={18} />
              <button className="hidden sm:inline bg-transparent border-0 text-[#444] cursor-pointer font-medium">
                0800-013-2992
              </button>
              <span className="hidden sm:inline">-</span>
              <button className="hidden sm:inline bg-transparent border-0 text-[#444] cursor-pointer font-medium">
                0800-771-7750
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main navbar ──────────────────────────────────── */}
      <div className="border-b-[3px] border-[#1C9770]">
        <div className="mx-auto w-full max-w-custom px-4">
          <nav className="flex flex-wrap items-center min-h-[84px] bg-white py-0">

            {/* Logo */}
            <Link to="/" className="flex-none mr-8">
              <img src={CarePlus} alt="CarePlus" className="w-[176px] h-auto" />
            </Link>

            {/* Mobile toggle */}
            <button
              className="ml-auto xl:hidden inline-flex items-center justify-center w-11 h-11 border border-[rgba(28,151,112,0.18)] rounded-[10px] bg-transparent focus:outline-none focus-visible:outline-[3px] focus-visible:outline focus-visible:outline-[rgba(28,151,112,0.18)] focus-visible:outline-offset-2"
              onClick={() => setIsNavOpen((v) => !v)}
              aria-expanded={isNavOpen}
              aria-label="Toggle navigation"
            >
              {isNavOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {/* Collapsible area */}
            <div
              className={`${
                isNavOpen ? "flex" : "hidden"
              } xl:flex flex-col xl:flex-row w-full xl:w-auto pt-4 xl:pt-0 pb-[18px] xl:pb-0 border-t xl:border-t-0 border-[rgba(28,151,112,0.12)] mt-[10px] xl:mt-0 bg-white`}
            >
              {/* Nav links */}
              <ul className="flex flex-col xl:flex-row items-start xl:items-center gap-0 xl:gap-[clamp(14px,1.4vw,26px)] mx-auto mb-2 xl:mb-0 w-full xl:w-auto">

                {dropdowns.map((dd) => (
                  <li
                    key={dd.id}
                    className="relative group w-full xl:w-auto xl:py-[30px]"
                  >
                    <button
                      className="flex items-center justify-between xl:justify-center gap-2 w-full xl:w-auto text-[#555] text-[15px] font-medium py-3 xl:py-0 px-0 bg-transparent border-0 hover:text-[#1C9770] transition-colors duration-[250ms] whitespace-nowrap"
                      onClick={() => toggleDropdown(dd.id)}
                      aria-expanded={openDropdown === dd.id}
                    >
                      {dd.label}
                      <ChevronDown
                        size={12}
                        className={`transition-transform duration-[250ms] ${
                          openDropdown === dd.id ? "rotate-180" : ""
                        } xl:group-hover:rotate-180`}
                      />
                    </button>

                    {/* Dropdown panel */}
                    <ul
                      className={`
                        ${openDropdown === dd.id ? "block" : "hidden"}
                        xl:hidden xl:group-hover:block
                        xl:absolute xl:top-full xl:left-0
                        bg-white border-none rounded-[18px]
                        xl:shadow-[0_18px_45px_rgba(0,0,0,0.12)]
                        p-[22px] mt-0
                        ${dd.width ?? ""}
                        ${dd.cols ? "grid grid-cols-1 xl:grid-cols-2 gap-x-5 gap-y-0" : ""}
                        xl:opacity-0 xl:invisible xl:pointer-events-none
                        xl:group-hover:opacity-100 xl:group-hover:visible xl:group-hover:pointer-events-auto
                        transition-[opacity,visibility] duration-[250ms]
                        z-50 w-full xl:w-auto
                        xl:shadow-[0_18px_45px_rgba(0,0,0,0.12)]
                      `}
                    >
                      {dd.items.map((item) => (
                        <li key={item.label}>
                          {item.to ? (
                            <Link
                              className="block rounded-[12px] px-3 py-[10px] text-sm font-medium text-[#4b5563] transition-all duration-200 hover:bg-[rgba(28,151,112,0.08)] hover:text-[#1C9770] hover:translate-x-1"
                              to={item.to}
                            >
                              {item.label}
                            </Link>
                          ) : (
                            <a
                              href="#"
                              className="block rounded-[12px] px-3 py-[10px] text-sm font-medium text-[#4b5563] transition-all duration-200 hover:bg-[rgba(28,151,112,0.08)] hover:text-[#1C9770] hover:translate-x-1"
                            >
                              {item.label}
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}

                {/* Direct links */}
                <li className="w-full xl:w-auto">
                  <Link
                    to="/mundo"
                    className="flex items-center gap-2 text-[#555] text-[15px] font-medium py-3 xl:py-0 hover:text-[#1C9770] transition-colors duration-[250ms] whitespace-nowrap"
                  >
                    Mundo
                  </Link>
                </li>
                <li className="w-full xl:w-auto">
                  <Link
                    to="/missoes"
                    className="flex items-center gap-2 text-[#555] text-[15px] font-medium py-3 xl:py-0 hover:text-[#1C9770] transition-colors duration-[250ms] whitespace-nowrap"
                  >
                    Missões
                  </Link>
                </li>
              </ul>

              {/* Actions area */}
              <div
                className={`flex items-center gap-3 xl:pl-5 ${
                  isNavOpen
                    ? "flex-col items-stretch pt-4 gap-3"
                    : "xl:flex-row xl:items-center"
                }`}
              >
                <div className="hidden xl:block w-px h-12 bg-[#ddd]" />

                <button className="flex items-center gap-2 border-0 bg-transparent text-[#555] text-[15px] transition-colors duration-300 hover:text-[#111] whitespace-nowrap">
                  <span className="hidden sm:inline">Buscar</span>
                  <Search size={20} />
                </button>

                <div className="flex items-center gap-2 xl:flex-row flex-col xl:items-center">
                  <Link
                    to={primaryName ? "/" : "/login"}
                    className="inline-flex items-center justify-center gap-2 bg-[#1C9770] hover:bg-[#157A5A] text-white border-0 rounded-lg px-[18px] py-[11px] text-[15px] font-semibold transition-colors duration-300 whitespace-nowrap w-full xl:w-auto"
                  >
                    {ctaLabel}
                    <User size={18} />
                  </Link>

                  {primaryName ? (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="border border-[#cfd8d3] bg-white text-[#1c4337] rounded-lg px-4 py-[11px] text-sm font-semibold whitespace-nowrap transition-all duration-200 hover:bg-[#eff8f5] hover:border-[#1c9770] hover:text-[#157a5a] w-full xl:w-auto"
                    >
                      Sair
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Header;
