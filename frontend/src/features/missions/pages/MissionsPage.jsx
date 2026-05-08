import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Apple,
  BarChart3,
  Bell,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Droplets,
  Flame,
  Footprints,
  Headphones,
  HeartPulse,
  Home,
  Info,
  Leaf,
  Lock,
  Menu,
  Medal,
  Moon,
  ShoppingBag,
  Target,
  Trophy,
  Map,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { GiChest } from "react-icons/gi";
import CarePlus from "../../../assets/branding/CarePlus.svg";
import missoes from "../../../assets/home/missoes.svg";
import { readAuthenticatedUser } from "../../auth/authStorage";
import {
  addNfcTagListener,
  addStepCounterListener,
  getStepCounterStatus,
  getStepMissionSnapshot,
  getStepSnapshot,
  isNativeAndroid,
  requestStepCounterPermission,
  startNativeNfcScan,
  startNativeStepCounter,
  startStepCounterMission,
  stopNativeNfcScan,
  stopNativeStepCounter,
  stopStepCounterMission,
} from "../../../lib/carePlusNative";
import {
  completeDailyMission,
  cancelWalkingMission,
  getTotems,
  getWalkingMission,
  getUserMission,
  getUserMundo,
  getUserPoints,
  startWalkingMission,
  startTokenCollection,
  syncMissionSteps,
  validateMissionNfc,
} from "../../../lib/api";
import "../styles/MissionsPage.css";

const TOKEN_DEVICE_ID = "careplus-token-001";
const CAREPLUS_NFC_EVENT = "careplus:nfc-tag";
const CAREPLUS_PENDING_NFC_TAG_KEY = "careplus:pendingNfcTag";

const dailyMissions = [
  {
    id: "steps_4000",
    title: "Caminhe 4 mil passos",
    description: "Movimente-se todos os dias",
    progress: "0/1",
    percent: 0,
    points: 10,
    healthBonus: 2,
    Icon: Footprints,
    complete: false,
  },
  {
    id: "water_25l",
    title: "Tomar 2,5 L de água",
    description: "Hidrate seu corpo e sua mente",
    progress: "0/1",
    percent: 0,
    points: 10,
    healthBonus: 2,
    Icon: Droplets,
    complete: false,
  },
  {
    id: "healthy_meal",
    title: "Alimentação equilibrada",
    description: "Faça 1 refeição saudável",
    progress: "0/1",
    percent: 0,
    points: 10,
    healthBonus: 2,
    Icon: Apple,
    complete: false,
  },
  {
    id: "sleep_7h",
    title: "Dormir 7 horas",
    description: "Uma boa noite de sono",
    progress: "0/1",
    percent: 0,
    points: 10,
    healthBonus: 2,
    Icon: Moon,
    complete: false,
  },
];

const monthlyMissions = [
  {
    title: "Agendar uma consulta",
    description: "Cuide da sua saúde",
    progress: "0/1",
    percent: 0,
    points: 25,
    Icon: CalendarCheck,
  },
  {
    title: "Resgatar exames",
    description: "Acompanhe seus resultados",
    progress: "0/1",
    percent: 0,
    points: 25,
    Icon: ClipboardCheck,
  },
  {
    title: "Praticar atividade física",
    description: "Exercite-se 10 vezes",
    progress: "0/10",
    percent: 0,
    points: 25,
    Icon: HeartPulse,
  },
];

const initialMissionStats = {
  points: 0,
  streakDays: 0,
  weeklyCompleted: 0,
  weeklyTotal: 7,
  weeklyPercent: 0,
  levelLabel: "Bronze I",
  userLevel: "Nível 1",
  rewards: [
    { label: "Baús", count: 0, Icon: GiChest },
    { label: "Troféus", count: 0, Icon: Trophy },
    { label: "Medalhas", count: 0, Icon: Medal },
  ],
};

const upcomingMissions = [
  { title: "Meditar 5 minutos", Icon: UserRound },
  { title: "Ler um artigo de saúde", Icon: ClipboardCheck },
  { title: "Convidar um amigo", Icon: UsersRound },
];

const sidebarItems = [
  { label: "Início", Icon: Home, to: "/" },
  { label: "Mundo", Icon: Leaf, to: "/mundo" },
  { label: "Missões", Icon: Target, to: "/missoes", active: true },
  { label: "Mapa", Icon: Map, to: "/mapa" },
  { label: "Loja", Icon: ShoppingBag, to: "#" },
  { label: "Comunidade", Icon: UsersRound, to: "#" },
  { label: "Relatórios", Icon: BarChart3, to: "#" },
  { label: "Benefícios", Icon: GiChest, to: "#" },
  { label: "Suporte", Icon: Headphones, to: "#" },
];

const MONTH_NAMES = [
  "janeiro","fevereiro","março","abril","maio","junho",
  "julho","agosto","setembro","outubro","novembro","dezembro",
];
const WEEK_HEADERS = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];

function resolveUserId(user) {
  return user?.id || user?.user_id || "";
}

function resolveFirstName(user, userId) {
  const fullName = user?.full_name?.trim();
  if (!fullName) return userId || user?.email?.split("@")[0] || "Usuário não identificado";
  return fullName.split(/\s+/)[0];
}

function resolveDisplayName(user, userId) {
  return user?.full_name?.trim() || userId || user?.email?.trim() || "Usuário não identificado";
}

function resolveUserInitial(displayName) {
  return displayName.trim().charAt(0).toUpperCase() || "C";
}

