import os
from datetime import datetime, timedelta

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services import (
    AuthService,
    DuplicateResourceError,
    InvalidCredentialsError,
    StorageError,
    UserNotFoundError,
)

app = FastAPI()
service = AuthService()

DEFAULT_CORS_ORIGINS = [
    "http://localhost",
    "https://localhost",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "capacitor://localhost",
    "https://careplus-api.onrender.com",
    "https://careplus-sprint3-umkto.onrender.com",
]


def get_cors_origins():
    configured_origins = os.getenv("CORS_ORIGINS", "")
    origins = [
        origin.strip()
        for origin in configured_origins.split(",")
        if origin.strip()
    ]

    return list(dict.fromkeys([*DEFAULT_CORS_ORIGINS, *origins]))

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# MODELS / REQUESTS
# =========================

class SignupRequest(BaseModel):
    full_name: str
    email: str
    phone: str
    cpf: str
    birth_date: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class CompleteOnboardingRequest(BaseModel):
    selected_plan: str


class StartCollectionRequest(BaseModel):
    user_id: str
    device_id: str


class IoTTokenCollectedRequest(BaseModel):
    device_id: str
    event: str = "token_collected"
    points: int = 50


class MundoProgressRequest(BaseModel):
    mundo_escolhido: str | None = None
    quiz_finalizado: bool | None = None
    porcentagem_base: int | None = None
    bonus_saude: int | None = None
    streak_dias: int | None = None
    ultima_atividade: str | None = None
    data_missoes: str | None = None
    missoes_concluidas_hoje: list[str] | None = None


class CompleteDailyMissionRequest(BaseModel):
    mission_id: str
    title: str
    points: int = 10
    health_bonus: int = 1
    date: str


class StartWalkingMissionRequest(BaseModel):
    user_id: str
    totem_id: str
    initial_steps: int = 0


class SyncStepsRequest(BaseModel):
    user_id: str
    mission_id: str
    steps: int


class CancelMissionRequest(BaseModel):
    user_id: str
    mission_id: str


class ValidateNfcRequest(BaseModel):
    user_id: str
    mission_id: str
    totem_id: str
    steps: int
    nfc_token: str | None = None
    timestamp: str | None = None
    validation_method: str = "NFC"


class TotemFeedbackRequest(BaseModel):
    totem_id: str
    status: str
    message: str | None = None


class IoTNfcReadRequest(BaseModel):
    totem_id: str
    nfc_id: str
    timestamp: str | None = None


# =========================
# DADOS TEMPORÁRIOS
# Sem banco de dados por enquanto
# =========================

usuarios_pontos = {}

usuarios_missoes = {}

coletas_pendentes = {}

usuarios_mundos = {}

usuarios_missoes_diarias = {}

totens = [
    {
        "id": "totem001",
        "name": "Totem Parque Central",
        "latitude": -23.5874,
        "longitude": -46.6576,
        "status": "online",
        "missionType": "walking",
        "points": 100,
        "stepGoal": 1000,
        "location": "Parque Ibirapuera - entrada principal",
        "nfcToken": "CP-TOTEM-001",
    },
    {
        "id": "totem002",
        "name": "Totem Paulista",
        "latitude": -23.5614,
        "longitude": -46.6559,
        "status": "online",
        "missionType": "walking",
        "points": 80,
        "stepGoal": 800,
        "location": "Avenida Paulista - MASP",
        "nfcToken": "CP-TOTEM-002",
    },
    {
        "id": "totem003",
        "name": "Totem Pinheiros",
        "latitude": -23.5663,
        "longitude": -46.7019,
        "status": "maintenance",
        "missionType": "walking",
        "points": 120,
        "stepGoal": 1300,
        "location": "Unidade Pinheiros",
        "nfcToken": "CP-TOTEM-003",
    },
    {
        "id": "totem004",
        "name": "Totem Brooklin",
        "latitude": -23.6142,
        "longitude": -46.6941,
        "status": "offline",
        "missionType": "walking",
        "points": 90,
        "stepGoal": 950,
        "location": "Recepcao Brooklin",
        "nfcToken": "CP-TOTEM-004",
    },
]

