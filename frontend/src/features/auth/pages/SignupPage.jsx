import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
  User,
} from "lucide-react";
import CarePlus from "../../../assets/branding/CarePlus.svg";
import { registerUser } from "../../../lib/api";
import { saveAuthenticatedUser } from "../authStorage";
import { writeOnboardingFlowContext } from "../../onboarding/flowStorage";

const NEXT_STEP_ROUTE = "/onboarding";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const backLinkCls =
  "inline-flex items-center gap-[10px] relative z-[2] min-h-[40px] px-4 rounded-full border border-[rgba(20,54,44,0.1)] bg-[rgba(255,255,255,0.68)] text-[rgba(20,54,44,0.92)] no-underline font-bold shadow-[0_12px_24px_rgba(20,54,44,0.04)] transition-all duration-[220ms] hover:border-[rgba(20,54,44,0.16)] hover:bg-[rgba(255,255,255,0.84)] hover:shadow-[0_16px_28px_rgba(20,54,44,0.06)] hover:-translate-y-px md:min-h-[34px] md:p-0 md:border-transparent md:bg-transparent md:shadow-none md:text-[0.92rem] md:hover:bg-transparent md:hover:shadow-none md:hover:translate-y-0";

const formFeedbackCls =
  "p-[12px_14px] rounded-[16px] border border-[rgba(194,66,46,0.2)] bg-[linear-gradient(180deg,rgba(255,250,249,0.96),rgba(255,245,243,0.92))] text-[#9f3f2d] text-[0.88rem] leading-[1.42]";

const fieldLabelCls =
  "flex flex-wrap items-center justify-between gap-y-2 gap-x-3 mb-[6px] text-[rgba(18,48,39,0.98)] text-[0.92rem] md:text-[0.88rem] font-bold";

const statusCls =
  "inline-flex items-center gap-[5px] text-[rgba(12,110,80,0.98)] text-[0.74rem] md:text-[0.68rem] font-extrabold tracking-[0.02em] [&_svg]:shrink-0";

const errorTextCls =
  "mt-[6px] md:mt-1 text-[#b34a34] text-[0.86rem] md:text-[0.76rem] font-medium leading-[1.46] md:leading-[1.28]";

const toggleBtnCls =
  "inline-flex shrink-0 items-center justify-center w-[34px] h-[34px] md:w-[30px] md:h-[30px] p-0 border-none rounded-[12px] bg-transparent text-[rgba(88,114,106,0.96)] transition-all duration-[220ms] hover:bg-[rgba(20,54,44,0.06)] hover:text-[rgba(20,54,44,0.98)] focus-visible:bg-[rgba(28,151,112,0.1)] focus-visible:text-[#0d5f47] focus-visible:scale-[1.02]";

const fieldFullCls = "col-span-full";

function inputWrapCls(state) {
  return [
    "relative flex items-center gap-3 min-h-[50px] md:min-h-[46px] max-md:min-h-[54px] px-4 md:px-[14px] rounded-[16px] md:rounded-[15px] border",
    "transition-all duration-[250ms] hover:border-[rgba(20,54,44,0.2)]",
    "focus-within:border-[rgba(28,151,112,0.44)] focus-within:shadow-[0_0_0_4px_rgba(28,151,112,0.08),0_12px_22px_rgba(20,54,44,0.06)] focus-within:-translate-y-px",
    state === "is-error"
      ? "border-[rgba(194,66,46,0.42)] bg-[linear-gradient(180deg,#ffffff,rgba(255,249,248,0.98))] shadow-[0_0_0_4px_rgba(194,66,46,0.08),0_10px_20px_rgba(194,66,46,0.05)]"
      : state === "is-valid"
        ? "border-[rgba(28,151,112,0.34)] bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(240,250,245,0.98))] shadow-[0_0_0_4px_rgba(28,151,112,0.06),0_10px_18px_rgba(28,151,112,0.04)]"
        : "border-[rgba(205,224,217,0.92)] md:border-[rgba(194,218,209,0.76)] bg-[rgba(255,255,255,0.84)] md:bg-[rgba(255,255,255,0.28)] max-md:bg-[rgba(255,255,255,0.88)] shadow-[inset_0_1px_0_rgba(255,255,255,0.84)] md:shadow-none",
  ].join(" ");
}

