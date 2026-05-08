# Lista de compra para 1 Totem CarePlus MVP

## Resumo

No projeto atual, o totem e um ponto fisico de validacao para missoes de caminhada. Ele nao e um quiosque completo com tela.

O app Android le a tag NFC, conta passos e chama o backend. O ESP32 apenas consulta o backend por Wi-Fi e mostra feedback fisico com LED e buzzer.

Referencias do proprio projeto:

- `docs/android-esp32-mvp.md`
- `iot/totem001_esp32/totem001_esp32.ino`
- `backend/main.py`
- `frontend/src/features/missions/pages/MissionsPage.jsx`
- `frontend/android/app/src/main/java/com/careplus/smarttoken/CarePlusNativePlugin.java`

## Compra minima

| Item | Quantidade | Para que serve | Observacao |
| --- | ---: | --- | --- |
| ESP32 DevKit ou ESP32-WROOM-32 | 1 | Controlar Wi-Fi, LEDs e buzzer do totem | Exemplo de mercado: por volta de R$50 |
| Etiquetas NFC NTAG213 13,56 MHz regravaveis | 1 pacote | Tag fisica que o celular Android le para validar a presenca | Compre pelo menos 10; 20 ou 50 e melhor para testes |
| Celular Android com NFC e sensor de passos | 1 | Rodar o app, contar passos e ler a tag NFC | Pode ser um aparelho ja disponivel |
| LEDs de cores diferentes | 2 | Feedback visual de sucesso e erro | Sugestao: verde/azul para sucesso e vermelho para erro |
| Resistores para LED | 2 | Proteger os LEDs | Use 220 ohms ou 330 ohms |
| Buzzer ativo 5V | 1 | Feedback sonoro | O sketch base usa o pino 23 |
| Jumpers | 1 kit | Ligacoes entre ESP32, LEDs, resistores e buzzer | Tenha jumpers macho-macho e, se possivel, macho-femea |
| Protoboard ou placa ilhada | 1 | Montagem do circuito | Protoboard para prototipo; placa ilhada soldada para apresentacao |
| Cabo USB compativel com o ESP32 | 1 | Alimentar e programar o ESP32 | Pode ser micro USB ou USB-C, conforme a placa comprada |
| Fonte USB 5V 1A ou 2A | 1 | Alimentar o totem | Uma fonte de celular confiavel costuma bastar |
| Caixa para montagem | 1 | Dar formato fisico ao totem | Caixa plastica de projeto, Patola, acrilico, MDF ou impressao 3D |
| Adesivo/placa visual | 1 | Orientar o usuario | Texto sugerido: "Aproxime o celular aqui para validar a missao CarePlus" |

## NFC para o totem001

Grave uma tag NFC NDEF com um destes formatos:

```text
totem001
```

ou:

```text
careplus://validate?totemId=totem001&token=CP-TOTEM-001
```

Use o segundo formato quando quiser validar tambem o token esperado pelo backend.

## Ligacao sugerida do ESP32

O sketch pronto em `iot/totem001_esp32/totem001_esp32.ino` usa estes pinos:

| Componente | Pino no ESP32 |
| --- | --- |
| LED de sucesso | GPIO 18 |
| LED de erro | GPIO 19 |
| Buzzer | GPIO 23 |

Ligacao recomendada:

- LED de sucesso: GPIO 18 -> resistor 220/330 ohms -> anodo do LED; catodo no GND.
- LED de erro: GPIO 19 -> resistor 220/330 ohms -> anodo do LED; catodo no GND.
- Buzzer ativo: positivo no GPIO 23; negativo no GND.
- ESP32 alimentado por USB 5V.

## O que nao comprar agora

- Leitor NFC PN532 para o ESP32.
  - Neste MVP, quem le NFC e o celular Android.
- Impressora.
- Leitor de QR Code.
- Camera.
- Leitor de cartao.
- Tela touch.
- Terminal de pagamento.
- Totem de autoatendimento completo com computador e monitor.

Esses itens so fazem sentido se o conceito mudar para um quiosque completo, diferente do fluxo implementado hoje.

## Orcamento estimado

Sem comprar celular Android:

```text
R$150 a R$300
```

Com celular Android:

```text
R$150 a R$300 + valor do aparelho Android com NFC e sensor de passos
```

O requisito principal do celular e ter NFC ativo e sensor de passos compativel com Android.

## Checklist de montagem

1. Comprar os componentes da lista minima.
2. Gravar uma etiqueta NFC como `totem001` ou com a URL `careplus://validate?...`.
3. Montar LEDs, resistores e buzzer no ESP32.
4. Abrir `iot/totem001_esp32/totem001_esp32.ino` na Arduino IDE.
5. Atualizar o `ssid`, `password` e `backendUrl` no sketch do ESP32.
6. Gravar o sketch no ESP32.
7. Rodar o backend aceitando conexoes da rede:

```bash
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

8. Configurar o app Android com o IP da maquina que roda o backend:

```env
VITE_API_BASE_URL=http://192.168.0.10:8000
```

9. Rebuildar e sincronizar o app Android:

```bash
cd frontend
npm run build
npx cap sync android
```

10. Iniciar uma missao para o `totem001` no app.
11. Caminhar ate cumprir a meta de passos.
12. Aproximar o celular da tag NFC para validar.
13. Conferir se o ESP32 muda o feedback para sucesso ou erro.
