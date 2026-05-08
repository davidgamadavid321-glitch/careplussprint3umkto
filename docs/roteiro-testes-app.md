# Roteiro de Testes do App CarePlus

## Preparacao

- Instale o APK novo no celular:

```text
http://172.22.0.22:8080/app-debug.apk
```

- Use o usuario de teste:

```text
E-mail: Pedro@gmail.com
Senha: Pedro1234
```

- Em cada evidencia ou print, use o nome da tela indicado em cada teste.
- Ambiente do teste: `App Android`.
- API deste build:

```text
https://careplus-sprint3-umkto.onrender.com
```

## Teste 1: Abrir o App

**Nome da tela:** `Home`

1. Abrir o app instalado.
2. Confirmar que aparece a tela inicial da CarePlus.
3. Verificar se logo, menu e banner carregam.

**Resultado esperado:** app abre sem tela branca e sem erro de conexao.

## Teste 2: Login

**Nome da tela:** `Login`

1. Ir para a tela de login.
2. Preencher:

```text
E-mail: Pedro@gmail.com
Senha: Pedro1234
```

3. Tocar em entrar.

**Resultado esperado:** login feito com sucesso e redirecionamento para a area principal, sem `failed to fetch`.

## Teste 3: Missoes

**Nome da tela:** `Missoes`

1. Depois do login, abrir `Missoes`.
2. Confirmar que aparecem:
   - `Missoes do dia`
   - `Missoes do mes`
   - `Seus pontos`
   - `Missao ativa no totem`
3. Tocar em uma missao simples, como `Tomar 2,5 L de agua`, se o botao estiver disponivel.

**Resultado esperado:** tela carrega dados do usuario e permite interagir com missoes.

## Teste 4: Mundo Ideal

**Nome da tela:** `Mundo Ideal de Saude`

1. Abrir a aba/tela `Mundo`.
2. Confirmar que aparece o titulo `Construa seu Mundo Ideal de Saude`.
3. Verificar se aparecem progresso, barra de saude ou informacoes do mundo.

**Resultado esperado:** tela abre com dados do usuario logado.

## Teste 5: Mapa dos Totens

**Nome da tela:** `Mapa dos totens`

1. Na tela de Missoes, tocar em `Mapa`.
2. Confirmar que a tela `Mapa dos totens` abre.
3. Verificar se aparecem totens como `Totem Parque Central` ou outros pontos.

**Resultado esperado:** mapa/lista de totens carrega sem erro.

## Teste 5.1: Tag NFC abre o app

**Nome da tela:** `Missoes`

Configure a tag no NFC Tools como **URL / URI** com este valor:

```text
careplus://mission?totemId=totem001&token=CP-TOTEM-001
```

1. Fechar totalmente o app CarePlus.
2. Encostar o celular na tag NFC.
3. Se o Android perguntar qual app abrir, escolher `CarePlusSmartToken`.
4. Confirmar que o app abre na tela `Missoes`.

**Resultado esperado:** a tag abre o app, nao o Chrome, e direciona para `Missoes`.

## Teste 6: Cadastro Novo

**Nome da tela:** `Cadastro`

1. Sair da conta ou reinstalar/limpar dados do app.
2. Ir para `Cadastro`.
3. Criar um usuario novo com e-mail diferente.
4. Concluir cadastro.

**Resultado esperado:** conta criada e app segue para onboarding ou proxima etapa.

## Teste 7: Onboarding

**Nome da tela:** `Onboarding`

1. Apos cadastro novo, avancar pelas etapas:
   - `Permissoes e ajustes iniciais`
   - `Preferencias de cuidado`
   - `Confirmacao final`
2. Selecionar opcoes quando solicitado.
3. Finalizar.

**Resultado esperado:** onboarding conclui e usuario entra no fluxo principal.

## Teste 8: Planos

**Nome da tela:** `Planos`

1. Durante onboarding ou pela navegacao, abrir `Planos`.
2. Escolher um plano, por exemplo `Essencial`.
3. Confirmar o plano.

**Resultado esperado:** plano fica selecionado e salvo no usuario.

## Modelo para Registro de Erro

Se aparecer erro, anote:

```text
Tela:
Acao feita:
Mensagem exibida:
Horario:
```

## Checklist Final

- [ ] Home abriu sem tela branca.
- [ ] Login funcionou com `Pedro@gmail.com`.
- [ ] Missoes carregaram.
- [ ] Mundo Ideal abriu.
- [ ] Mapa dos totens abriu.
- [ ] Cadastro novo funcionou.
- [ ] Onboarding concluiu.
- [ ] Plano foi selecionado e salvo.