missoes_caminhada = {}

historico_validacoes = {}

feedback_totens = {}

MISSION_VALIDATION_WINDOW = timedelta(hours=2)


# =========================
# FUNÇÕES AUXILIARES
# =========================

def get_today_key():
    return datetime.now().strftime("%Y-%m-%d")


def criar_mundo_padrao():
    return {
        "mundo_escolhido": None,
        "quiz_finalizado": False,
        "porcentagem_base": 0,
        "bonus_saude": 0,
        "streak_dias": 0,
        "ultima_atividade": None,
        "data_missoes": None,
        "missoes_concluidas_hoje": [],
    }


def garantir_mundo_usuario(user_id: str):
    if user_id not in usuarios_mundos:
        usuarios_mundos[user_id] = criar_mundo_padrao()

    return usuarios_mundos[user_id]


def garantir_pontos_usuario(user_id: str):
    if user_id not in usuarios_pontos:
        usuarios_pontos[user_id] = 0

    return usuarios_pontos[user_id]


def encontrar_totem(totem_id: str):
    for totem in totens:
        if totem["id"] == totem_id:
            return totem

    return None


def garantir_usuario_existe(user_id: str):
    try:
        return service.get_user(user_id)
    except UserNotFoundError as error:
        raise HTTPException(status_code=404, detail=error.message)
    except StorageError as error:
        raise HTTPException(status_code=400, detail=str(error))


def agora_iso():
    return datetime.now().isoformat(timespec="seconds")


def montar_missao_caminhada(user_id: str, totem: dict, initial_steps: int):
    mission_id = f"mission_walk_{totem['id']}"

    return {
        "id": mission_id,
        "userId": user_id,
        "totemId": totem["id"],
        "totemName": totem["name"],
        "title": f"Caminhe ate o {totem['name']}",
        "status": "em_andamento",
        "stepGoal": totem["stepGoal"],
        "initialSteps": max(initial_steps, 0),
        "steps": 0,
        "points": totem["points"],
        "startedAt": agora_iso(),
        "validatedAt": None,
        "validationMethod": None,
    }


def missao_expirada(mission: dict):
    try:
        started_at = datetime.fromisoformat(mission["startedAt"])
    except (KeyError, TypeError, ValueError):
        return False

    return datetime.now() - started_at > MISSION_VALIDATION_WINDOW


def registrar_feedback_totem(totem_id: str, status: str, message: str):
    feedback_totens[totem_id] = {
        "totemId": totem_id,
        "status": status,
        "message": message,
        "updatedAt": agora_iso(),
    }

    return feedback_totens[totem_id]


def registrar_atividade_no_mundo(user_id: str, data: str, health_bonus: int):
    mundo = garantir_mundo_usuario(user_id)

    mundo["data_missoes"] = data

    bonus_atual = int(mundo.get("bonus_saude", 0))
    mundo["bonus_saude"] = min(bonus_atual + max(health_bonus, 0), 20)

    if mundo.get("ultima_atividade") != data:
        mundo["streak_dias"] = int(mundo.get("streak_dias", 0)) + 1
        mundo["ultima_atividade"] = data

    return mundo


# =========================
# ROTAS GERAIS
# =========================

@app.get("/")
def health_check():
    return {"status": "API CarePlus funcionando"}


# =========================
# AUTH
# =========================

@app.post("/auth/register")
def register_user(payload: SignupRequest):
    try:
        user = service.register_user(payload)

        return {
            "message": "Conta criada com sucesso",
            "user": user,
        }

    except DuplicateResourceError as error:
        raise HTTPException(status_code=409, detail=error.message)

    except (ValueError, StorageError) as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.post("/auth/login")
def login_user(payload: LoginRequest):
    try:
        user = service.authenticate_user(payload)

        return {
            "message": "Login realizado com sucesso",
            "user": user,
        }

    except InvalidCredentialsError as error:
        raise HTTPException(status_code=401, detail=error.message)

    except (ValueError, StorageError) as error:
        raise HTTPException(status_code=400, detail=str(error))


