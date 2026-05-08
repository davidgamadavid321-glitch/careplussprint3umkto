import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Info, Lock, Mail, ShieldCheck } from "lucide-react";
import { FaApple } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import CarePlus from "../../../assets/branding/CarePlus.svg";
import { loginUser } from "../../../lib/api";
import { saveAuthenticatedUser } from "../authStorage";
import { clearOnboardingFlowContext, writeOnboardingFlowContext } from "../../onboarding/flowStorage";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const initialValues = { email: "", password: "" };

function validateField(name, value) {
  if (name === "email") {
    if (!value.trim()) return "Informe seu e-mail para continuar.";
    if (!emailPattern.test(value)) return "Digite um e-mail válido, como nome@exemplo.com.";
  }
  if (name === "password") {
    if (!value.trim()) return "Informe sua senha para entrar.";
    if (value.trim().length < 8) return "Sua senha precisa ter pelo menos 8 caracteres.";
  }
  return "";
}

function validateForm(values) {
  const nextErrors = {};
  Object.entries(values).forEach(([name, value]) => {
    const error = validateField(name, value);
    if (error) nextErrors[name] = error;
  });
  return nextErrors;
}

/* shared classes */
const backLinkCls =
  "inline-flex items-center gap-[10px] min-h-[40px] px-4 rounded-full border border-[rgba(20,54,44,0.1)] bg-[rgba(255,255,255,0.62)] text-[rgba(20,54,44,0.92)] no-underline font-bold shadow-[0_12px_24px_rgba(20,54,44,0.04)] transition-all duration-[220ms] hover:border-[rgba(20,54,44,0.16)] hover:bg-[rgba(255,255,255,0.82)] hover:shadow-[0_16px_28px_rgba(20,54,44,0.06)] hover:-translate-y-px";

const socialBtnCls =
  "inline-flex items-center justify-center gap-3 min-h-[46px] max-md:min-h-[54px] px-[18px] rounded-[16px] border border-[rgba(205,224,217,0.92)] bg-[rgba(255,255,255,0.74)] text-[rgba(20,54,44,0.94)] font-bold transition-all duration-[220ms] hover:border-[rgba(20,54,44,0.18)] hover:shadow-[0_12px_24px_rgba(20,54,44,0.06)] hover:-translate-y-px";

const textBtnCls =
  "inline-flex flex-1 items-center min-h-[40px] py-[6px] border-none bg-transparent text-[rgba(7,109,79,0.98)] font-bold leading-[1.34] text-[0.82rem] transition-all duration-[220ms] hover:text-[rgba(5,87,63,1)] hover:underline hover:decoration-[rgba(28,151,112,0.3)]";

function inputWrapCls(hasError) {
  return [
    "flex items-center gap-3 min-h-[50px] max-md:min-h-[54px] px-4 rounded-[16px] border",
    "transition-all duration-[250ms]",
    "hover:border-[rgba(20,54,44,0.2)]",
    "focus-within:border-[rgba(28,151,112,0.44)] focus-within:shadow-[0_0_0_4px_rgba(28,151,112,0.08),0_12px_22px_rgba(20,54,44,0.06)] focus-within:-translate-y-px",
    hasError
      ? "border-[rgba(194,66,46,0.42)] bg-[linear-gradient(180deg,#ffffff,rgba(255,249,248,0.98))] shadow-[0_0_0_4px_rgba(194,66,46,0.08),0_10px_20px_rgba(194,66,46,0.05)]"
      : "border-[rgba(205,224,217,0.92)] bg-[rgba(255,255,255,0.82)] shadow-[inset_0_1px_0_rgba(255,255,255,0.84)]",
  ].join(" ");
}

function LoginPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [helperMessage, setHelperMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { document.title = "Care Plus | Login"; }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    const nextValues = { ...values, [name]: value };
    setValues(nextValues);
    setHelperMessage((cur) => (cur?.type === "error" ? null : cur));
    if (touched[name]) {
      setErrors((cur) => ({ ...cur, [name]: validateField(name, value) }));
    }
  }

  function handleBlur(event) {
    const { name, value } = event.target;
    setTouched((cur) => ({ ...cur, [name]: true }));
    setErrors((cur) => ({ ...cur, [name]: validateField(name, value) }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateForm(values);
    setTouched({ email: true, password: true });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) { setHelperMessage(null); return; }
    try {
      setIsSubmitting(true);
      setHelperMessage(null);
      const response = await loginUser({ email: values.email.trim(), password: values.password });
      const flowContext = {
        origin: "login",
        email: response?.user?.email ?? values.email.trim(),
        user: response?.user ?? null,
      };
      saveAuthenticatedUser(response?.user ?? null);
      clearOnboardingFlowContext();
      if (response?.user?.onboarding_completed) { navigate("/"); return; }
      writeOnboardingFlowContext(flowContext);
      navigate("/onboarding", { state: flowContext });
    } catch (error) {
      setHelperMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Não foi possível entrar agora. Tente novamente.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function showTemporaryMessage(text) {
    setHelperMessage({ type: "info", text });
  }

  const emailErr = errors.email && touched.email;
  const passErr  = errors.password && touched.password;

  return (
    <>
      <a className="skip-link" href="#main-content">Pular para o conteúdo</a>

      <main id="main-content" className="min-h-screen [min-height:100dvh]">
        <section className="login-page" aria-labelledby="login-title">

          {/* Container */}
          <div className="relative z-[1] w-full px-[clamp(18px,5vw,26px)] sm:px-4 md:px-0 max-w-[430px] mx-auto md:max-w-none">

            {/* Mobile back */}
            <div className="flex md:hidden mb-[10px]">
              <Link
                to="/"
                aria-label="Voltar para a home do Care Plus"
                className="inline-flex items-center justify-center w-[52px] h-[52px] sm:w-[48px] sm:h-[48px] rounded-[22px] sm:rounded-[20px] border border-[rgba(20,54,44,0.1)] bg-[rgba(255,255,255,0.7)] shadow-[0_10px_24px_rgba(20,54,44,0.05)] transition-all duration-[220ms]"
              >
                <ArrowLeft size={20} aria-hidden="true" />
              </Link>
            </div>

            {/* Grid */}
            <div className="login-grid">

              {/* ── Hero ── */}
              <div className="login-hero">
                <div className="relative z-[1] flex flex-col justify-between" style={{ minHeight: "100%" }}>
                  <div className="inline-flex items-center w-fit">
                    <img
                      src={CarePlus}
                      alt="Care Plus"
                      className="w-[clamp(190px,16vw,242px)] max-w-full h-auto"
                      style={{ filter: "brightness(0) invert(1) drop-shadow(0 18px 28px rgba(7,46,36,0.14))" }}
                    />
                  </div>
                  <div className="max-w-[360px] mt-auto pt-[clamp(56px,7vw,96px)]">
                    <h1 className="max-w-[6.1ch] text-[#f8fcfa] text-[clamp(4rem,5.3vw,5.8rem)] leading-[0.9] tracking-[-0.078em] [text-shadow:0_22px_50px_rgba(7,46,36,0.18)]">
                      Cuidado continuo. No seu ritmo.
                    </h1>
                  </div>
                </div>
              </div>

              {/* ── Card ── */}
              <div className="login-card">

                {/* Topbar (desktop, absolutely positioned via global.css) */}
                <div className="login-card__topbar">
                  <Link to="/" className={backLinkCls}>
                    <ArrowLeft size={18} aria-hidden="true" />
                    <span>Voltar para a home</span>
                  </Link>
                </div>

                {/* Header */}
                <div className="mb-[14px] max-md:mb-4">
                  <h2
                    id="login-title"
                    className="mb-2 text-[clamp(2.18rem,2.8vw,3.1rem)] leading-[0.93] tracking-[-0.065em] max-md:text-[clamp(1.48rem,6vw,1.92rem)] max-md:leading-[1.02]"
                  >
                    <span className="hidden md:inline">Acesse o Care Plus</span>
                    <span className="md:hidden">Entre no Care Plus</span>
                  </h2>
                  <p className="text-[rgba(73,103,95,0.96)] text-[0.94rem] leading-[1.44] max-md:text-[0.9rem] max-md:leading-[1.48]">
                    <span className="hidden md:inline">Continue com clareza e privacidade.</span>
                    <span className="md:hidden">Entre com sua conta para revisar missões, sequência de cuidado e preferências de privacidade.</span>
                  </p>
                </div>

                {/* Social */}
                <div className="grid gap-[10px]">
                  <button
                    type="button"
                    className={socialBtnCls}
                    onClick={() => showTemporaryMessage("A autenticação com Google será conectada na próxima etapa. Por agora, siga com seu e-mail.")}
                  >
                    <FcGoogle size={20} aria-hidden="true" />
                    <span>Continuar com Google</span>
                  </button>
                  <button
                    type="button"
                    className={socialBtnCls}
                    onClick={() => showTemporaryMessage("A autenticação com Apple também entra na próxima etapa. Neste protótipo, use seu e-mail.")}
                  >
                    <FaApple size={18} aria-hidden="true" />
                    <span>Continuar com Apple</span>
                  </button>
                </div>

                {/* Helper message */}
                {helperMessage ? (
                  <div
                    className={`grid grid-cols-[auto_1fr] gap-[10px] items-start mt-[10px] max-md:mt-3 p-[11px_13px] rounded-[16px] border leading-[1.56] ${
                      helperMessage.type === "error"
                        ? "bg-[rgba(194,66,46,0.08)] border-[rgba(194,66,46,0.14)] text-[#8f3f30]"
                        : "bg-[rgba(28,151,112,0.08)] border-[rgba(28,151,112,0.12)] text-[rgba(33,74,62,0.98)]"
                    }`}
                    aria-live="polite"
                  >
                    <span
                      className={`inline-flex items-center justify-center w-[34px] h-[34px] rounded-[12px] ${
                        helperMessage.type === "error"
                          ? "bg-[rgba(194,66,46,0.12)] text-[#b34a34]"
                          : "bg-[rgba(28,151,112,0.12)] text-[#0d5f47]"
                      }`}
                      aria-hidden="true"
                    >
                      <Info size={18} />
                    </span>
                    <div>
                      <p className="text-[0.92rem]">{helperMessage.text}</p>
                    </div>
                  </div>
                ) : null}

                {/* Divider */}
                <div className="flex items-center gap-3 my-[14px] max-md:my-4 text-[rgba(77,108,100,0.96)] text-[0.8rem] font-bold before:flex-1 before:h-px before:bg-[rgba(207,224,217,0.96)] after:flex-1 after:h-px after:bg-[rgba(207,224,217,0.96)]">
                  <span>ou entre com seu e-mail</span>
                </div>

                {/* Form */}
                <form className="grid gap-3" noValidate onSubmit={handleSubmit}>

                  {/* E-mail */}
                  <div>
                    <label htmlFor="email" className="block mb-[6px] text-[0.92rem] font-bold text-[rgba(18,48,39,0.98)]">
                      E-mail
                    </label>
                    <div className={inputWrapCls(emailErr)}>
                      <Mail size={18} className="flex-shrink-0 text-[rgba(24,78,63,0.92)]" aria-hidden="true" />
                      <input
                        id="email" name="email" type="email"
                        placeholder="voce@exemplo.com" autoComplete="email"
                        value={values.email} onBlur={handleBlur} onChange={handleChange}
                        aria-invalid={emailErr ? "true" : "false"}
                        aria-describedby={emailErr ? "email-error" : undefined}
                        className="flex-1 border-none outline-none bg-transparent text-[#14362c] text-base leading-[1.4] placeholder:text-[rgba(96,119,112,0.94)]"
                      />
                    </div>
                    {emailErr ? (
                      <p className="mt-[6px] text-[#b34a34] text-[0.88rem] font-medium leading-[1.48]" id="email-error" role="alert">
                        {errors.email}
                      </p>
                    ) : null}
                  </div>

                  {/* Senha */}
                  <div>
                    <label htmlFor="password" className="block mb-[6px] text-[0.92rem] font-bold text-[rgba(18,48,39,0.98)]">
                      Senha
                    </label>
                    <div className={inputWrapCls(passErr)}>
                      <Lock size={18} className="flex-shrink-0 text-[rgba(24,78,63,0.92)]" aria-hidden="true" />
                      <input
                        id="password" name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Mínimo de 8 caracteres" autoComplete="current-password"
                        value={values.password} onBlur={handleBlur} onChange={handleChange}
                        aria-invalid={passErr ? "true" : "false"}
                        aria-describedby={passErr ? "password-error" : undefined}
                        className="flex-1 border-none outline-none bg-transparent text-[#14362c] text-base leading-[1.4] placeholder:text-[rgba(96,119,112,0.94)]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                        className="inline-flex items-center justify-center w-[34px] h-[34px] border-none rounded-[12px] bg-transparent text-[rgba(88,114,106,0.96)] transition-all duration-[220ms] hover:bg-[rgba(20,54,44,0.06)] hover:text-[rgba(20,54,44,0.98)]"
                      >
                        {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                      </button>
                    </div>
                    {passErr ? (
                      <p className="mt-[6px] text-[#b34a34] text-[0.88rem] font-medium leading-[1.48]" id="password-error" role="alert">
                        {errors.password}
                      </p>
                    ) : null}
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-3 min-h-[52px] max-md:min-h-[56px] mt-[2px] max-md:mt-0 px-[22px] border-none rounded-[17px] bg-[linear-gradient(135deg,#93CB52,#1c9770)] text-white font-extrabold tracking-[0.01em] shadow-[0_18px_34px_rgba(28,151,112,0.2),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-[220ms] hover:-translate-y-px hover:shadow-[0_22px_38px_rgba(28,151,112,0.24),inset_0_1px_0_rgba(255,255,255,0.2)] hover:[filter:saturate(1.03)] disabled:cursor-wait disabled:opacity-[0.82] disabled:translate-y-0 disabled:[filter:none]"
                  >
                    {isSubmitting ? "Entrando..." : "Entrar no Care Plus"}
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </form>

                {/* Secondary actions */}
                <div className="flex justify-between items-center gap-[14px] my-3">
                  <button
                    type="button"
                    className={textBtnCls}
                    onClick={() => showTemporaryMessage("A recuperação de senha entra na próxima etapa. Neste protótipo, use qualquer senha válida para seguir.")}
                  >
                    Esqueci minha senha
                  </button>
                  <Link
                    to="/cadastro"
                    className={`${textBtnCls} justify-end text-right no-underline`}
                  >
                    Criar conta
                  </Link>
                </div>

                {/* Trust block */}
                <div className="grid grid-cols-[18px_1fr] items-start gap-[10px] mt-[2px] pt-3 border-t border-[rgba(20,54,44,0.1)]">
                  <div className="inline-flex items-center justify-center w-[18px] h-[18px] mt-[2px] rounded-full bg-[rgba(28,151,112,0.2)] text-[#0d5f47]">
                    <ShieldCheck size={16} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <strong className="hidden md:block mb-[2px] text-[rgba(18,48,39,0.96)] text-[0.84rem] font-semibold leading-[1.34]">
                      Você revisa permissões antes de conectar.
                    </strong>
                    <p className="hidden md:block text-[rgba(84,112,104,0.96)] text-[0.82rem] leading-[1.42]">
                      Dados de saúde seguem opcionais e configuráveis.
                    </p>
                    <strong className="md:hidden block mb-[2px] text-[rgba(18,48,39,0.96)] text-[0.84rem] font-semibold leading-[1.34]">
                      Você revisa permissões antes de conectar.
                    </strong>
                    <p className="md:hidden text-[rgba(84,112,104,0.96)] text-[0.82rem] leading-[1.42]">
                      Dados de saúde seguem opcionais e configuráveis.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default LoginPage;
