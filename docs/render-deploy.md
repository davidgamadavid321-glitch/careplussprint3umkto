# Deploy do Backend no Render

Este projeto esta preparado para publicar o backend FastAPI no Render usando o arquivo `render.yaml` da raiz.

## Passos

1. Suba o repositorio para o GitHub.
2. No Render, escolha **New > Blueprint**.
3. Conecte este repositorio.
4. Confirme o servico `careplus-api`.
5. Aguarde o deploy finalizar.
6. Abra:

```text
https://careplus-api.onrender.com
```

Se aparecer `API CarePlus funcionando`, a API esta online.

## Se criar como Web Service manual

Use estes campos no Render:

```text
Runtime: Python
Build Command: pip install -r backend/requirements.txt
Start Command: cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT
```

O erro `Could not open requirements file: requirements.txt` acontece quando o Render
roda o build na raiz do repositorio. Neste projeto, o arquivo fica em
`backend/requirements.txt`.

O erro `Could not import module "main"` acontece quando o Render tenta iniciar a
API na raiz do repositorio. O comando acima entra na pasta `backend` antes de
rodar o Uvicorn.

## App Android

O build de producao do frontend usa:

```env
VITE_API_BASE_URL=https://careplus-api.onrender.com
```

Se o Render gerar outro nome de servico, atualize `frontend/.env.production`, rode:

```bash
cd frontend
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

Depois instale o APK atualizado no celular.

## Observacao

O armazenamento atual usa `backend/data/users.json`, suficiente para MVP. Para producao, substitua por PostgreSQL ou outro banco online.