# =========================
# ONBOARDING
# =========================

@app.post("/users/{user_id}/onboarding-complete")
def complete_user_onboarding(user_id: str, payload: CompleteOnboardingRequest):
    try:
        user = service.complete_onboarding(user_id, payload)

        return {
            "message": "Onboarding concluido com sucesso",
            "user": user,
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except UserNotFoundError as error:
        raise HTTPException(status_code=404, detail=error.message)

    except StorageError as error:
        raise HTTPException(status_code=400, detail=str(error))


# =========================
# PONTOS E MISSÕES CAREPLUS
# =========================

@app.get("/users/{user_id}/points")
def get_user_points(user_id: str):
    garantir_pontos_usuario(user_id)

    return {
        "user_id": user_id,
        "points": usuarios_pontos[user_id],
    }


@app.get("/totems")
def get_totems():
    return {
        "totems": [
            {
                "id": totem["id"],
                "name": totem["name"],
                "latitude": totem["latitude"],
                "longitude": totem["longitude"],
                "status": totem["status"],
                "missionType": totem["missionType"],
                "points": totem["points"],
                "stepGoal": totem["stepGoal"],
                "location": totem["location"],
            }
            for totem in totens
        ]
    }


@app.get("/users/{user_id}/missions/walking")
def get_walking_mission(user_id: str):
    return {
        "user_id": user_id,
        "mission": missoes_caminhada.get(user_id),
        "validations": historico_validacoes.get(user_id, []),
    }


@app.post("/missions/start")
def start_walking_mission(payload: StartWalkingMissionRequest):
    garantir_usuario_existe(payload.user_id)

    totem = encontrar_totem(payload.totem_id)

    if not totem:
        raise HTTPException(status_code=404, detail="Totem nao encontrado.")

    if totem["status"] != "online":
        raise HTTPException(status_code=409, detail="Este totem nao esta disponivel para novas missoes.")

    garantir_pontos_usuario(payload.user_id)
    garantir_mundo_usuario(payload.user_id)

    mission = montar_missao_caminhada(
        user_id=payload.user_id,
        totem=totem,
        initial_steps=payload.initial_steps,
    )

    missoes_caminhada[payload.user_id] = mission

    registrar_feedback_totem(
        totem_id=payload.totem_id,
        status="idle",
        message="Missao iniciada. Aguardando validacao NFC.",
    )

    return {
        "message": "Missao de caminhada iniciada.",
        "mission": mission,
    }


@app.post("/missions/sync-steps")
def sync_steps(payload: SyncStepsRequest):
    garantir_usuario_existe(payload.user_id)

    mission = missoes_caminhada.get(payload.user_id)

    if not mission or mission["id"] != payload.mission_id:
        raise HTTPException(status_code=404, detail="Missao ativa nao encontrada.")

    if mission["status"] == "concluida":
        raise HTTPException(status_code=409, detail="Esta missao ja foi validada.")

    mission["steps"] = max(payload.steps, 0)

    return {
        "message": "Passos sincronizados.",
        "mission": mission,
        "remainingSteps": max(mission["stepGoal"] - mission["steps"], 0),
    }


@app.post("/missions/cancel")
def cancel_walking_mission(payload: CancelMissionRequest):
    mission = missoes_caminhada.get(payload.user_id)

    if not mission or mission["id"] != payload.mission_id:
        raise HTTPException(status_code=404, detail="Missao ativa nao encontrada.")

    mission["status"] = "cancelada"
    registrar_feedback_totem(
        mission["totemId"],
        "idle",
        "Missao cancelada pelo usuario.",
    )

    return {
        "message": "Missao cancelada.",
        "mission": mission,
    }


@app.post("/missions/validate-nfc")
def validate_nfc(payload: ValidateNfcRequest):
    garantir_usuario_existe(payload.user_id)

    mission = missoes_caminhada.get(payload.user_id)
    totem = encontrar_totem(payload.totem_id)

    if not mission or mission["id"] != payload.mission_id:
        raise HTTPException(status_code=404, detail="Missao ativa nao encontrada.")

    if not totem:
        raise HTTPException(status_code=404, detail="Totem nao encontrado.")

    if mission["status"] == "concluida":
        registrar_feedback_totem(payload.totem_id, "error", "Validacao repetida.")
        raise HTTPException(status_code=409, detail="Esta missao ja foi validada.")

    if missao_expirada(mission):
        registrar_feedback_totem(payload.totem_id, "error", "Tempo de validacao expirado.")
        raise HTTPException(status_code=400, detail="O tempo para validar esta missao expirou.")

    if mission["totemId"] != payload.totem_id:
        registrar_feedback_totem(payload.totem_id, "error", "Totem incorreto para esta missao.")
        raise HTTPException(status_code=400, detail="Este nao e o totem correto da missao.")

    mission["steps"] = max(payload.steps, mission.get("steps", 0))

    if mission["steps"] < mission["stepGoal"]:
        remaining_steps = mission["stepGoal"] - mission["steps"]
        registrar_feedback_totem(
            payload.totem_id,
            "error",
            f"Ainda faltam {remaining_steps} passos.",
        )
        raise HTTPException(
            status_code=400,
            detail=f"Voce ainda precisa caminhar mais {remaining_steps} passos.",
        )

    if payload.nfc_token and payload.nfc_token != totem["nfcToken"]:
        registrar_feedback_totem(payload.totem_id, "error", "Token NFC invalido.")
        raise HTTPException(status_code=400, detail="NFC invalido para este totem.")

    garantir_pontos_usuario(payload.user_id)
    mundo = garantir_mundo_usuario(payload.user_id)

    mission["status"] = "concluida"
    mission["validatedAt"] = agora_iso()
    mission["validationMethod"] = payload.validation_method

    usuarios_pontos[payload.user_id] += mission["points"]

    hoje = get_today_key()
    mundo = registrar_atividade_no_mundo(
        user_id=payload.user_id,
        data=hoje,
        health_bonus=4,
    )

    completed_today = mundo.get("missoes_concluidas_hoje", [])
    if mission["id"] not in completed_today:
        completed_today.append(mission["id"])
    mundo["missoes_concluidas_hoje"] = completed_today

    validation = {
        "userId": payload.user_id,
        "missionId": payload.mission_id,
        "totemId": payload.totem_id,
        "steps": mission["steps"],
        "timestamp": payload.timestamp or mission["validatedAt"],
        "validationMethod": payload.validation_method,
        "points": mission["points"],
    }

    historico_validacoes.setdefault(payload.user_id, []).insert(0, validation)

    feedback = registrar_feedback_totem(
        payload.totem_id,
        "success",
        "Missao validada. Acender LED azul e tocar sucesso.",
    )

    return {
        "message": "Missao validada com sucesso.",
        "mission": mission,
        "validation": validation,
        "points": usuarios_pontos[payload.user_id],
        "mundo": mundo,
        "totemFeedback": feedback,
    }


@app.post("/iot/totem-feedback")
def set_totem_feedback(payload: TotemFeedbackRequest):
    totem = encontrar_totem(payload.totem_id)

    if not totem:
        raise HTTPException(status_code=404, detail="Totem nao encontrado.")

    feedback = registrar_feedback_totem(
        payload.totem_id,
        payload.status,
        payload.message or "Feedback atualizado.",
    )

    return {"feedback": feedback}


@app.get("/iot/totem-feedback/{totem_id}")
def get_totem_feedback(totem_id: str):
    if not encontrar_totem(totem_id):
        raise HTTPException(status_code=404, detail="Totem nao encontrado.")

    return {
        "feedback": feedback_totens.get(
            totem_id,
            {
                "totemId": totem_id,
                "status": "idle",
                "message": "Aguardando evento.",
                "updatedAt": agora_iso(),
            },
        )
    }


@app.get("/iot/totem-status/{totem_id}")
def get_totem_status(totem_id: str):
    if not encontrar_totem(totem_id):
        raise HTTPException(status_code=404, detail="Totem nao encontrado.")

    feedback = feedback_totens.get(
        totem_id,
        {
            "totemId": totem_id,
            "status": "idle",
            "message": "Aguardando evento.",
            "updatedAt": agora_iso(),
        },
    )

    return {
        "totemId": totem_id,
        "status": feedback["status"],
        "message": feedback["message"],
        "updatedAt": feedback["updatedAt"],
    }


@app.post("/iot/nfc-read")
def receive_iot_nfc_read(payload: IoTNfcReadRequest):
    totem = encontrar_totem(payload.totem_id)

    if not totem:
        raise HTTPException(status_code=404, detail="Totem nao encontrado.")

    matching_mission = None
    for mission in missoes_caminhada.values():
        if mission["totemId"] == payload.totem_id and mission["status"] == "em_andamento":
            matching_mission = mission
            break

    if not matching_mission:
        feedback = registrar_feedback_totem(
            payload.totem_id,
            "error",
            "Nenhuma missao ativa aguardando este totem.",
        )
        return {"accepted": False, "feedback": feedback}

    feedback = registrar_feedback_totem(
        payload.totem_id,
        "validating",
        f"NFC {payload.nfc_id} lido. Validacao pendente no app/backend.",
    )

    return {
        "accepted": True,
        "missionId": matching_mission["id"],
        "feedback": feedback,
    }


@app.get("/users/{user_id}/mission")
def get_user_mission(user_id: str):
    if user_id not in usuarios_missoes:
        usuarios_missoes[user_id] = {
            "title": "Coletar Token CarePlus",
            "description": "Abra a missão e confirme sua presença no ponto CarePlus.",
            "status": "nao_iniciada",
            "reward_points": 50,
            "device_id": None,
        }

    return {
        "user_id": user_id,
        "mission": usuarios_missoes[user_id],
    }


@app.post("/missions/start-collection")
def start_collection(payload: StartCollectionRequest):
    user_id = payload.user_id
    device_id = payload.device_id

    coletas_pendentes[device_id] = {
        "user_id": user_id,
        "status": "aguardando_totem",
    }

    usuarios_missoes[user_id] = {
        "title": "Coletar Token CarePlus",
        "description": "Aperte o botão no totem para confirmar a coleta do token.",
        "status": "aguardando_totem",
        "reward_points": 50,
        "device_id": device_id,
    }

    garantir_pontos_usuario(user_id)
    garantir_mundo_usuario(user_id)

    return {
        "message": "Coleta iniciada. Aguardando confirmação do totem.",
        "user_id": user_id,
        "device_id": device_id,
        "status": "aguardando_totem",
        "pending_collections": coletas_pendentes,
    }


@app.post("/iot/token-collected")
def token_collected(payload: IoTTokenCollectedRequest):
    device_id = payload.device_id

    if device_id not in coletas_pendentes:
        raise HTTPException(
            status_code=404,
            detail="Nenhum usuário aguardando coleta neste totem."
        )

    user_id = coletas_pendentes[device_id]["user_id"]

    garantir_pontos_usuario(user_id)
    garantir_mundo_usuario(user_id)

    usuarios_pontos[user_id] += payload.points

    usuarios_missoes[user_id] = {
        "title": "Coletar Token CarePlus",
        "description": "Token coletado com sucesso.",
        "status": "concluida",
        "reward_points": payload.points,
        "device_id": device_id,
    }

    hoje = get_today_key()
    mundo = registrar_atividade_no_mundo(
        user_id=user_id,
        data=hoje,
        health_bonus=3,
    )

    if mundo.get("data_missoes") != hoje:
        mundo["data_missoes"] = hoje
        mundo["missoes_concluidas_hoje"] = []

    missoes_concluidas = mundo.get("missoes_concluidas_hoje", [])

    if "token_careplus" not in missoes_concluidas:
        missoes_concluidas.append("token_careplus")

    mundo["missoes_concluidas_hoje"] = missoes_concluidas

    del coletas_pendentes[device_id]

    return {
        "message": "Token coletado com sucesso",
        "user_id": user_id,
        "device_id": device_id,
        "points_added": payload.points,
        "total_points": usuarios_pontos[user_id],
        "mission": usuarios_missoes[user_id],
        "mundo": mundo,
    }


@app.get("/missions/pending")
def get_pending_collections():
    return {
        "pending_collections": coletas_pendentes
    }


@app.post("/users/{user_id}/mission/reset")
def reset_user_mission(user_id: str):
    usuarios_pontos[user_id] = 0

    usuarios_missoes[user_id] = {
        "title": "Coletar Token CarePlus",
        "description": "Abra a missão e confirme sua presença no ponto CarePlus.",
        "status": "nao_iniciada",
        "reward_points": 50,
        "device_id": None,
    }

    usuarios_mundos[user_id] = criar_mundo_padrao()

    usuarios_missoes_diarias[user_id] = {
        "date": get_today_key(),
        "completed": [],
    }

    devices_to_remove = []

    for device_id, collection in coletas_pendentes.items():
        if collection["user_id"] == user_id:
            devices_to_remove.append(device_id)

    for device_id in devices_to_remove:
        del coletas_pendentes[device_id]

    return {
        "message": "Missão resetada com sucesso",
        "user_id": user_id,
        "points": usuarios_pontos[user_id],
        "mission": usuarios_missoes[user_id],
        "mundo": usuarios_mundos[user_id],
        "pending_collections": coletas_pendentes,
    }


# =========================
# MUNDO IDEAL
# =========================

@app.get("/users/{user_id}/mundo")
def get_user_mundo(user_id: str):
    mundo = garantir_mundo_usuario(user_id)

    return {
        "user_id": user_id,
        "mundo": mundo,
    }


@app.patch("/users/{user_id}/mundo")
def update_user_mundo(user_id: str, payload: MundoProgressRequest):
    mundo = garantir_mundo_usuario(user_id)

    dados_recebidos = payload.model_dump(exclude_none=True)

    mundo.update(dados_recebidos)

    return {
        "message": "Progresso do mundo atualizado com sucesso",
        "user_id": user_id,
        "mundo": mundo,
    }


# =========================
# MISSÕES DIÁRIAS
# =========================

@app.post("/users/{user_id}/missions/daily")
def complete_daily_mission(user_id: str, payload: CompleteDailyMissionRequest):
    garantir_pontos_usuario(user_id)
    mundo = garantir_mundo_usuario(user_id)

    if user_id not in usuarios_missoes_diarias:
        usuarios_missoes_diarias[user_id] = {
            "date": payload.date,
            "completed": [],
        }

    if usuarios_missoes_diarias[user_id]["date"] != payload.date:
        usuarios_missoes_diarias[user_id] = {
            "date": payload.date,
            "completed": [],
        }

        mundo["data_missoes"] = payload.date
        mundo["missoes_concluidas_hoje"] = []

    missoes_concluidas = usuarios_missoes_diarias[user_id]["completed"]

    if payload.mission_id in missoes_concluidas:
        raise HTTPException(
            status_code=409,
            detail="Esta missão já foi concluída hoje."
        )

    missoes_concluidas.append(payload.mission_id)

    usuarios_pontos[user_id] += max(payload.points, 0)

    mundo["data_missoes"] = payload.date
    mundo["missoes_concluidas_hoje"] = missoes_concluidas

    mundo = registrar_atividade_no_mundo(
        user_id=user_id,
        data=payload.date,
        health_bonus=payload.health_bonus,
    )

    return {
        "message": "Missão diária concluída com sucesso",
        "user_id": user_id,
        "points": usuarios_pontos[user_id],
        "mission_completed": {
            "id": payload.mission_id,
            "title": payload.title,
            "points": payload.points,
            "health_bonus": payload.health_bonus,
        },
        "mundo": mundo,
        "daily_missions": usuarios_missoes_diarias[user_id],
    }
