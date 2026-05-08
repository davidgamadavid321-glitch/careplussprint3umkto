import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { divIcon } from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  Bell,
  BarChart3,
  ChevronRight,
  Footprints,
  Headphones,
  Home,
  Leaf,
  Map,
  MapPin,
  Menu,
  Medal,
  Navigation,
  RadioTower,
  ShoppingBag,
  Target,
  Trophy,
  UsersRound,
  X,
} from "lucide-react";
import { GiChest } from "react-icons/gi";
import CarePlus from "../../../assets/branding/CarePlus.svg";
import { readAuthenticatedUser } from "../../auth/authStorage";
import { getTotems, startWalkingMission } from "../../../lib/api";
import "../styles/MissionsPage.css";

const fallbackTotems = [
  {
    id: "totem001",
    name: "Totem Parque Central",
    latitude: -23.5874,
    longitude: -46.6576,
    status: "online",
    missionType: "walking",
    points: 100,
    stepGoal: 1000,
    location: "Parque Ibirapuera - entrada principal",
  },
  {
    id: "totem002",
    name: "Totem Paulista",
    latitude: -23.5614,
    longitude: -46.6559,
    status: "online",
    missionType: "walking",
    points: 80,
    stepGoal: 800,
    location: "Avenida Paulista - MASP",
  },
  {
    id: "totem003",
    name: "Totem Pinheiros",
    latitude: -23.5663,
    longitude: -46.7019,
    status: "maintenance",
    missionType: "walking",
    points: 120,
    stepGoal: 1300,
    location: "Unidade Pinheiros",
  },
  {
    id: "totem004",
    name: "Totem Brooklin",
    latitude: -23.6142,
    longitude: -46.6941,
    status: "offline",
    missionType: "walking",
    points: 90,
    stepGoal: 950,
    location: "Recepcao Brooklin",
  },
];

const referenceUserPosition = [-23.5632, -46.6544];

const sidebarItems = [
  { label: "Inicio", Icon: Home, to: "/" },
  { label: "Mundo", Icon: Leaf, to: "/mundo" },
  { label: "Missoes", Icon: Target, to: "/missoes" },
  { label: "Mapa", Icon: Map, to: "/mapa", active: true },
  { label: "Loja", Icon: ShoppingBag, to: "#" },
  { label: "Comunidade", Icon: UsersRound, to: "#" },
  { label: "Relatorios", Icon: BarChart3, to: "#" },
  { label: "Beneficios", Icon: GiChest, to: "#" },
  { label: "Suporte", Icon: Headphones, to: "#" },
];

function resolveUserId(user) {
  return user?.id || user?.user_id || "";
}

function resolveDisplayName(user, userId) {
  return user?.full_name?.trim() || userId || user?.email?.trim() || "Usuario";
}

function resolveUserInitial(displayName) {
  return displayName.trim().charAt(0).toUpperCase() || "C";
}

function getStatusLabel(status) {
  const labels = {
    online: "ativo",
    offline: "offline",
    maintenance: "manutencao",
  };

  return labels[status] || status || "indefinido";
}

