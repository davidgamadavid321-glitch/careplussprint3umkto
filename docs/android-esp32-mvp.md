# Care Plus Smart Token Android + ESP32 MVP

Para a lista de compra e montagem fisica de um primeiro totem, veja:

- `docs/lista-compra-totem-mvp.md`

O sketch pronto para o primeiro ESP32 esta em:

- `iot/totem001_esp32/totem001_esp32.ino`

## App Android

O frontend React/Vite agora esta preparado para rodar como app Android com Capacitor.

Comandos principais:

```bash
cd frontend
npm install
npm run build
npx cap sync android
npx cap open android
```

Para compilar pelo terminal, instale o JDK e configure `JAVA_HOME`, depois rode:

```bash
cd frontend/android
./gradlew assembleDebug
```

No emulador Android, o app usa `http://10.0.2.2:8000` como backend padrao. Em celular fisico, crie `frontend/.env` baseado em `frontend/.env.example` e use o IP da maquina que esta rodando FastAPI, por exemplo:

```env
VITE_API_BASE_URL=http://192.168.0.10:8000
```

Depois rode `npm run build` e `npx cap sync android` novamente.

## Backend

Execute o backend aceitando conexoes da rede:

```bash
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

Endpoints usados pelo fluxo:

- `GET /totems`
- `POST /missions/start`
- `POST /missions/sync-steps`
- `POST /missions/validate-nfc`
- `GET /iot/totem-status/{totemId}`
- `POST /iot/token-collected`

## NFC

Grave uma tag NFC NDEF com um destes formatos:

```text
totem001
```

ou:

```text
careplus://validate?totemId=totem001&token=CP-TOTEM-001
```

O celular Android le a tag e envia `user_id`, `mission_id`, `totem_id`, `nfc_token`, `steps` e `timestamp` ao backend.

## ESP32

O ESP32 nao le NFC neste MVP. Ele apenas consulta o backend e mostra feedback fisico.

Sketch base:

```cpp
#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "SUA_REDE";
const char* password = "SUA_SENHA";
const char* backendUrl = "http://192.168.0.10:8000/iot/totem-status/totem001";

const int ledSuccess = 18;
const int ledError = 19;
const int buzzer = 23;

String lastStatus = "idle";

void beepSuccess() {
  tone(buzzer, 1200, 160);
  delay(200);
  tone(buzzer, 1600, 180);
}

void beepError() {
  tone(buzzer, 300, 450);
}

void setup() {
  Serial.begin(115200);
  pinMode(ledSuccess, OUTPUT);
  pinMode(ledError, OUTPUT);
  pinMode(buzzer, OUTPUT);

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    return;
  }

  HTTPClient http;
  http.begin(backendUrl);
  int statusCode = http.GET();

  if (statusCode == 200) {
    String payload = http.getString();
    String status = "idle";

    if (payload.indexOf("\"status\":\"success\"") >= 0) status = "success";
    if (payload.indexOf("\"status\":\"error\"") >= 0) status = "error";

    if (status != lastStatus) {
      digitalWrite(ledSuccess, status == "success" ? HIGH : LOW);
      digitalWrite(ledError, status == "error" ? HIGH : LOW);

      if (status == "success") beepSuccess();
      if (status == "error") beepError();

      lastStatus = status;
    }
  }

  http.end();
  delay(1500);
}
```