function normalizePoints(value) {
  const points = Number(value);
  if (!Number.isFinite(points) || points < 0) return 0;
  return Math.floor(points);
}

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/* ── Streak — banner acima das missões ── */
function StreakTopCard({ streakDays, weeklyCompleted }) {
  const today = new Date();
  const todayDow = today.getDay(); // 0 = Dom

  return (
    <section className="streak-top-card" aria-label="Sua sequência de missões">
      {/* Chama + contagem */}
      <div className="streak-top-card__left">
        <span className="streak-top-card__flame" aria-hidden="true">
          <Flame size={44} />
        </span>
        <div className="streak-top-card__count">
          <strong>{streakDays}</strong>
          <span>dias<br />consecutivos</span>
        </div>
      </div>

      {/* Semana */}
      <div className="streak-top-card__week" aria-label="Progresso semanal">
        {WEEK_HEADERS.map((day, i) => {
          const isToday = i === todayDow;
          const daysAgo = todayDow - i;
          const isActive = daysAgo > 0 && daysAgo <= streakDays;
          return (
            <div
              key={day}
              className={`streak-day ${isToday ? "is-today" : ""} ${isActive ? "is-active" : ""}`}
              aria-label={`${day}${isActive ? ", concluído" : isToday ? ", hoje" : ""}`}
            >
              <span className="streak-day__label">{day}</span>
              <span className="streak-day__marker" aria-hidden="true">
                {isActive ? (
                  <CheckCircle2 size={22} />
                ) : isToday ? (
                  <Flame size={22} />
                ) : (
                  <Circle size={22} />
                )}
              </span>
            </div>
          );
        })}
      </div>

      {/* Badge + missões hoje */}
      <div className="streak-top-card__right">
        <span className="streak-top-card__badge">
          <Flame size={13} aria-hidden="true" />
          SEQUÊNCIA ATIVA
        </span>
        <p>
          {weeklyCompleted > 0
            ? `${weeklyCompleted} missão${weeklyCompleted > 1 ? "ões" : ""} concluída${weeklyCompleted > 1 ? "s" : ""} hoje`
            : "Complete uma missão para manter sua sequência"}
        </p>
      </div>
    </section>
  );
}

/* ── Streak — painel de calendário no aside ── */
function StreakCalendarPanel({ streakDays, weeklyCompleted }) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const todayDate = today.getDate();
  const isCurrentMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth();

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();

  // Computa dias ativos com base no streak (somente no mês atual)
  const activeDays = new Set();
  if (isCurrentMonth && streakDays > 0) {
    for (let i = 0; i < streakDays; i++) {
      const d = new Date(today);
      d.setDate(todayDate - i);
      if (d.getMonth() === viewMonth && d.getFullYear() === viewYear) {
        activeDays.add(d.getDate());
      }
    }
  }

  // Células do calendário (com espaços iniciais)
  const cells = [...Array(firstDow).fill(null)];
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    const nowM = today.getMonth(), nowY = today.getFullYear();
    if (viewYear > nowY || (viewYear === nowY && viewMonth >= nowM)) return;
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  }

  const isNextDisabled =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth >= today.getMonth());

  return (
    <section className="streak-calendar-panel" aria-label="Calendário de sequência">
      {/* Título */}
      <div className="streak-calendar-panel__header">
        <span className="streak-calendar-panel__title">
          <Flame size={17} aria-hidden="true" />
          Streak
        </span>
        <Info size={17} aria-hidden="true" className="streak-calendar-panel__info" />
      </div>

      {/* Stats */}
      <div className="streak-calendar-panel__stats">
        <div className="streak-stat">
          <strong>{streakDays}</strong>
          <span>dias seguidos</span>
        </div>
        <div className="streak-stat">
          <strong>{weeklyCompleted}</strong>
          <span>missões hoje</span>
        </div>
      </div>

      {/* Navegação de mês */}
      <div className="streak-calendar-panel__month-nav">
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Mês anterior"
          className="streak-cal-nav-btn"
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <strong>{MONTH_NAMES[viewMonth]} de {viewYear}</strong>
        <button
          type="button"
          onClick={nextMonth}
          disabled={isNextDisabled}
          aria-label="Próximo mês"
          className="streak-cal-nav-btn"
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Calendário */}
      <div className="streak-cal" role="grid" aria-label="Calendário de atividade">
        {WEEK_HEADERS.map((h) => (
          <span key={h} className="streak-cal__head" role="columnheader">{h}</span>
        ))}
        {cells.map((day, i) => {
          if (!day) return <span key={`e-${i}`} className="streak-cal__empty" role="gridcell" />;
          const isToday = isCurrentMonth && day === todayDate;
          const isActive = activeDays.has(day);
          const isFuture = isCurrentMonth && day > todayDate;
          return (
            <span
              key={day}
              role="gridcell"
              className={[
                "streak-cal__day",
                isToday ? "is-today" : "",
                isActive ? "is-active" : "",
                isFuture ? "is-future" : "",
              ].filter(Boolean).join(" ")}
              aria-label={`${day}${isActive ? ", concluído" : isToday ? ", hoje" : ""}`}
            >
              {isActive ? <CheckCircle2 size={14} aria-hidden="true" /> : day}
            </span>
          );
        })}
      </div>

      {streakDays === 0 && (
        <p className="streak-calendar-panel__empty">
          Complete uma missão hoje para iniciar sua sequência!
        </p>
      )}
    </section>
  );
}

function MissionCard({ mission, onComplete }) {
  const Icon = mission.Icon;

  return (
    <article className="mission-card">
      <span className="mission-card__icon" aria-hidden="true">
        <Icon size={26} />
      </span>

      <div className="mission-card__content">
        <div className="mission-card__header">
          <h3>{mission.title}</h3>
          <span className="mission-card__points">+{mission.points}</span>
        </div>

        <p>{mission.description}</p>

        <div
          className={`mission-progress ${mission.complete ? "is-complete" : ""}`}
          aria-label={`Progresso ${mission.progress}`}
        >
          <span className="mission-progress__bar">
            <span style={{ width: `${mission.percent}%` }} />
          </span>
          <strong>{mission.progress}</strong>
        </div>
      </div>

      <span
        className={`mission-card__reward ${mission.complete ? "is-open" : ""}`}
        aria-hidden="true"
      >
        <GiChest size={24} />
      </span>

      {onComplete && (
        <button
          type="button"
          className="mission-card__button"
          onClick={() => onComplete(mission)}
          disabled={mission.complete}
        >
          {mission.complete ? "Concluída" : "Concluir"}
        </button>
      )}
    </article>
  );
}