function calculateDistanceKm([latA, lonA], [latB, lonB]) {
  const earthRadiusKm = 6371;
  const toRadians = (value) => (value * Math.PI) / 180;
  const deltaLat = toRadians(latB - latA);
  const deltaLon = toRadians(lonB - lonA);
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(toRadians(latA)) *
      Math.cos(toRadians(latB)) *
      Math.sin(deltaLon / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function createTotemIcon(status, isSelected) {
  return divIcon({
    className: "",
    html: `
      <span class="care-token-marker totem-marker totem-marker--${status} ${isSelected ? "is-selected" : ""}">
        <span class="care-token-marker__core">NFC</span>
      </span>
    `,
    iconSize: [48, 58],
    iconAnchor: [24, 50],
    popupAnchor: [0, -46],
  });
}

function MapFocus({ position }) {
  const map = useMap();

  useEffect(() => {
    map.flyTo(position, 14, { duration: 0.7 });
  }, [map, position]);

  return null;
}

function TokensMapPage() {
  const [authenticatedUser, setAuthenticatedUser] = useState(() => readAuthenticatedUser());
  const [totems, setTotems] = useState(fallbackTotems);
  const [selectedTotemId, setSelectedTotemId] = useState(fallbackTotems[0].id);
  const [message, setMessage] = useState("");
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isStartingMission, setIsStartingMission] = useState(false);

  const userId = resolveUserId(authenticatedUser);
  const displayName = resolveDisplayName(authenticatedUser, userId);
  const userInitial = resolveUserInitial(displayName);
  const selectedTotem = useMemo(
    () => totems.find((totem) => totem.id === selectedTotemId) || totems[0],
    [totems, selectedTotemId],
  );
  const totalAvailablePoints = totems.reduce(
    (total, totem) => total + (totem.status === "online" ? totem.points : 0),
    0,
  );

  async function handleStartMission(totem) {
    if (!userId) {
      setMessage("Entre com um usuario para iniciar uma missao no totem.");
      return;
    }

    setIsStartingMission(true);
    setMessage("");

    try {
      await startWalkingMission({
        user_id: userId,
        totem_id: totem.id,
        initial_steps: 0,
      });
      setSelectedTotemId(totem.id);
      setMessage(`Missao iniciada: caminhe ate ${totem.name}.`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsStartingMission(false);
    }
  }

  useEffect(() => {
    document.title = "Care Plus | Mapa de totens";
  }, []);

  useEffect(() => {
    let shouldIgnoreResult = false;

    async function loadTotems() {
      try {
        const response = await getTotems();
        if (shouldIgnoreResult) return;

        const apiTotems = response?.totems?.length ? response.totems : fallbackTotems;
        setTotems(apiTotems);
        setSelectedTotemId((currentId) => apiTotems.some((totem) => totem.id === currentId) ? currentId : apiTotems[0].id);
      } catch (error) {
        console.error("Erro ao carregar totens:", error);
        if (!shouldIgnoreResult) {
          setTotems(fallbackTotems);
          setMessage("API offline: exibindo totens de demonstracao.");
        }
      }
    }

    loadTotems();

    return () => {
      shouldIgnoreResult = true;
    };
  }, []);

  useEffect(() => {
    function syncAuthenticatedUser() {
      setAuthenticatedUser(readAuthenticatedUser());
    }

    window.addEventListener("storage", syncAuthenticatedUser);
    window.addEventListener("focus", syncAuthenticatedUser);

    return () => {
      window.removeEventListener("storage", syncAuthenticatedUser);
      window.removeEventListener("focus", syncAuthenticatedUser);
    };
  }, []);

  return (
    <main className="missions-page tokens-map-page">
      <aside className="missions-sidebar" aria-label="Navegacao do mapa">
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
              <span>Nivel 1</span>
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
            <span>Seu nivel</span>
            <strong>Bronze I</strong>
          </div>
          <ChevronRight size={18} aria-hidden="true" />
        </div>
      </aside>

      <section className="missions-content" aria-labelledby="totems-map-title">
        <header className="missions-topbar">
          <div className="missions-greeting">
            <span className="missions-user-photo" aria-hidden="true">
              {userInitial}
            </span>
            <div>
              <p><strong>{displayName}</strong></p>
              <span>Nivel 1</span>
            </div>
          </div>

          <nav className="missions-tabs" aria-label="Areas de recompensas">
            <Link to="/">
              <Home size={18} aria-hidden="true" />
              Inicio
            </Link>
            <Link to="/mundo">
              <Leaf size={18} aria-hidden="true" />
              Mundo
            </Link>
            <Link to="/missoes">
              <Target size={18} aria-hidden="true" />
              Missoes
            </Link>
            <a href="#">
              <ShoppingBag size={18} aria-hidden="true" />
              Loja
            </a>
            <a href="#">
              <UsersRound size={18} aria-hidden="true" />
              Comunidade
            </a>
            <Link to="/mapa" className="is-active">
              <Map size={18} aria-hidden="true" />
              Mapa
            </Link>
          </nav>

          <div className="missions-user-actions">
            <button type="button" aria-label="Notificacoes">
              <Bell size={21} />
            </button>
          </div>
        </header>

        <div className="tokens-map-shell">
          <section className="tokens-map-hero" aria-labelledby="totems-map-title">
            <div>
              <span className="tokens-map-hero__eyebrow">
                <RadioTower size={16} aria-hidden="true" />
                Totens NFC CarePlus
              </span>
              <h1 id="totems-map-title">Mapa dos totens</h1>
              <p>Veja totens ativos, distancia aproximada, meta de passos e recompensa da missao presencial.</p>
            </div>
            <div className="tokens-map-hero__score" aria-label="Total de pontos disponiveis nos totens">
              <Trophy size={22} aria-hidden="true" />
              <strong>{totalAvailablePoints}</strong>
              <span>pontos ativos</span>
            </div>
          </section>

          <section className="tokens-map-layout" aria-label="Mapa com totens CarePlus">
            <div className="tokens-map-panel">
              <MapContainer
                center={[selectedTotem.latitude, selectedTotem.longitude]}
                zoom={13}
                scrollWheelZoom
                className="tokens-map"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapFocus position={[selectedTotem.latitude, selectedTotem.longitude]} />
                {totems.map((totem) => (
                  <Marker
                    key={totem.id}
                    position={[totem.latitude, totem.longitude]}
                    icon={createTotemIcon(totem.status, totem.id === selectedTotemId)}
                    eventHandlers={{
                      click: () => setSelectedTotemId(totem.id),
                    }}
                  >
                    <Popup>
                      <strong>{totem.name}</strong>
                      <span>{getStatusLabel(totem.status)}</span>
                      <span>{totem.stepGoal} passos - {totem.points} pontos</span>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>

            <aside className="tokens-map-list totems-map-list" aria-label="Lista de totens">
              {message && <p className="totems-map-message">{message}</p>}
              {totems.map((totem) => {
                const distanceKm = calculateDistanceKm(referenceUserPosition, [totem.latitude, totem.longitude]);
                const isSelected = totem.id === selectedTotemId;

                return (
                  <article
                    key={totem.id}
                    className={`totem-map-card ${isSelected ? "is-selected" : ""}`}
                    onClick={() => setSelectedTotemId(totem.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") setSelectedTotemId(totem.id);
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <span className={`totem-status-dot is-${totem.status}`} aria-hidden="true" />
                    <span className="totem-map-card__body">
                      <strong>{totem.name}</strong>
                      <span>{totem.location}</span>
                      <small>
                        {getStatusLabel(totem.status)} - {distanceKm.toFixed(1)} km aprox.
                      </small>
                    </span>
                    <span className="totem-map-card__meta">
                      <Footprints size={16} aria-hidden="true" />
                      {totem.stepGoal}
                    </span>
                    <span className="totem-map-card__reward">
                      +{totem.points}
                    </span>
                    <button
                      type="button"
                      className="totem-map-card__start"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleStartMission(totem);
                      }}
                      disabled={isStartingMission || totem.status !== "online"}
                    >
                      <Navigation size={16} aria-hidden="true" />
                      Iniciar
                    </button>
                  </article>
                );
              })}
            </aside>
          </section>
        </div>
      </section>
    </main>
  );
}

export default TokensMapPage;