function iconCls(state) {
  return `shrink-0 ${state === "is-valid" ? "text-[#0d5f47]" : "text-[rgba(24,78,63,0.92)]"}`;
}

const inputCls =
  "flex-1 min-w-0 border-none outline-none bg-transparent text-[#14362c] text-base md:text-[0.96rem] leading-[1.4] placeholder:text-[rgba(96,119,112,0.94)]";

const initialValues = {
  fullName: "",
  email: "",
  phone: "",
  cpf: "",
  birthDate: "",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
  acceptPrivacy: false,
};

function getDigits(value) {
  return value.replace(/\D/g, "");
}

function formatPhone(value) {
  const digits = getDigits(value).slice(0, 11);

  if (!digits) {
    return "";
  }

  if (digits.length <= 2) {
    return `(${digits}`;
  }

  if (digits.length <= 7) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }

  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }

  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function formatCpf(value) {
  const digits = getDigits(value).slice(0, 11);

  if (digits.length <= 3) {
    return digits;
  }

  if (digits.length <= 6) {
    return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  }

  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }

  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

function formatBirthDate(value) {
  const digits = getDigits(value).slice(0, 8);

  if (digits.length <= 2) {
    return digits;
  }

  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function validateCpf(value) {
  const digits = getDigits(value);

  if (digits.length !== 11 || /^(\d)\1+$/.test(digits)) {
    return false;
  }

  let sum = 0;

  for (let index = 0; index < 9; index += 1) {
    sum += Number(digits[index]) * (10 - index);
  }

  let remainder = (sum * 10) % 11;

  if (remainder === 10) {
    remainder = 0;
  }

  if (remainder !== Number(digits[9])) {
    return false;
  }

  sum = 0;

  for (let index = 0; index < 10; index += 1) {
    sum += Number(digits[index]) * (11 - index);
  }

  remainder = (sum * 10) % 11;

  if (remainder === 10) {
    remainder = 0;
  }

  return remainder === Number(digits[10]);
}

function parseBirthDate(value) {
  const [day, month, year] = value.split("/");

  if (!day || !month || !year || year.length !== 4) {
    return null;
  }

  const parsedDate = new Date(Number(year), Number(month) - 1, Number(day));

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.getDate() !== Number(day) ||
    parsedDate.getMonth() !== Number(month) - 1 ||
    parsedDate.getFullYear() !== Number(year)
  ) {
    return null;
  }

  return parsedDate;
}

function normalizeValue(name, value) {
  if (name === "phone") {
    return formatPhone(value);
  }

  if (name === "cpf") {
    return formatCpf(value);
  }

  if (name === "birthDate") {
    return formatBirthDate(value);
  }

  return value;
}

function hasFieldValue(name, values) {
  const value = values[name];

  if (name === "phone" || name === "cpf" || name === "birthDate") {
    return getDigits(value).length > 0;
  }

  if (name === "acceptTerms" || name === "acceptPrivacy") {
    return value;
  }

  return value.trim().length > 0;
}