const fallbackTotems = [
  {
    id: "totem001",
    name: "Totem Parque Central",
    location: "Parque Ibirapuera - entrada principal",
    status: "online",
    points: 100,
    stepGoal: 1000,
  },
  {
    id: "totem002",
    name: "Totem Paulista",
    location: "Avenida Paulista - MASP",
    status: "online",
    points: 80,
    stepGoal: 800,
  },
];

function getStatusLabel(status) {
  const labels = {
    online: "ativo",
    offline: "offline",
    maintenance: "manutencao",
  };

  return labels[status] || status || "indefinido";
}

function ActiveWalkingMissionPanel({ userId, onMissionCompleted }) {
  const [totems, setTotems] = useState(fallbackTotems);
  const [selectedTotemId, setSelectedTotemId] = useState(fallbackTotems[0].id);
  const [activeMission, setActiveMission] = useState(null);
  const [steps, setSteps] = useState(0);
  const [validations, setValidations] = useState([]);
  const [message, setMessage] = useState("");
  const [nativeStatus, setNativeStatus] = useState({
    isAndroid: isNativeAndroid(),
    stepCounterAvailable: false,
    permissionGranted: false,
    nfcActive: false,
    lastRawSteps: null,
    stepBaseline: null,
  });
  const [isBusy, setIsBusy] = useState(false);
  const validateNfcRef = useRef(null);
  const activeMissionRef = useRef(null);
  const pendingNfcTagRef = useRef(null);
  const lastProcessedNfcKeyRef = useRef("");

  const selectedTotem = totems.find((totem) => totem.id === selectedTotemId) || totems[0];
  const missionSteps = activeMission?.steps ?? steps;
  const stepGoal = activeMission?.stepGoal || selectedTotem?.stepGoal || 1000;
  const progressPercent = Math.min(Math.round((missionSteps / stepGoal) * 100), 100);
  const remainingSteps = Math.max(stepGoal - missionSteps, 0);
  activeMissionRef.current = activeMission;
  validateNfcRef.current = handleValidateNfc;

  const applyNativeStepSnapshot = useCallback((snapshot, mission) => {
    if (!snapshot || !mission || snapshot.missionId !== mission.id) {
      return null;
    }

    const snapshotSteps = Math.max(Number(snapshot.missionSteps ?? snapshot.steps) || 0, 0);
    setSteps(snapshotSteps);
    setActiveMission((currentMission) => (
      currentMission?.id === mission.id
        ? { ...currentMission, steps: Math.max(snapshotSteps, currentMission.steps || 0) }
        : currentMission
    ));
    setNativeStatus((currentStatus) => ({
      ...currentStatus,
      isAndroid: true,
      stepCounterAvailable: Boolean(snapshot.available ?? currentStatus.stepCounterAvailable),
      permissionGranted: Boolean(snapshot.permissionGranted ?? currentStatus.permissionGranted),
      lastRawSteps: snapshot.lastRawSteps ?? snapshot.rawSteps ?? currentStatus.lastRawSteps,
      stepBaseline: snapshot.initialSteps ?? currentStatus.stepBaseline,
    }));

    return snapshotSteps;
  }, []);

  const refreshNativeMissionSteps = useCallback(async (mission, shouldSync = false) => {
    if (!isNativeAndroid() || !mission || mission.status === "concluida") {
      return null;
    }

    const snapshot = await getStepMissionSnapshot();
    const snapshotSteps = applyNativeStepSnapshot(snapshot, mission);

    if (shouldSync && snapshotSteps !== null) {
      const response = await syncMissionSteps({
        user_id: userId,
        mission_id: mission.id,
        steps: snapshotSteps,
      });
      setActiveMission(response?.mission);
      setSteps(response?.mission?.steps ?? snapshotSteps);
    }

    return snapshotSteps;
  }, [applyNativeStepSnapshot, userId]);

  useEffect(() => {
    let shouldIgnoreResult = false;

    async function loadWalkingMissionData() {
      if (!userId) return;

      try {
        const [totemsResponse, missionResponse] = await Promise.all([
          getTotems(),
          getWalkingMission(userId),
        ]);

        if (shouldIgnoreResult) return;

        const apiTotems = totemsResponse?.totems?.length ? totemsResponse.totems : fallbackTotems;
        const currentMission = missionResponse?.mission;

        setTotems(apiTotems);
        setValidations(missionResponse?.validations || []);

        if (currentMission && currentMission.status === "em_andamento") {
          setActiveMission(currentMission);
          setSelectedTotemId(currentMission.totemId);
          setSteps(currentMission.steps || 0);

          if (isNativeAndroid()) {
            try {
              await refreshNativeMissionSteps(currentMission, true);
            } catch (error) {
              console.error("Erro ao restaurar passos em segundo plano:", error);
            }
          }
        }
      } catch (error) {
        console.error("Erro ao carregar totems:", error);
        if (!shouldIgnoreResult) {
          setTotems(fallbackTotems);
          setMessage("API offline: usando dados locais dos totens.");
        }
      }
    }

    loadWalkingMissionData();

    return () => {
      shouldIgnoreResult = true;
    };
  }, [refreshNativeMissionSteps, userId]);

  useEffect(() => {
    let isMounted = true;
    let stepListener;
    let nfcListener;

    async function prepareNativeSensors() {
      if (!isNativeAndroid()) return;

      try {
        const status = await getStepCounterStatus();
        let permissionGranted = Boolean(status.permissionGranted);

        if (status.available && !permissionGranted) {
          const permission = await requestStepCounterPermission();
          permissionGranted = Boolean(permission.granted);
        }

        const stepStart = status.available && permissionGranted
          ? await startNativeStepCounter()
          : { rawSteps: null };

        await startNativeNfcScan();

        stepListener = await addStepCounterListener((event) => {
          if (event.missionId && activeMission?.id && event.missionId !== activeMission.id) {
            return;
          }

          const persistedSteps = Number(event.missionSteps ?? event.steps);
          if (Number.isFinite(persistedSteps) && event.missionId) {
            const missionStepCount = Math.max(Math.round(persistedSteps), 0);
            setSteps(missionStepCount);
            setActiveMission((currentMission) => (
              currentMission?.id === event.missionId
                ? { ...currentMission, steps: Math.max(missionStepCount, currentMission.steps || 0) }
                : currentMission
            ));
            setNativeStatus((currentStatus) => ({
              ...currentStatus,
              lastRawSteps: event.lastRawSteps ?? event.rawSteps ?? currentStatus.lastRawSteps,
              stepBaseline: event.initialSteps ?? currentStatus.stepBaseline,
              stepCounterAvailable: true,
              permissionGranted: true,
            }));
            return;
          }

          const rawSteps = Number(event.rawSteps);
          if (!Number.isFinite(rawSteps)) return;

          setNativeStatus((currentStatus) => {
            const knownBaseline = currentStatus.stepBaseline || activeMission?.initialSteps;
            const baseline = knownBaseline > 0 ? knownBaseline : rawSteps;
            const missionStepCount = Math.max(Math.round(rawSteps - baseline), 0);
            setSteps(missionStepCount);

            return {
              ...currentStatus,
              lastRawSteps: rawSteps,
              stepBaseline: baseline,
              stepCounterAvailable: true,
              permissionGranted: true,
            };
          });
        });

        nfcListener = await addNfcTagListener((tag) => {
          validateNfcRef.current?.(tag);
        });

        if (isMounted) {
          setNativeStatus((currentStatus) => ({
            ...currentStatus,
            isAndroid: true,
            stepCounterAvailable: Boolean(status.available),
            permissionGranted,
            nfcActive: true,
            lastRawSteps: stepStart.rawSteps ?? currentStatus.lastRawSteps,
          }));
        }
      } catch (error) {
        if (isMounted) {
          setMessage(error.message || "Nao foi possivel iniciar sensores nativos.");
        }
      }
    }

    prepareNativeSensors();

    return () => {
      isMounted = false;
      stepListener?.remove?.();
      nfcListener?.remove?.();
      if (isNativeAndroid()) {
        stopNativeStepCounter().catch(() => {});
        stopNativeNfcScan().catch(() => {});
      }
    };
  }, [activeMission?.id, activeMission?.initialSteps]);

  useEffect(() => {
    if (!nativeStatus.isAndroid || !activeMission || activeMission.status === "concluida") {
      return undefined;
    }

    const syncIntervalId = window.setInterval(() => {
      const normalizedSteps = Math.max(Number(steps) || 0, 0);
      syncMissionSteps({
        user_id: userId,
        mission_id: activeMission.id,
        steps: normalizedSteps,
      })
        .then((response) => {
          setActiveMission(response?.mission);
        })
        .catch((error) => {
          console.error("Erro ao sincronizar passos nativos:", error);
        });
    }, 5000);

    return () => window.clearInterval(syncIntervalId);
  }, [activeMission, nativeStatus.isAndroid, steps, userId]);

  useEffect(() => {
    if (!nativeStatus.isAndroid || !activeMission || activeMission.status === "concluida") {
      return undefined;
    }

    function refreshWhenVisible() {
      if (document.visibilityState === "hidden") return;
      refreshNativeMissionSteps(activeMission, true).catch((error) => {
        console.error("Erro ao atualizar passos ao voltar para o app:", error);
      });
    }

    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [activeMission, nativeStatus.isAndroid, refreshNativeMissionSteps]);

  async function handleStartMission() {
    if (!userId || !selectedTotem) {
      setMessage("Entre com um usuario para iniciar a missao.");
      return;
    }

    setIsBusy(true);
    setMessage("");

    try {
      let initialSteps = 0;
      if (isNativeAndroid()) {
        const snapshot = await getStepSnapshot();
        initialSteps = Number(snapshot.rawSteps) || 0;
      }

      const response = await startWalkingMission({
        user_id: userId,
        totem_id: selectedTotem.id,
        initial_steps: initialSteps,
      });

      const startedMission = response?.mission;
      let missionServiceSnapshot = null;

      if (isNativeAndroid() && startedMission) {
        try {
          missionServiceSnapshot = await startStepCounterMission({
            userId,
            missionId: startedMission.id,
            initialSteps,
            stepGoal: startedMission.stepGoal,
          });
        } catch (error) {
          console.error("Erro ao iniciar contador em segundo plano:", error);
        }
      }

      setActiveMission(startedMission);
      setSteps(0);
      setNativeStatus((currentStatus) => ({
        ...currentStatus,
        stepBaseline: initialSteps || null,
        lastRawSteps: initialSteps || currentStatus.lastRawSteps,
      }));
      applyNativeStepSnapshot(missionServiceSnapshot, startedMission);
      setMessage(
        isNativeAndroid()
          ? "Missao iniciada. O Android vai continuar contando seus passos em segundo plano."
          : "Missao iniciada. No navegador, use o campo manual para simular os passos.",
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleSyncSteps(nextSteps = steps) {
    if (!activeMission) return;

    let normalizedSteps = Math.max(Number(nextSteps) || 0, 0);
    setIsBusy(true);
    setMessage("");

    try {
      if (isNativeAndroid()) {
        const snapshotSteps = await refreshNativeMissionSteps(activeMission, false);
        if (snapshotSteps !== null) {
          normalizedSteps = snapshotSteps;
        }
      }

      const response = await syncMissionSteps({
        user_id: userId,
        mission_id: activeMission.id,
        steps: normalizedSteps,
      });

      setActiveMission(response?.mission);
      setSteps(response?.mission?.steps ?? normalizedSteps);
      setMessage(
        response?.remainingSteps > 0
          ? `Faltam ${response.remainingSteps} passos para validar.`
          : "Meta de passos pronta para validacao NFC.",
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleValidateNfc(nfcTag = {}) {
    if (!activeMission) return;

    const nfcKey = `${nfcTag.payload || ""}:${nfcTag.timestamp || ""}`;
    if (nfcKey && lastProcessedNfcKeyRef.current === nfcKey) {
      return;
    }
    lastProcessedNfcKeyRef.current = nfcKey;

    setIsBusy(true);
    setMessage("");

    try {
      const snapshotSteps = isNativeAndroid()
        ? await refreshNativeMissionSteps(activeMission, true)
        : null;
      const validationSteps = snapshotSteps ?? missionSteps;
      const syncResponse = await syncMissionSteps({
        user_id: userId,
        mission_id: activeMission.id,
        steps: validationSteps,
      });
      const syncedMission = syncResponse?.mission || activeMission;
      const syncedSteps = syncedMission.steps ?? validationSteps;
      const syncedGoal = syncedMission.stepGoal || stepGoal;

      setActiveMission(syncedMission);
      setSteps(syncedSteps);

      if (syncedSteps < syncedGoal) {
        const remainingSteps = Math.max(syncedGoal - syncedSteps, 0);
        setMessage(`NFC lido. Voce fez ${syncedSteps}/${syncedGoal} passos; ainda faltam ${remainingSteps}.`);
        return;
      }

      const response = await validateMissionNfc({
        user_id: userId,
        mission_id: syncedMission.id,
        totem_id: nfcTag.totemId || syncedMission.totemId,
        steps: syncedSteps,
        nfc_token: nfcTag.token || nfcTag.payload,
        timestamp: new Date().toISOString(),
        validation_method: "NFC",
      });

      if (isNativeAndroid()) {
        await stopStepCounterMission().catch(() => {});
      }

      setActiveMission(response?.mission);
      setValidations((currentValidations) => [
        response?.validation,
        ...currentValidations,
      ].filter(Boolean));
      setMessage("NFC validado. Pontos liberados e totem em feedback de sucesso.");
      onMissionCompleted?.(response);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsBusy(false);
    }
  }

  useEffect(() => {
    function storePendingNfcTag(tag) {
      if (!tag) return;
      pendingNfcTagRef.current = tag;
    }

    function clearStoredPendingNfcTag() {
      try {
        window.sessionStorage.removeItem(CAREPLUS_PENDING_NFC_TAG_KEY);
      } catch {
        // Ignore storage failures in embedded webviews.
      }
    }

    function handleCarePlusNfcEvent(event) {
      const currentMission = activeMissionRef.current;
      if (currentMission && currentMission.status !== "concluida") {
        clearStoredPendingNfcTag();
        validateNfcRef.current?.(event.detail);
        return;
      }

      storePendingNfcTag(event.detail);
    }

    try {
      const rawPendingTag = window.sessionStorage.getItem(CAREPLUS_PENDING_NFC_TAG_KEY);
      if (rawPendingTag) {
        storePendingNfcTag(JSON.parse(rawPendingTag));
        window.sessionStorage.removeItem(CAREPLUS_PENDING_NFC_TAG_KEY);
      }
    } catch {
      clearStoredPendingNfcTag();
    }

    window.addEventListener(CAREPLUS_NFC_EVENT, handleCarePlusNfcEvent);

    return () => {
      window.removeEventListener(CAREPLUS_NFC_EVENT, handleCarePlusNfcEvent);
    };
  }, []);

  useEffect(() => {
    const currentMission = activeMissionRef.current;
    if (!currentMission || currentMission.status === "concluida" || !pendingNfcTagRef.current) {
      return;
    }

    const pendingTag = pendingNfcTagRef.current;
    pendingNfcTagRef.current = null;
    validateNfcRef.current?.(pendingTag);
  }, [activeMission?.id, activeMission?.status]);

  async function handleCancelMission() {
    if (!activeMission) return;

    setIsBusy(true);
    setMessage("");

    try {
      await cancelWalkingMission({
        user_id: userId,
        mission_id: activeMission.id,
      });

      if (isNativeAndroid()) {
        await stopStepCounterMission().catch(() => {});
      }

      setActiveMission(null);
      setSteps(0);
      setMessage("Missao cancelada.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <section className="walking-mission-panel" aria-labelledby="walking-mission-title">
      <div className="walking-mission-panel__header">
        <div>
          <span className="walking-mission-panel__eyebrow">
            <Footprints size={17} aria-hidden="true" />
            Android + NFC + ESP32
          </span>
          <h2 id="walking-mission-title">Missao ativa no totem</h2>
        </div>
        <Link to="/mapa" className="walking-mission-panel__map-link">
          <Map size={17} aria-hidden="true" />
          Ver mapa
        </Link>
      </div>

      <div className="walking-mission-grid">
        <div className="walking-mission-control">
          {!activeMission ? (
            <>
              <label htmlFor="walking-mission-totem">Totem da missao</label>
              <select
                id="walking-mission-totem"
                value={selectedTotemId}
                onChange={(event) => setSelectedTotemId(event.target.value)}
              >
                {totems.map((totem) => (
                  <option key={totem.id} value={totem.id} disabled={totem.status !== "online"}>
                    {totem.name} - {getStatusLabel(totem.status)}
                  </option>
                ))}
              </select>
              <div className="walking-mission-totem-summary">
                <strong>{selectedTotem?.name}</strong>
                <span>{selectedTotem?.location}</span>
                <span>{selectedTotem?.stepGoal} passos - {selectedTotem?.points} pontos</span>
              </div>
              <button
                type="button"
                className="walking-mission-button is-primary"
                onClick={handleStartMission}
                disabled={isBusy || selectedTotem?.status !== "online"}
              >
                Iniciar missao
              </button>
            </>
          ) : (
            <>
              <div className="walking-mission-active-title">
                <strong>{activeMission.title}</strong>
                <span>{activeMission.status === "concluida" ? "concluida" : "em andamento"}</span>
              </div>
              <div className="walking-mission-progress">
                <span>
                  <span style={{ width: `${progressPercent}%` }} />
                </span>
                <strong>{missionSteps}/{stepGoal} passos</strong>
              </div>
              <label htmlFor="walking-mission-steps">Passos sincronizados pelo Android</label>
              <input
                id="walking-mission-steps"
                type="number"
                min="0"
                value={steps}
                onChange={(event) => setSteps(event.target.value)}
                disabled={nativeStatus.isAndroid || activeMission.status === "concluida"}
              />
              <p className="walking-mission-remaining">
                {nativeStatus.isAndroid
                  ? nativeStatus.stepCounterAvailable
                    ? "Sensor de passos ativo. Aproxime o celular da tag NFC para validar."
                    : "Este celular nao informou sensor de passos nativo."
                  : "Modo web: o campo acima simula os passos enquanto o app Android nao esta aberto."}
              </p>
              <div className="walking-mission-actions">
                <button
                  type="button"
                  className="walking-mission-button"
                  onClick={() => handleSyncSteps()}
                  disabled={isBusy || activeMission.status === "concluida"}
                >
                  Sincronizar
                </button>
                <button
                  type="button"
                  className="walking-mission-button is-primary"
                  onClick={() => handleValidateNfc()}
                  disabled={isBusy || activeMission.status === "concluida"}
                >
                  {nativeStatus.isAndroid ? "Aguardando NFC" : "Validar NFC"}
                </button>
                <button
                  type="button"
                  className="walking-mission-button is-ghost"
                  onClick={handleCancelMission}
                  disabled={isBusy || activeMission.status === "concluida"}
                >
                  Cancelar
                </button>
              </div>
              <p className="walking-mission-remaining">
                {remainingSteps > 0
                  ? `Ainda faltam ${remainingSteps} passos.`
                  : "Meta atingida: aproxime do totem e valide por NFC."}
              </p>
            </>
          )}
          {message && <p className="walking-mission-message">{message}</p>}
        </div>

        <aside className="walking-mission-history" aria-label="Historico de validacoes NFC">
          <div className="walking-mission-history__title">
            <strong>Historico de validacoes</strong>
            <span>{validations.length}</span>
          </div>
          {validations.length > 0 ? (
            validations.slice(0, 4).map((validation) => (
              <div className="walking-mission-history__item" key={`${validation.missionId}-${validation.timestamp}`}>
                <strong>{validation.totemId}</strong>
                <span>{validation.steps} passos - {validation.points} pontos</span>
                <small>{validation.validationMethod} em {validation.timestamp}</small>
              </div>
            ))
          ) : (
            <p>Nenhuma validacao NFC registrada ainda.</p>
          )}
        </aside>
      </div>
    </section>
  );
}

function MissionsPage() {
  const [authenticatedUser, setAuthenticatedUser] = useState(() => readAuthenticatedUser());
  const [missionPoints, setMissionPoints] = useState(initialMissionStats.points);
  const [tokenMission, setTokenMission] = useState(null);
  const [completedDailyMissions, setCompletedDailyMissions] = useState([]);
  const [streakDays, setStreakDays] = useState(0);
  const [weeklyCompleted, setWeeklyCompleted] = useState(0);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const hasStartedCollection = useRef(false);
  const userId = resolveUserId(authenticatedUser);
  const activeUserIdRef = useRef(userId);

  const firstName = resolveFirstName(authenticatedUser, userId);
  const displayName = resolveDisplayName(authenticatedUser, userId);
  const userInitial = resolveUserInitial(displayName);

  const missionStats = {
    ...initialMissionStats,
    points: missionPoints,
    streakDays,
    weeklyCompleted,
    weeklyPercent: Math.min(
      Math.round((weeklyCompleted / initialMissionStats.weeklyTotal) * 100),
      100
    ),
  };

  const WEEK_DAYS = ["S", "T", "Q", "Q", "S", "S", "D"];

  const tokenMissionCard = {
    title: tokenMission?.title || "Coletar Token CarePlus",
    description:
      tokenMission?.status === "concluida"
        ? "Token coletado com sucesso pelo totem."
        : "Aperte o botão no totem ESP32 para confirmar a coleta.",
    progress: tokenMission?.status === "concluida" ? "1/1" : "0/1",
    percent: tokenMission?.status === "concluida" ? 100 : 0,
    points: tokenMission?.reward_points || 50,
    Icon: Target,
    complete: tokenMission?.status === "concluida",
  };

  const renderedDailyMissions = dailyMissions.map((mission) => {
    const isComplete = completedDailyMissions.includes(mission.id);
    return {
      ...mission,
      complete: isComplete,
      progress: isComplete ? "1/1" : "0/1",
      percent: isComplete ? 100 : 0,
    };
  });

  async function handleCompleteDailyMission(mission) {
    if (!userId || mission.complete) return;

    try {
      const response = await completeDailyMission(userId, {
        mission_id: mission.id,
        title: mission.title,
        points: mission.points,
        health_bonus: mission.healthBonus,
        date: getLocalDateKey(),
      });

      setMissionPoints(normalizePoints(response?.points));
      setCompletedDailyMissions(response?.mundo?.missoes_concluidas_hoje || []);
      setStreakDays(response?.mundo?.streak_dias || 0);
      setWeeklyCompleted(response?.mundo?.missoes_concluidas_hoje?.length || 0);
    } catch (error) {
      alert(error.message);
    }
  }

  useEffect(() => {
    document.title = "Care Plus | Missões";
  }, []);

  useEffect(() => {
    function syncAuthenticatedUser() {
      const nextAuthenticatedUser = readAuthenticatedUser();
      const nextUserId = resolveUserId(nextAuthenticatedUser);

      if (nextUserId !== activeUserIdRef.current) {
        activeUserIdRef.current = nextUserId;
        hasStartedCollection.current = false;
        setMissionPoints(0);
        setTokenMission(null);
        setCompletedDailyMissions([]);
        setStreakDays(0);
        setWeeklyCompleted(0);
      }

      setAuthenticatedUser(nextAuthenticatedUser);
    }

    const refreshUserIntervalId = window.setInterval(syncAuthenticatedUser, 1000);
    window.addEventListener("storage", syncAuthenticatedUser);
    window.addEventListener("focus", syncAuthenticatedUser);

    return () => {
      window.clearInterval(refreshUserIntervalId);
      window.removeEventListener("storage", syncAuthenticatedUser);
      window.removeEventListener("focus", syncAuthenticatedUser);
    };
  }, []);

  useEffect(() => {
    let shouldIgnoreResult = false;

    if (!userId) return undefined;

    async function loadMissionData() {
      try {
        const pointsResponse = await getUserPoints(userId);
        const missionResponse = await getUserMission(userId);
        const mundoResponse = await getUserMundo(userId);

        if (!shouldIgnoreResult) {
          const mundo = mundoResponse?.mundo || {};
          const completedToday = mundo.missoes_concluidas_hoje || [];
          setMissionPoints(normalizePoints(pointsResponse?.points));
          setTokenMission(missionResponse?.mission);
          setCompletedDailyMissions(completedToday);
          setStreakDays(mundo.streak_dias || 0);
          setWeeklyCompleted(completedToday.length);
        }
      } catch (error) {
        console.error("Erro ao carregar dados da missão:", error);
        if (!shouldIgnoreResult) {
          setMissionPoints(0);
          setCompletedDailyMissions([]);
          setStreakDays(0);
          setWeeklyCompleted(0);
        }
      }
    }

    async function startCollectionIfNeeded() {
      try {
        const missionResponse = await getUserMission(userId);
        const currentMission = missionResponse?.mission;

        if (!shouldIgnoreResult) setTokenMission(currentMission);
        if (currentMission?.status === "concluida") return;
        if (hasStartedCollection.current) return;

        hasStartedCollection.current = true;
        await startTokenCollection({ user_id: userId, device_id: TOKEN_DEVICE_ID });
      } catch (error) {
        console.error("Erro ao iniciar coleta do token:", error);
      }
    }

    async function initMission() {
      await startCollectionIfNeeded();
      await loadMissionData();
    }

    initMission();
    const refreshIntervalId = window.setInterval(loadMissionData, 2000);

    return () => {
      shouldIgnoreResult = true;
      window.clearInterval(refreshIntervalId);
    };
  }, [userId]);

  return (
    <main className="missions-page">
      <aside className="missions-sidebar" aria-label="Navegação das missões">
        <div className="missions-sidebar__top">
          <Link to="/" className="missions-sidebar__brand" aria-label="Ir para a home Care Plus">
            <img src={CarePlus} alt="Care Plus" />
          </Link>
          <div className="missions-mobile-profile" aria-label="Usuario atual">
            <span className="missions-mobile-profile__photo" aria-hidden="true">
              {userInitial}
            </span>
            <div>
              <strong>{displayName}</strong>
              <span>{missionStats.userLevel}</span>
            </div>
          </div>
          <div className="missions-mobile-header-actions">
            <button type="button" className="missions-mobile-icon-button" aria-label="Notificacoes">
              <Bell size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="missions-mobile-menu-button"
              onClick={() => setIsMobileNavOpen((isOpen) => !isOpen)}
              aria-label={isMobileNavOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={isMobileNavOpen}
              aria-controls="missions-sidebar-nav"
            >
              {isMobileNavOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <nav
          id="missions-sidebar-nav"
          className={`missions-sidebar__nav ${isMobileNavOpen ? "is-open" : ""}`}
        >
          {sidebarItems.map((item) => {
            const Icon = item.Icon;
            const content = (
              <>
                <Icon size={22} aria-hidden="true" />
                <span>{item.label}</span>
              </>
            );

            if (item.to === "#") {
              return (
                <a key={item.label} href="#" className={`missions-sidebar__link ${item.active ? "is-active" : ""}`}>
                  {content}
                </a>
              );
            }

            return (
              <Link key={item.label} to={item.to} className={`missions-sidebar__link ${item.active ? "is-active" : ""}`}>
                {content}
              </Link>
            );
          })}
        </nav>

        <div className="missions-level">
          <Medal size={34} aria-hidden="true" />
          <div>
            <span>Seu nível</span>
            <strong>{missionStats.levelLabel}</strong>
          </div>
          <ChevronRight size={18} aria-hidden="true" />
        </div>

        <section className="missions-tip" aria-label="Dica do dia">
          <span>Dica do dia</span>
          <p>Beba água e cuide da sua saúde todos os dias.</p>
        </section>
      </aside>

      <section className="missions-content" aria-labelledby="missions-title">
        <header className="missions-topbar">
          <div className="missions-greeting">
            <span className="missions-user-photo" aria-hidden="true">
              {userInitial}
            </span>
            <div>
              <p><strong>{displayName}</strong></p>
              <span>{missionStats.userLevel}</span>
            </div>
          </div>

          <nav className="missions-tabs" aria-label="Áreas de recompensas">
            <Link to="/">
              <Home size={18} aria-hidden="true" />
              Início
            </Link>
            <Link to="/mundo">
              <Leaf size={18} aria-hidden="true" />
              Mundo
            </Link>
            <Link to="/missoes" className="is-active">
              <Target size={18} aria-hidden="true" />
              Missões
            </Link>
            <a href="#">
              <ShoppingBag size={18} aria-hidden="true" />
              Loja
            </a>
            <a href="#">
              <UsersRound size={18} aria-hidden="true" />
              Comunidade
            </a>
            <Link to="/mapa">
              <Map size={18} aria-hidden="true" />
              Mapa
            </Link>
          </nav>

          <div className="missions-user-actions">
            <button type="button" aria-label="Notificações">
              <Bell size={21} />
            </button>
          </div>
        </header>

        <div className="missions-main-grid">
          <div className="missions-primary-column">
            <section className="missions-hero">
              <div>
                <h1 id="missions-title">Missões</h1>
                <p>{firstName}, complete as missões para ganhar recompensas.</p>
              </div>
              <span className="missions-hero__trophy" aria-hidden="true">
                <Trophy size={94} />
              </span>
            </section>

            {/* ── Streak — banner acima das missões diárias ── */}
            <StreakTopCard
              streakDays={missionStats.streakDays}
              weeklyCompleted={missionStats.weeklyCompleted}
            />

            <ActiveWalkingMissionPanel
              userId={userId}
              onMissionCompleted={(response) => {
                const mundo = response?.mundo || {};
                const completedToday = mundo.missoes_concluidas_hoje || [];
                setMissionPoints(normalizePoints(response?.points));
                setCompletedDailyMissions(completedToday);
                setStreakDays(mundo.streak_dias || streakDays);
                setWeeklyCompleted(completedToday.length);
              }}
            />

            <section className="missions-section" aria-labelledby="daily-missions-title">
              <div className="missions-section__header">
                <div>
                  <h2 id="daily-missions-title">Missões do dia</h2>
                  <span>Atualiza diariamente</span>
                </div>
                <a href="#">Ver todas</a>
              </div>

              <div className="missions-grid is-daily">
                <MissionCard mission={tokenMissionCard} />
                {renderedDailyMissions.map((mission) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    onComplete={handleCompleteDailyMission}
                  />
                ))}
              </div>
            </section>

            <section className="missions-section" aria-labelledby="monthly-missions-title">
              <div className="missions-section__header">
                <div>
                  <h2 id="monthly-missions-title">Missões do mês</h2>
                  <span>Atualiza em 20 dias</span>
                </div>
                <a href="#">Ver todas</a>
              </div>

              <div className="missions-grid is-monthly">
                {monthlyMissions.map((mission) => (
                  <MissionCard key={mission.title} mission={mission} />
                ))}
              </div>
            </section>

            <section className="missions-section upcoming-section" aria-labelledby="upcoming-missions-title">
              <div className="missions-section__header">
                <div>
                  <h2 id="upcoming-missions-title">Vem aí</h2>
                  <span>Descubra em breve novas missões.</span>
                </div>
              </div>

              <div className="upcoming-missions">
                {upcomingMissions.map((mission) => {
                  const Icon = mission.Icon;
                  return (
                    <article className="upcoming-card" key={mission.title}>
                      <span aria-hidden="true"><Icon size={26} /></span>
                      <div>
                        <h3>{mission.title}</h3>
                        <p>Em breve</p>
                      </div>
                      <Lock size={20} aria-hidden="true" />
                    </article>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className="missions-aside" aria-label="Resumo de recompensas">
            <section className="missions-points-card">
              <span>
                <Trophy size={18} aria-hidden="true" />
                Seus pontos
              </span>
              <strong>{missionStats.points}</strong>
              <p>Complete missões para ganhar pontos e evoluir seu Mundo Ideal.</p>
            </section>

            {/* ── Streak — calendário no aside ── */}
            <StreakCalendarPanel
              streakDays={missionStats.streakDays}
              weeklyCompleted={missionStats.weeklyCompleted}
            />

            <section className="missions-small-panel">
              <div className="missions-small-panel__title">
                <span>Progresso semanal</span>
                <BarChart3 size={19} aria-hidden="true" />
              </div>
              <p>
                {missionStats.weeklyCompleted}/{missionStats.weeklyTotal}{" "}
                missões concluídas
              </p>
              <div className="missions-side-progress">
                <span>
                  <span style={{ width: `${missionStats.weeklyPercent}%` }} />
                </span>
                <strong>{missionStats.weeklyPercent}%</strong>
              </div>
            </section>

            <section className="missions-small-panel">
              <div className="missions-small-panel__title">
                <span>Recompensas conquistadas</span>
                <a href="#">Ver todas</a>
              </div>
              <div className="missions-rewards">
                {missionStats.rewards.map((reward) => {
                  const Icon = reward.Icon;
                  return (
                    <span
                      key={reward.label}
                      className={reward.count > 0 ? "has-reward" : "is-empty"}
                      aria-label={`${reward.count} ${reward.label}`}
                    >
                      <Icon size={30} aria-hidden="true" />
                      <strong>{reward.count}</strong>
                    </span>
                  );
                })}
              </div>
            </section>

            <section className="missions-wellness-card">
              <div>
                <h2>Pequenas escolhas, grandes conquistas.</h2>
                <p>Cada missão aproxima você de uma vida mais saudável e equilibrada.</p>
              </div>
              <img src={missoes} alt="Pessoa em atendimento de saúde Care Plus" />
            </section>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default MissionsPage;
