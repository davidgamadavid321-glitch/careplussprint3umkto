#include <HTTPClient.h>
#include <WiFi.h>

const char* ssid = "SUA_REDE";
const char* password = "SUA_SENHA";
const char* backendUrl = "http://192.168.0.10:8000/iot/totem-status/totem001";

const int ledSuccess = 18;
const int ledError = 19;
const int buzzer = 23;

String lastStatus = "";

void setFeedbackLights(bool successOn, bool errorOn) {
  digitalWrite(ledSuccess, successOn ? HIGH : LOW);
  digitalWrite(ledError, errorOn ? HIGH : LOW);
}

void beepSuccess() {
  tone(buzzer, 1200, 160);
  delay(200);
  tone(buzzer, 1600, 180);
}

void beepError() {
  tone(buzzer, 300, 450);
}

void applyStatus(String status) {
  if (status == "success") {
    setFeedbackLights(true, false);
    beepSuccess();
    return;
  }

  if (status == "error") {
    setFeedbackLights(false, true);
    beepError();
    return;
  }

  if (status == "validating") {
    setFeedbackLights(true, true);
    tone(buzzer, 900, 80);
    return;
  }

  setFeedbackLights(false, false);
}

String parseStatus(String payload) {
  if (payload.indexOf("\"status\":\"success\"") >= 0) return "success";
  if (payload.indexOf("\"status\":\"error\"") >= 0) return "error";
  if (payload.indexOf("\"status\":\"validating\"") >= 0) return "validating";
  return "idle";
}

void connectWiFi() {
  WiFi.begin(ssid, password);
  Serial.print("Conectando ao Wi-Fi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.print("Wi-Fi conectado. IP: ");
  Serial.println(WiFi.localIP());
}

void setup() {
  Serial.begin(115200);
  pinMode(ledSuccess, OUTPUT);
  pinMode(ledError, OUTPUT);
  pinMode(buzzer, OUTPUT);
  setFeedbackLights(false, false);
  connectWiFi();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    setFeedbackLights(false, true);
    connectWiFi();
    delay(1000);
    return;
  }

  HTTPClient http;
  http.begin(backendUrl);
  int statusCode = http.GET();

  if (statusCode == 200) {
    String payload = http.getString();
    String status = parseStatus(payload);

    if (status != lastStatus) {
      Serial.print("Status do totem: ");
      Serial.println(status);
      applyStatus(status);
      lastStatus = status;
    }
  } else {
    Serial.print("Falha HTTP: ");
    Serial.println(statusCode);
    applyStatus("error");
    lastStatus = "http_error";
  }

  http.end();
  delay(1500);
}
