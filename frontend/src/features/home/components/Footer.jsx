import { createElement } from "react";
import { FileText, Stethoscope } from "lucide-react";
import { Link } from "react-router-dom";
import {
  FaFacebookF, FaYoutube, FaInstagram, FaLinkedinIn,
  FaFileMedical, FaGooglePlay, FaApple,
} from "react-icons/fa";
import ANS    from "../../../assets/badges/ANS.svg";
import GODADDY from "../../../assets/partners/GODADDY.png";

const quickLinks = [
  { icon: FaFileMedical, label: "Resultado de Exames" },
  { icon: FileText,      label: "Convênios Médicos" },
  { icon: Stethoscope,   label: "Encontre um Médico" },
];

const columns = [
  {
    title: "Sobre a CarePlus",
    links: [
      { label: "A empresa" }, { label: "Diferenciais" }, { label: "Rede Plus" },
      { label: "Gestão de Saúde" }, { label: "O Lado Plus da Saúde" },
      { label: "Responsabilidade Social" }, { label: "Perguntas Frequentes" },
    ],
  },
  {
    title: "Planos e Produtos",
    links: [
      { label: "Planos Individuais" }, { label: "Coberturas" },
      { label: "Tabela de Preços" },
      { label: "Planos Empresariais", to: "/planos" },
      { label: "Benefícios", to: "/planos" },
      { label: "Comparar Planos", to: "/planos" },
    ],
  },
  {
    title: "Carreira",
    links: [{ label: "Carreiras" }, { label: "Vagas" }],
  },
  {
    title: "Fale Conosco",
    links: [
      { label: "Solicite Uma Proposta" },
      { label: "Contato" },
      { label: "Canal de Denúncias" },
    ],
  },
];

const bottomLinks = [
  "Acessibilidade","Aviso de Privacidade","Termos & Condições",
  "Contato","Mapa do site","Transparência Salarial",
];

function Footer() {
  return (
    <footer>

      {/* ── Main green band ── */}
      <div className="bg-[#1c9770] text-white">
        <div className="mx-auto w-full max-w-custom px-4 py-12">

          {/* Quick-access cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickLinks.map(({ icon, label }) => (
              <a
                key={label}
                href="#"
                className="flex items-center gap-4 bg-white text-[#1f2d3d] no-underline rounded-[24px] p-6 transition-transform duration-[250ms] h-full hover:scale-[1.02]"
              >
                {createElement(icon, { size: 22, className: "text-[#7AD180] flex-shrink-0" })}
                <span className="text-lg font-medium">{label}</span>
              </a>
            ))}
          </div>

          <hr className="border-[#93CB52] opacity-100 my-10" />

          {/* Nav columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-xl font-bold mb-5">{col.title}</h3>
                <ul className="list-none p-0 m-0 space-y-3">
                  {col.links.map((lk) =>
                    lk.to ? (
                      <li key={lk.label}>
                        <Link
                          to={lk.to}
                          className="text-white no-underline transition-all duration-200 hover:underline"
                        >
                          {lk.label}
                        </Link>
                      </li>
                    ) : (
                      <li key={lk.label}>
                        <a href="#" className="text-white no-underline transition-all duration-200 hover:underline">
                          {lk.label}
                        </a>
                      </li>
                    )
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom lime band ── */}
      <div className="bg-[#7AD180] text-white">
        <div className="mx-auto w-full max-w-custom px-4 py-12">

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Certifications */}
            <div>
              <h4 className="text-[22px] font-medium mb-[18px]">Certificações</h4>
              <img src={GODADDY} alt="Certificações" className="max-w-[180px] w-full" />
            </div>

            {/* App stores */}
            <div>
              <h4 className="text-[22px] font-medium mb-[18px]">Baixe o app Care Plus</h4>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://play.google.com/store/apps/details?id=com.careplus.mobile&hl=pt_BR"
                  className="inline-flex items-center gap-[10px] bg-[#93CB52] text-white no-underline px-4 py-3 rounded-lg transition-opacity duration-200 text-sm hover:opacity-90"
                >
                  <FaGooglePlay size={20} />
                  <span>Google Play</span>
                </a>
                <a
                  href="https://apps.apple.com/br/app/care-plus/id899562421"
                  className="inline-flex items-center gap-[10px] bg-[#93CB52] text-white no-underline px-4 py-3 rounded-lg transition-opacity duration-200 text-sm hover:opacity-90"
                >
                  <FaApple size={20} />
                  <span>App Store</span>
                </a>
              </div>
            </div>

            {/* ANS */}
            <div>
              <h4 className="text-[22px] font-medium mb-[18px]">ANS</h4>
              <div className="flex flex-col gap-3">
                <img src={ANS} alt="Logo ANS" className="w-[140px] h-auto object-contain" />
                <div className="inline-block w-fit border border-[rgba(255,255,255,0.6)] bg-[#6b7280] px-4 py-[6px] text-sm">
                  ANS No 37995-6
                </div>
              </div>
            </div>

            {/* Social */}
            <div>
              <h4 className="text-[22px] font-medium mb-[18px]">Redes Sociais</h4>
              <div className="flex items-center gap-6 text-[20px]">
                {[FaLinkedinIn, FaInstagram, FaFacebookF, FaYoutube].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="text-white no-underline inline-flex transition-transform duration-200 hover:scale-110"
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <hr className="border-[rgba(255,255,255,0.4)] opacity-100 my-4" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <p className="text-xs leading-[1.7] text-[rgba(255,255,255,0.9)] max-w-[520px]">
              Copyright 2026 - Care Plus Medicina Assistencial LTDA | Todos os direitos reservados
              <br />CNPJ: 00.000.000/0001-00
              <br />Endereço: Alameda Exemplo, 687 - 12o andar
              <br />Alphaville - Barueri - SP - CEP: 06454-040
            </p>

            <div className="flex flex-wrap gap-x-4 gap-y-[10px] lg:justify-end">
              {bottomLinks.map((lbl) => (
                <a key={lbl} href="#" className="text-xs text-[rgba(255,255,255,0.95)] no-underline hover:underline hover:text-white">
                  {lbl}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
