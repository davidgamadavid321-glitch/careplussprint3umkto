import { Crown, Heart, Star } from "lucide-react";

export const comparisonRows = [
  "Frequência de acompanhamento",
  "Lembretes inteligentes",
  "Conteúdos para sua rotina",
  "Suporte ampliado",
  "Relatórios de progresso",
  "Benefícios exclusivos",
];

export const plans = [
  {
    key: "essencial",
    title: "Essencial",
    description: "Para organizar a rotina de cuidado com lembretes e acompanhamento mensal.",
    price: "R$29",
    cycle: "/mes",
    icon: Heart,
    values: ["Mensal", true, false, false, "Visão básica", false],
  },
  {
    key: "equilibrio",
    title: "Equilíbrio",
    description: "Para evoluir com metas personalizadas, suporte semanal e conteúdos de bem-estar.",
    price: "R$59",
    cycle: "/mes",
    icon: Star,
    values: ["Semanal", true, true, true, "Detalhados", false],
    recommended: true,
  },
  {
    key: "integral",
    title: "Integral",
    description: "Para quem quer acompanhamento completo, relatórios avançados e benefícios extras.",
    price: "R$89",
    cycle: "/mes",
    icon: Crown,
    values: ["Ilimitada", true, true, true, "Avançados", true],
  },
];

export function getRecommendedPlan() {
  return plans.find((plan) => plan.recommended) ?? plans[0];
}

export function getPlanByKey(planKey) {
  return plans.find((plan) => plan.key === planKey) ?? null;
}