function validateField(name, values) {
  const value = values[name];

  if (name === "fullName") {
    const words = value
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    if (!value.trim()) {
      return "Informe seu nome completo.";
    }

    if (words.length < 2) {
      return "Digite nome e sobrenome.";
    }
  }

  if (name === "email") {
    if (!value.trim()) {
      return "Informe seu e-mail.";
    }

    if (!emailPattern.test(value)) {
      return "Digite um e-mail válido.";
    }
  }

  if (name === "phone") {
    if (!getDigits(value)) {
      return "Informe seu celular.";
    }

    if (getDigits(value).length !== 11) {
      return "Use um celular com DDD.";
    }
  }

  if (name === "cpf") {
    if (!getDigits(value)) {
      return "Informe seu CPF.";
    }

    if (!validateCpf(value)) {
      return "Digite um CPF valido.";
    }
  }

  if (name === "birthDate") {
    if (!value.trim()) {
      return "Informe sua data de nascimento.";
    }

    if (getDigits(value).length !== 8) {
      return "Use o formato DD/MM/AAAA.";
    }

    const parsedDate = parseBirthDate(value);

    if (!parsedDate) {
      return "Digite uma data valida.";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (parsedDate > today) {
      return "A data não pode estar no futuro.";
    }
  }

  if (name === "password") {
    if (!value.trim()) {
      return "Crie uma senha para a conta.";
    }

    if (value.trim().length < 8) {
      return "Use pelo menos 8 caracteres.";
    }
  }

  if (name === "confirmPassword") {
    if (!value.trim()) {
      return "Confirme sua senha.";
    }

    if (value !== values.password) {
      return "As senhas precisam ser iguais.";
    }
  }

  if (name === "acceptTerms" && !value) {
    return "Aceite os Termos de Uso para continuar.";
  }

  if (name === "acceptPrivacy" && !value) {
    return "Aceite a Política de Privacidade para continuar.";
  }

  return "";
}

function validateForm(values) {
  const nextErrors = {};

  Object.keys(values).forEach((fieldName) => {
    const error = validateField(fieldName, values);

    if (error) {
      nextErrors[fieldName] = error;
    }
  });

  return nextErrors;
}

function SignupPage() {
  const navigate = useNavigate();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = "Care Plus | Cadastro";
  }, []);

  function hasFieldError(name) {
    return Boolean(errors[name] && touched[name]);
  }

  function isFieldValid(name) {
    return Boolean(touched[name] && !errors[name] && hasFieldValue(name, values));
  }

  function getFieldStateClass(name) {
    if (hasFieldError(name)) {
      return "is-error";
    }

    if (isFieldValid(name)) {
      return "is-valid";
    }

    return "";
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    const nextValue = type === "checkbox" ? checked : normalizeValue(name, value);
    const nextValues = {
      ...values,
      [name]: nextValue,
    };

    setValues(nextValues);
    setSubmitError("");

    if (touched[name]) {
      const nextError = hasSubmitted || hasFieldValue(name, nextValues) ? validateField(name, nextValues) : "";

      setErrors((currentErrors) => ({
        ...currentErrors,
        [name]: nextError,
      }));
    }

    if (name === "password" && touched.confirmPassword) {
      const confirmPasswordError =
        hasSubmitted || hasFieldValue("confirmPassword", nextValues) ? validateField("confirmPassword", nextValues) : "";

      setErrors((currentErrors) => ({
        ...currentErrors,
        confirmPassword: confirmPasswordError,
      }));
    }
  }

  function handleBlur(event) {
    const { name } = event.target;

    setTouched((currentTouched) => ({
      ...currentTouched,
      [name]: true,
    }));

    const nextError = hasSubmitted || hasFieldValue(name, values) ? validateField(name, values) : "";

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: nextError,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validateForm(values);

    setHasSubmitted(true);
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      cpf: true,
      birthDate: true,
      password: true,
      confirmPassword: true,
      acceptTerms: true,
      acceptPrivacy: true,
    });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setSubmitError("");
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");

      const response = await registerUser({
        full_name: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone,
        cpf: values.cpf,
        birth_date: values.birthDate,
        password: values.password,
      });

      const flowContext = {
        origin: "signup",
        account: {
          fullName: response?.user?.full_name ?? values.fullName.trim(),
          email: response?.user?.email ?? values.email.trim(),
          phone: response?.user?.phone ?? values.phone,
          cpf: response?.user?.cpf ?? values.cpf,
          birthDate: response?.user?.birth_date ?? values.birthDate,
        },
        user: response?.user ?? null,
      };

      saveAuthenticatedUser(response?.user ?? null);
      writeOnboardingFlowContext(flowContext);

      navigate(NEXT_STEP_ROUTE, {
        state: flowContext,
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Não foi possível criar sua conta agora.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function renderFieldStatus(name, label) {
    return (
      <label htmlFor={name} className={fieldLabelCls}>
        <span>{label}</span>
        {isFieldValid(name) ? (
          <span className={statusCls} aria-hidden="true">
            <CheckCircle2 size={14} />
            <span>Conferido</span>
          </span>
        ) : null}
      </label>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Pular para o conteúdo
      </a>

      <main id="main-content" className="min-h-screen [min-height:100dvh]">
        <section className="signup-page" aria-labelledby="signup-title">
          <div className="relative z-[1] w-full px-[clamp(18px,5vw,26px)] sm:px-4 md:px-0 max-w-[430px] mx-auto md:max-w-none">
            <div className="flex md:hidden mb-[10px] sm:mb-2">
              <Link
                to="/login"
                className="inline-flex items-center justify-center w-[52px] h-[52px] sm:w-[48px] sm:h-[48px] p-0 rounded-[22px] sm:rounded-[20px] border border-[rgba(20,54,44,0.1)] bg-[rgba(255,255,255,0.72)] text-[rgba(20,54,44,0.92)] shadow-[0_10px_24px_rgba(20,54,44,0.05)] transition-all duration-[220ms]"
                aria-label="Voltar para o login do Care Plus"
              >
                <ArrowLeft size={20} aria-hidden="true" />
              </Link>
            </div>

            <div className="signup-grid">
              <div className="signup-hero">
                <div className="relative z-[1] flex min-h-full flex-col justify-between">
                  <div className="w-fit">
                    <img
                      src={CarePlus}
                      alt="Care Plus"
                      className="w-[clamp(190px,16vw,242px)] md:w-[clamp(178px,13.6vw,216px)] max-w-full h-auto [filter:brightness(0)_invert(1)_drop-shadow(0_18px_28px_rgba(7,46,36,0.14))]"
                    />
                  </div>

                  <div className="max-w-[460px] md:max-w-[470px] mt-auto pt-[clamp(48px,7vw,84px)] md:pt-[42px]">
                    <span className="inline-flex items-center mb-[18px] px-4 py-[10px] rounded-full bg-[rgba(255,255,255,0.14)] text-[rgba(248,252,250,0.96)] text-[0.8rem] font-extrabold tracking-[0.08em] uppercase">
                      Abertura de conta
                    </span>
                    <h1 className="max-w-[9ch] text-[#f8fcfa] text-[clamp(3.5rem,4.8vw,5.1rem)] md:text-[clamp(3rem,4.2vw,4.6rem)] leading-[0.92] tracking-[-0.07em] [text-shadow:0_22px_50px_rgba(7,46,36,0.18)]">
                      Sua conta nasce leve. O cuidado evolui na próxima etapa.
                    </h1>
                    <p className="max-w-[24ch] md:max-w-[22ch] mt-[18px] md:mt-4 text-[rgba(241,249,245,0.9)] text-[0.86rem] md:text-[0.8rem] leading-[1.4] md:leading-[1.32]">
                      Conta segura agora. Saúde, permissões e consentimentos ficam para depois.
                    </p>
                  </div>
                </div>
              </div>

              <div className="signup-panel">
                <div className="signup-panel__topbar">
                  <Link to="/login" className={backLinkCls}>
                    <ArrowLeft size={18} aria-hidden="true" />
                    <span>Ja tenho conta</span>
                  </Link>
                </div>

                <div className="mb-[14px] md:mb-[14px]">
                  <h2
                    id="signup-title"
                    className="max-w-none md:max-w-[9.5ch] mb-[6px] md:mb-2 text-[clamp(1.48rem,6vw,1.92rem)] sm:text-[clamp(1.4rem,7vw,1.8rem)] md:text-[clamp(1.92rem,2.26vw,2.56rem)] lg:text-[clamp(2.12rem,2.8vw,3rem)] leading-[1.02] md:leading-[0.95] tracking-[-0.065em]"
                  >
                    Crie sua conta no Care Plus
                  </h2>
                </div>

                <form className="grid gap-3 md:gap-0" noValidate onSubmit={handleSubmit}>
                  {submitError ? (
                    <div className={formFeedbackCls} role="alert">
                      {submitError}
                    </div>
                  ) : null}

                  <section
                    className="p-4 sm:p-[15px] md:p-0 rounded-[22px] md:rounded-none border md:border-0 border-[rgba(205,224,217,0.82)] bg-[rgba(255,255,255,0.72)] md:bg-transparent shadow-[0_20px_40px_rgba(9,48,36,0.05),inset_0_1px_0_rgba(255,255,255,0.84)] md:shadow-none"
                    aria-labelledby="signup-section-dados"
                  >
                    <div className="mb-3 md:hidden">
                      <h3 id="signup-section-dados" className="mb-1 text-base leading-[1.2]">
                        Seus dados
                      </h3>
                      <p className="text-[rgba(80,107,99,0.96)] text-[0.86rem] leading-[1.46]">
                        Somente o necessário para abrir sua conta com segurança.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-y-3 md:gap-x-[10px]">
                      <div className={fieldFullCls}>
                        {renderFieldStatus("fullName", "Nome completo")}
                        <div className={inputWrapCls(getFieldStateClass("fullName"))}>
                          <User size={18} className={iconCls(getFieldStateClass("fullName"))} aria-hidden="true" />
                          <input
                            id="fullName"
                            name="fullName"
                            type="text"
                            placeholder="Como você gostaria de ser identificado"
                            autoComplete="name"
                            value={values.fullName}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={hasFieldError("fullName") ? "true" : "false"}
                            aria-describedby={hasFieldError("fullName") ? "fullName-error" : undefined}
                            className={inputCls}
                          />
                        </div>
                        {hasFieldError("fullName") ? (
                          <p className={errorTextCls} id="fullName-error" role="alert">
                            {errors.fullName}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        {renderFieldStatus("email", "E-mail")}
                        <div className={inputWrapCls(getFieldStateClass("email"))}>
                          <Mail size={18} className={iconCls(getFieldStateClass("email"))} aria-hidden="true" />
                          <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="voce@exemplo.com"
                            autoComplete="email"
                            value={values.email}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={hasFieldError("email") ? "true" : "false"}
                            aria-describedby={hasFieldError("email") ? "email-error" : undefined}
                            className={inputCls}
                          />
                        </div>
                        {hasFieldError("email") ? (
                          <p className={errorTextCls} id="email-error" role="alert">
                            {errors.email}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        {renderFieldStatus("phone", "Celular")}
                        <div className={inputWrapCls(getFieldStateClass("phone"))}>
                          <Smartphone size={18} className={iconCls(getFieldStateClass("phone"))} aria-hidden="true" />
                          <input
                            id="phone"
                            name="phone"
                            type="text"
                            placeholder="(11) 91234-5678"
                            autoComplete="tel"
                            inputMode="numeric"
                            maxLength={15}
                            value={values.phone}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={hasFieldError("phone") ? "true" : "false"}
                            aria-describedby={hasFieldError("phone") ? "phone-error" : undefined}
                            className={inputCls}
                          />
                        </div>
                        {hasFieldError("phone") ? (
                          <p className={errorTextCls} id="phone-error" role="alert">
                            {errors.phone}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        {renderFieldStatus("cpf", "CPF")}
                        <div className={inputWrapCls(getFieldStateClass("cpf"))}>
                          <CreditCard size={18} className={iconCls(getFieldStateClass("cpf"))} aria-hidden="true" />
                          <input
                            id="cpf"
                            name="cpf"
                            type="text"
                            placeholder="000.000.000-00"
                            autoComplete="off"
                            inputMode="numeric"
                            maxLength={14}
                            value={values.cpf}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={hasFieldError("cpf") ? "true" : "false"}
                            aria-describedby={hasFieldError("cpf") ? "cpf-error" : undefined}
                            className={inputCls}
                          />
                        </div>
                        {hasFieldError("cpf") ? (
                          <p className={errorTextCls} id="cpf-error" role="alert">
                            {errors.cpf}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        {renderFieldStatus("birthDate", "Data de nascimento")}
                        <div className={inputWrapCls(getFieldStateClass("birthDate"))}>
                          <CalendarDays size={18} className={iconCls(getFieldStateClass("birthDate"))} aria-hidden="true" />
                          <input
                            id="birthDate"
                            name="birthDate"
                            type="text"
                            placeholder="DD/MM/AAAA"
                            autoComplete="bday"
                            inputMode="numeric"
                            maxLength={10}
                            value={values.birthDate}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={hasFieldError("birthDate") ? "true" : "false"}
                            aria-describedby={hasFieldError("birthDate") ? "birthDate-error" : undefined}
                            className={inputCls}
                          />
                        </div>
                        {hasFieldError("birthDate") ? (
                          <p className={errorTextCls} id="birthDate-error" role="alert">
                            {errors.birthDate}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </section>

                  <section
                    className="p-4 sm:p-[15px] md:p-0 rounded-[22px] md:rounded-none border md:border-0 border-[rgba(205,224,217,0.82)] bg-[rgba(255,255,255,0.72)] md:bg-transparent shadow-[0_20px_40px_rgba(9,48,36,0.05),inset_0_1px_0_rgba(255,255,255,0.84)] md:shadow-none md:mt-3 md:pt-3 md:border-t md:border-t-[rgba(20,54,44,0.06)]"
                    aria-labelledby="signup-section-seguranca"
                  >
                    <div className="mb-3 md:hidden">
                      <h3 id="signup-section-seguranca" className="mb-1 text-base leading-[1.2]">
                        Segurança de acesso
                      </h3>
                      <p className="text-[rgba(80,107,99,0.96)] text-[0.86rem] leading-[1.46]">
                        Crie uma senha forte para acessar sua conta com privacidade.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-y-3 md:gap-x-[10px]">
                      <div className={fieldFullCls}>
                        {renderFieldStatus("password", "Senha")}
                        <div className={inputWrapCls(getFieldStateClass("password"))}>
                          <Lock size={18} className={iconCls(getFieldStateClass("password"))} aria-hidden="true" />
                          <input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Mínimo de 8 caracteres"
                            autoComplete="new-password"
                            value={values.password}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={hasFieldError("password") ? "true" : "false"}
                            aria-describedby={hasFieldError("password") ? "password-error" : undefined}
                            className={inputCls}
                          />
                          <button
                            type="button"
                            className={toggleBtnCls}
                            onClick={() => setShowPassword((currentValue) => !currentValue)}
                            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                          >
                            {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                          </button>
                        </div>
                        {hasFieldError("password") ? (
                          <p className={errorTextCls} id="password-error" role="alert">
                            {errors.password}
                          </p>
                        ) : null}
                      </div>

                      <div className={fieldFullCls}>
                        {renderFieldStatus("confirmPassword", "Confirmar senha")}
                        <div className={inputWrapCls(getFieldStateClass("confirmPassword"))}>
                          <Lock size={18} className={iconCls(getFieldStateClass("confirmPassword"))} aria-hidden="true" />
                          <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Repita a senha"
                            autoComplete="new-password"
                            value={values.confirmPassword}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={hasFieldError("confirmPassword") ? "true" : "false"}
                            aria-describedby={hasFieldError("confirmPassword") ? "confirmPassword-error" : undefined}
                            className={inputCls}
                          />
                          <button
                            type="button"
                            className={toggleBtnCls}
                            onClick={() => setShowConfirmPassword((currentValue) => !currentValue)}
                            aria-label={showConfirmPassword ? "Ocultar confirmação de senha" : "Mostrar confirmação de senha"}
                          >
                            {showConfirmPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                          </button>
                        </div>
                        {hasFieldError("confirmPassword") ? (
                          <p className={errorTextCls} id="confirmPassword-error" role="alert">
                            {errors.confirmPassword}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </section>

                  <section
                    className="p-4 sm:p-[15px] md:p-0 rounded-[22px] md:rounded-none border md:border-0 border-[rgba(205,224,217,0.82)] bg-[linear-gradient(180deg,rgba(28,151,112,0.08),rgba(255,255,255,0.7)),rgba(255,255,255,0.6)] md:bg-transparent shadow-[0_20px_40px_rgba(9,48,36,0.05),inset_0_1px_0_rgba(255,255,255,0.84)] md:shadow-none md:mt-[14px] md:pt-[14px] md:border-t md:border-t-[rgba(20,54,44,0.08)]"
                    aria-labelledby="signup-section-aceites"
                  >
                    <div className="mb-3 md:mb-[10px]">
                      <h3 id="signup-section-aceites" className="mb-1 text-base md:text-[1rem] leading-[1.2]">
                        Aceites iniciais
                      </h3>
                      <p className="text-[rgba(80,107,99,0.96)] text-[0.86rem] md:text-[0.82rem] leading-[1.46] md:leading-[1.4]">
                        Consentimentos de saúde ficam para a próxima etapa.
                      </p>
                    </div>

                    <div className="grid gap-2">
                      <div
                        className={`py-[11px] md:py-[9px] first:pt-0 border-b border-[rgba(205,224,217,0.92)] bg-transparent transition-colors duration-[220ms] hover:border-[rgba(20,54,44,0.16)] focus-within:bg-[linear-gradient(90deg,rgba(28,151,112,0.08),rgba(255,255,255,0))] ${
                          getFieldStateClass("acceptTerms") === "is-error"
                            ? "border-[rgba(194,66,46,0.34)] text-[rgba(128,44,31,0.98)]"
                            : getFieldStateClass("acceptTerms") === "is-valid"
                              ? "border-[rgba(28,151,112,0.28)] text-[rgba(12,85,63,0.98)]"
                              : "text-[rgba(18,48,39,0.98)]"
                        }`}
                      >
                        <label htmlFor="acceptTerms" className="flex items-start justify-between gap-3 m-0 py-[3px] text-[0.88rem] md:text-[0.84rem] font-semibold leading-[1.44]">
                          <input
                            id="acceptTerms"
                            name="acceptTerms"
                            type="checkbox"
                            checked={values.acceptTerms}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={hasFieldError("acceptTerms") ? "true" : "false"}
                            aria-describedby={hasFieldError("acceptTerms") ? "acceptTerms-error" : undefined}
                            className="mt-0.5 h-[17px] w-[17px] accent-[#1c9770]"
                          />
                          <span className="min-w-0 flex-1">Aceito os Termos de Uso.</span>
                          {isFieldValid("acceptTerms") ? (
                            <span className="inline-flex shrink-0 items-center gap-1 pt-px text-[rgba(12,110,80,0.98)] text-[0.72rem] md:text-[0.68rem] font-extrabold tracking-[0.02em]" aria-hidden="true">
                              <CheckCircle2 size={14} />
                              <span>Ok</span>
                            </span>
                          ) : null}
                        </label>
                        {hasFieldError("acceptTerms") ? (
                          <p className={`${errorTextCls} ml-[29px] max-w-[36ch]`} id="acceptTerms-error" role="alert">
                            {errors.acceptTerms}
                          </p>
                        ) : null}
                      </div>

                      <div
                        className={`pt-[11px] md:pt-[9px] pb-0 border-b-0 bg-transparent transition-colors duration-[220ms] hover:border-[rgba(20,54,44,0.16)] focus-within:bg-[linear-gradient(90deg,rgba(28,151,112,0.08),rgba(255,255,255,0))] ${
                          getFieldStateClass("acceptPrivacy") === "is-error"
                            ? "border-[rgba(194,66,46,0.34)] text-[rgba(128,44,31,0.98)]"
                            : getFieldStateClass("acceptPrivacy") === "is-valid"
                              ? "border-[rgba(28,151,112,0.28)] text-[rgba(12,85,63,0.98)]"
                              : "text-[rgba(18,48,39,0.98)]"
                        }`}
                      >
                        <label htmlFor="acceptPrivacy" className="flex items-start justify-between gap-3 m-0 py-[3px] text-[0.88rem] md:text-[0.84rem] font-semibold leading-[1.44]">
                          <input
                            id="acceptPrivacy"
                            name="acceptPrivacy"
                            type="checkbox"
                            checked={values.acceptPrivacy}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            aria-invalid={hasFieldError("acceptPrivacy") ? "true" : "false"}
                            aria-describedby={hasFieldError("acceptPrivacy") ? "acceptPrivacy-error" : undefined}
                            className="mt-0.5 h-[17px] w-[17px] accent-[#1c9770]"
                          />
                          <span className="min-w-0 flex-1">Aceito a Política de Privacidade.</span>
                          {isFieldValid("acceptPrivacy") ? (
                            <span className="inline-flex shrink-0 items-center gap-1 pt-px text-[rgba(12,110,80,0.98)] text-[0.72rem] md:text-[0.68rem] font-extrabold tracking-[0.02em]" aria-hidden="true">
                              <CheckCircle2 size={14} />
                              <span>Ok</span>
                            </span>
                          ) : null}
                        </label>
                        {hasFieldError("acceptPrivacy") ? (
                          <p className={`${errorTextCls} ml-[29px] max-w-[36ch]`} id="acceptPrivacy-error" role="alert">
                            {errors.acceptPrivacy}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="grid grid-cols-[24px_1fr] md:grid-cols-[18px_1fr] gap-2 md:gap-[10px] items-start mt-[10px] md:mt-2 pt-3 border-t border-[rgba(20,54,44,0.1)]">
                      <div className="inline-flex items-center justify-center w-6 h-6 md:w-[18px] md:h-[18px] mt-px md:mt-0.5 rounded-[8px] md:rounded-full bg-[linear-gradient(180deg,rgba(28,151,112,0.2),rgba(28,151,112,0.08))] md:bg-[rgba(28,151,112,0.22)] text-[#0d5f47]">
                        <ShieldCheck size={16} aria-hidden="true" />
                      </div>
                      <p className="text-[rgba(84,112,104,0.98)] text-[0.8rem] md:text-[0.76rem] leading-[1.42] md:leading-[1.34]">
                        Seus consentimentos de saúde são configurados depois, com revisão clara de permissões.
                      </p>
                    </div>
                  </section>

                  <div className="grid gap-[10px] md:gap-3">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-3 min-h-[56px] sm:min-h-[52px] md:min-h-[50px] px-[22px] border-none rounded-[17px] md:rounded-[15px] bg-[linear-gradient(135deg,#93CB52,#1c9770)] text-white font-extrabold tracking-[0.01em] shadow-[0_18px_34px_rgba(28,151,112,0.2),inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-[220ms] hover:-translate-y-px hover:shadow-[0_22px_38px_rgba(28,151,112,0.24),inset_0_1px_0_rgba(255,255,255,0.2)] hover:[filter:saturate(1.03)] disabled:cursor-wait disabled:opacity-[0.78] disabled:translate-y-0 disabled:[filter:none]"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Criando conta..." : "Criar conta"}
                      <ArrowRight size={18} aria-hidden="true" />
                    </button>

                    <Link
                      to="/login"
                      className="justify-self-center inline-flex min-h-11 md:min-h-0 items-center text-[rgba(7,109,79,0.98)] font-bold no-underline hover:text-[rgba(5,87,63,1)] hover:underline hover:decoration-[rgba(28,151,112,0.3)]"
                    >
                      Ja tenho conta
                    </Link>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default SignupPage;
