# BIPES-BitDogLab Offline (Windows, Linux e Android)

Versão **100% offline e portátil** da plataforma **BIPES-BitDogLab**, pensada para escolas públicas, laboratórios sem acesso à internet e ambientes sem computadores (via celular/tablet Android).

- **Sem instalação** e **sem senha de administrador** (`sudo`/UAC);
- **Arquivo único portátil** (cabe em qualquer pendrive ou na Área de Trabalho);
- **Zero extração no disco** — todos os arquivos da plataforma são servidos direto da memória RAM em `http://127.0.0.1:<porta>/src/pages/`;
- **Web Serial API liberada nativamente** (pois `127.0.0.1` é contexto seguro pela especificação W3C), com todos os blocos, geradores e exemplos inclusos.

---

## Download pronto (GitHub Releases)

Baixe o arquivo correspondente ao seu sistema operacional na aba [**Releases**](https://github.com/BitDogLab-Blocos/BIPES-BITDOGLAB/releases):

| Sistema Operacional | Arquivo único | Tamanho aprox. | Requisitos |
|---|---|---:|---|
| **Windows 10 / 11** | `BIPES-BitDogLab-Offline.exe` | ~77,6 MB | Nenhum (.NET já vem no Windows) |
| **Linux** (Ubuntu, Zorin, Fedora, Debian) | `BIPES-BitDogLab-Offline.pyz` | ~77,6 MB | `python3` (já vem de fábrica no Linux) |
| **Android (Mobile)** | `BitDogLab-Offline.apk` | ~45,1 MB | Android 8.0+, adaptador OTG/USB-C e cabo de dados |

---

## Como usar no Windows (`BIPES-BitDogLab-Offline.exe`)

1. Copie **`BIPES-BitDogLab-Offline.exe`** para um pendrive ou para a Área de Trabalho do computador.
2. Dê **2 cliques** no arquivo `BIPES-BitDogLab-Offline.exe`.
   - Na primeira vez, o Windows SmartScreen pode exibir um aviso por ser um executável *open-source* sem certificado comercial. Basta clicar em **Mais informações** e depois em **Executar assim mesmo** (não precisa de senha de administrador):

   | Passo 1 — Clique em **Mais informações** | Passo 2 — Clique em **Executar assim mesmo** |
   | :---: | :---: |
   | ![SmartScreen passo 1](images/smartscreen-1-mais-informacoes.png) | ![SmartScreen passo 2](images/smartscreen-2-executar-assim-mesmo.png) |
3. Uma janela preta de status abrirá informando o endereço local (`http://127.0.0.1:<porta>/src/pages/`) e o navegador padrão abrirá automaticamente já na interface do BIPES-BitDogLab.
4. Conecte a **BitDogLab** na porta USB, clique em **Conectar** na interface e programe normalmente — **100% sem internet**.
5. Mantenha a janela preta aberta enquanto usa a plataforma. Ao terminar, basta fechá-la (ou pressionar `Ctrl + C`).

---

## Como usar no Linux (`BIPES-BitDogLab-Offline.pyz`)

1. Copie **`BIPES-BitDogLab-Offline.pyz`** para uma pasta no computador (ou deixe no pendrive).
2. Abra o terminal nessa pasta (clique com o botão direito → **Open in Terminal**) e execute:
   ```bash
   python3 BIPES-BitDogLab-Offline.pyz
   ```

   | Passo 1 — Clique direito → **Open in Terminal** | Passo 2 — Execute `python3 BIPES-BitDogLab-Offline.pyz` |
   | :---: | :---: |
   | ![Linux passo 1](images/linux-1-abrir-terminal.png) | ![Linux passo 2](images/linux-2-executar-pyz.png) |

   - *(Opcional: em discos formatados em Linux, você pode rodar `chmod +x BIPES-BitDogLab-Offline.pyz` uma vez e abrir com 2 cliques. Em pendrives FAT32, use o comando `python3` acima.)*
3. O navegador padrão abrirá automaticamente em `http://127.0.0.1:<porta>/src/pages/`.
4. Caso seja a primeira vez usando porta serial no Linux, siga o guia [tutorial_linux.md](../tutorial_linux.md) para permissão do grupo `dialout` (e [tutorial_firefox.md](../tutorial_firefox.md) se usar Firefox).

---

## Como usar no Android — Versão Mobile (`BitDogLab-Offline.apk`)

Para escolas ou oficinas **sem computadores**, o aplicativo **`BitDogLab-Offline.apk`** empacota exatamente a mesma interface web, blocos e exemplos para rodar **100% offline** em smartphones e tablets Android (8.0+), conectando-se à BitDogLab via **USB Host / OTG (CDC/ACM)** sem *root* e sem internet:

1. Baixe **`BitDogLab-Offline.apk`** (~45,1 MB) na aba [**Releases**](https://github.com/BitDogLab-Blocos/BIPES-BITDOGLAB/releases) e instale no dispositivo Android *(habilite "Fontes desconhecidas" se solicitado)*;
2. Conecte a BitDogLab ao celular/tablet usando um **adaptador OTG / USB-C** e um **cabo USB de dados**;
3. Abra o app **BitDogLab**, aceite a permissão USB do Android e programe normalmente (executar no REPL ou salvar `main.py`).

<p align="center">
  <img src="../src/mobile/docs/images/android-workspace.png" alt="Interface móvel BitDogLab no Android" width="260">
</p>

Mais detalhes técnicos do app Android em [src/mobile/README.md](../src/mobile/README.md).

---

## Como gerar os executáveis novamente (para desenvolvedores)

Sempre que atualizar o código no repositório e quiser gerar uma nova versão offline, basta rodar no PowerShell (Windows 10/11) a partir da raiz do projeto:

```powershell
.\offline\build_offline.ps1
```

O script gera automaticamente na pasta `offline/dist/` (ignorada pelo Git):
- `site.zip` — pacote estático a partir do `HEAD` comitado (excluindo `hardware/`, `docs/`, `src/mobile/`, `.github/`, `images/readme/` e `images/releases/`);
- `BIPES-BitDogLab-Offline.exe` — compilado com o `csc.exe` nativo do Windows embutindo `site.zip` via `/resource:`;
- `BIPES-BitDogLab-Offline.pyz` — pacote único Python (`zipapp`) pronto para Linux.

Depois, basta subir os dois arquivos gerados em `offline/dist/` como *assets* de uma nova **Release** no GitHub.
