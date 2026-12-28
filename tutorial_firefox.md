# Acesso à porta serial USB no Mozilla Firefox

## Problema e causa

A plataforma **BIPES-BitDogLab** utiliza a **Web Serial API** do navegador para se comunicar diretamente com a placa BitDogLab via porta USB. Em navegadores baseados em Chromium (Google Chrome, Microsoft Edge, Opera e Brave), essa API vem habilitada por padrão em computadores desktop.

No **Mozilla Firefox**, porém, ao tentar conectar a placa pela primeira vez, a interface pode exibir o aviso de que a *WebSerial API* não está disponível. Isso ocorre por uma decisão deliberada de segurança da Mozilla: dispositivos conectados por porta serial (como microcontroladores e impressoras 3D) expõem operações de baixo nível sem autenticação própria. Por esse motivo, mesmo após a introdução do suporte nativo no Firefox Desktop, a preferência `dom.webserial.enabled` pode permanecer desativada (`false`) por padrão, e a liberação de acesso ocorre por meio de um mecanismo de segurança controlado por site (*Add-On Gated*), no qual o próprio navegador cria uma extensão de permissão exclusiva para o domínio autorizado ([Referência: Mozilla Standards Positions #336](https://github.com/mozilla/standards-positions/issues/336)).

Este tutorial mostra como habilitar a Web Serial API no Firefox (testado na versão **162.0.2 — 64 bits**) e autorizar a conexão com a BitDogLab.

> **Alternativa rápida:** se você estiver em um computador escolar com restrições ou preferir não alterar configurações avançadas, também é possível utilizar o BIPES-BitDogLab diretamente em navegadores baseados em Chromium (Chrome, Edge, Brave ou Opera), onde a Web Serial API funciona nativamente sem configuração prévia.

## Passo a passo

### 1. Identifique o aviso de WebSerial indisponível

Ao tentar conectar a BitDogLab no Firefox sem a API habilitada, o terminal da interface exibe a mensagem:

> `WebSerial API não está disponível no seu navegador. Verifique se a opção WebSerial API está habilitada.`

![Aviso de WebSerial API indisponível no Firefox](images/firefox/01-erro-webserial-indisponivel.png)

### 2. Acesse as configurações avançadas (`about:config`)

1. Abra uma nova aba no Firefox.
2. Digite `about:config` na barra de endereços e pressione **Enter**.
3. Caso apareça o aviso de cautela (*"Aceitar o risco e continuar"*), clique para prosseguir.
4. No campo de busca, digite:

```text
dom.webserial.enabled
```

Você verá a preferência definida como **`false`**.

![Preferência dom.webserial.enabled desativada (false)](images/firefox/02-about-config-webserial-false.png)

### 3. Altere `dom.webserial.enabled` para `true`

Clique no botão de alternância (`⇄`) à direita da linha (ou dê um duplo clique sobre o valor `false`) para alterar a preferência para **`true`**.

![Preferência dom.webserial.enabled ativada (true)](images/firefox/03-about-config-webserial-true.png)

Em seguida, volte à aba do **BIPES-BitDogLab** e **recarregue a página** (`F5`).

### 4. Autorize a instalação da permissão de acesso serial

Ao clicar novamente no botão de conectar a placa, o Firefox exibirá um aviso informando que o site está solicitando acesso aos dispositivos seriais e que esse acesso é disponibilizado pela instalação de uma extensão de permissão do próprio navegador.

Clique em **Avançar para a instalação (C)**.

![Aviso inicial de solicitação de acesso a dispositivos seriais](images/firefox/04-avancar-instalacao-extensao.png)

### 5. Confirme a extensão de permissão para o domínio

Na janela seguinte, o Firefox informa explicitamente que a extensão concede acesso aos dispositivos seriais apenas ao domínio `bitdoglab-blocos.github.io`, permitindo que você escolha quais portas podem ser acessadas.

Clique em **Adicionar**.

![Confirmação da extensão de permissão para o domínio](images/firefox/05-adicionar-permissao-site.png)

### 6. Selecione a porta serial da BitDogLab e clique em Permitir

Por fim, o navegador abrirá o seletor de portas seriais. Escolha a porta correspondente à placa — na imagem, **`Board CDC (COM4)`** (no Linux costuma aparecer como `ttyACM0` ou `ttyUSB0`) — e clique em **Permitir**.

![Seleção da porta serial Board CDC e botão Permitir](images/firefox/06-permitir-porta-serial.png)

A partir desse momento, a comunicação serial fica estabelecida e você já pode executar programas em blocos e gravar o `main.py` na BitDogLab normalmente pelo Firefox.

## Se ainda não conectar

- **No Linux:** além das etapas acima no Firefox, confirme que seu usuário pertence ao grupo da porta serial (`dialout`). Veja o passo a passo completo em [tutorial_linux.md](tutorial_linux.md).
- **Recarregue a aba:** após mudar `dom.webserial.enabled` para `true`, é necessário recarregar a página do BIPES-BitDogLab (ou reiniciar o Firefox).
- **Verifique a versão do Firefox:** o suporte nativo à Web Serial API requer versões recentes do Firefox Desktop (v151 ou superior). Em versões mais antigas (como distribuições com *Firefox ESR*), atualize o navegador ou utilize Chrome, Edge, Brave ou Opera.
- **Porta ocupada:** feche outros programas que possam estar usando a placa (como Thonny ou monitores seriais) antes de tentar conectar novamente.
