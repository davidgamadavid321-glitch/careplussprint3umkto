import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import CarePlus from "../../assets/branding/CarePlus.svg";

const headerBaseCls =
  "product-header sticky top-0 z-30 [backdrop-filter:blur(14px)] bg-[linear-gradient(180deg,rgba(248,252,250,0.9),rgba(248,252,250,0.58)_72%,rgba(248,252,250,0))]";

const minimalHeaderCls =
  "product-header product-header--minimal-desktop [backdrop-filter:blur(10px)] bg-[linear-gradient(180deg,rgba(248,252,250,0.76),rgba(248,252,250,0.24)_72%,rgba(248,252,250,0))]";

const homeLinkCls =
  "inline-flex min-h-10 items-center gap-2 rounded-full border border-[rgba(20,54,44,0.1)] bg-[rgba(255,255,255,0.68)] px-4 text-cp-text no-underline font-bold shadow-[0_8px_20px_rgba(20,54,44,0.04)] transition-all duration-[220ms] hover:-translate-y-px hover:border-[rgba(20,54,44,0.18)] hover:bg-[rgba(255,255,255,0.9)] hover:shadow-[0_12px_24px_rgba(20,54,44,0.05)]";

const minimalHomeLinkCls =
  "min-h-9 px-[14px] border-[rgba(20,54,44,0.08)] bg-[rgba(255,255,255,0.54)] text-[rgba(20,54,44,0.88)] shadow-none hover:translate-y-0 hover:border-[rgba(20,54,44,0.14)] hover:bg-[rgba(255,255,255,0.72)] hover:shadow-none";

function ProductHeader({ contextLabel, compactMobileHeader = false, minimalDesktopHeader = false }) {
  const headerClassName = [
    minimalDesktopHeader ? minimalHeaderCls : headerBaseCls,
    compactMobileHeader
      ? "product-header--compact-mobile max-md:[backdrop-filter:blur(10px)] max-md:bg-[linear-gradient(180deg,rgba(248,252,250,0.86),rgba(248,252,250,0.46)_72%,rgba(248,252,250,0))]"
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={headerClassName}>
      <div className="container-fluid custom-container max-md:py-0">
        <div
          className={`grid min-h-[72px] grid-cols-[minmax(0,1fr)_auto] items-center gap-5 max-lg:grid-cols-1 ${
            minimalDesktopHeader ? "min-h-16" : ""
          } ${compactMobileHeader ? "max-md:hidden" : ""}`}
        >
          <div className="flex min-w-0 items-center gap-4">
            <Link className="inline-flex items-center no-underline" to="/" aria-label="Voltar para a home do Care Plus">
              <img src={CarePlus} alt="Care Plus" className="h-auto w-[156px]" />
            </Link>

            {!minimalDesktopHeader ? (
              <span className="inline-flex min-h-[38px] items-center rounded-full border border-[rgba(20,54,44,0.09)] bg-[rgba(255,255,255,0.52)] px-[15px] text-[0.82rem] font-bold tracking-[0.02em] text-[rgba(61,93,84,0.94)] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
                {contextLabel}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-3 max-lg:flex-wrap">
            {!minimalDesktopHeader ? (
              <div className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[rgba(122,209,195,0.22)] bg-[rgba(122,209,195,0.1)] px-[13px] text-[0.82rem] font-bold text-cp-text max-sm:hidden">
                <ShieldCheck size={16} aria-hidden="true" />
                <span>Consentimento e transparência desde o início</span>
              </div>
            ) : null}

            <Link to="/" className={`${homeLinkCls} ${minimalDesktopHeader ? minimalHomeLinkCls : ""}`}>
              <ArrowLeft size={16} aria-hidden="true" />
              Voltar para a home
            </Link>
          </div>
        </div>

        {compactMobileHeader ? (
          <div className="hidden min-h-[34px] items-center justify-start gap-0 pb-0.5 pt-1 max-md:flex max-sm:min-h-8 max-sm:pb-px max-sm:pt-[3px]">
            <Link
              to="/"
              className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[12px] border border-[rgba(20,54,44,0.08)] bg-[rgba(255,255,255,0.78)] text-cp-text shadow-[0_6px_16px_rgba(20,54,44,0.04)] transition-all duration-[220ms] hover:-translate-y-px hover:border-[rgba(20,54,44,0.18)] hover:shadow-[0_12px_22px_rgba(20,54,44,0.08)] focus-visible:border-[rgba(28,151,112,0.34)] focus-visible:shadow-[0_0_0_4px_rgba(28,151,112,0.08),0_12px_22px_rgba(20,54,44,0.08)] max-sm:h-8 max-sm:w-8"
              aria-label="Voltar para a home do Care Plus"
              title="Voltar para a home"
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>
    </header>
  );
}

export default ProductHeader;
