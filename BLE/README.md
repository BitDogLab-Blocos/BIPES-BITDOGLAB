# Boot Bluetooth (BLE) para BitDogLab

[English version](README.en.md)

Este diretório contém o arquivo `boot.py` responsável por habilitar o envio sem cabo via Bluetooth Low Energy (BLE) e exibir na tela OLED o identificador exclusivo de cada placa BitDogLab.

## Requisitos obrigatórios

- **Hardware:** BitDogLab equipada com **Raspberry Pi Pico W** (chip wireless **CYW43439**). A Raspberry Pi Pico comum (sem W) não possui rádio Bluetooth.
- **Firmware:** MicroPython oficial da **Raspberry Pi Pico W** (arquivo `.uf2` da variante **W**, versão estável com módulo `bluetooth`). O `.uf2` da Pico comum não inclui suporte a BLE.

## Instalação na placa

1. Instale o firmware `.uf2` do MicroPython para **Raspberry Pi Pico W** via modo BOOTSEL.
2. Copie o arquivo `boot.py` desta pasta para a raiz da memória da placa.
3. Desligue e religue a energia da placa (ou desconecte e reconecte o cabo USB).

## Como funciona

No MicroPython, o arquivo `boot.py` é executado automaticamente antes do `main.py` sempre que a placa é ligada:

1. O `boot.py` detecta automaticamente o barramento I2C do display OLED tanto na **BitDogLab V7** (`GP3/GP2`) quanto na **BitDogLab V6** (`GP15/GP14`).
2. Ele exibe o nome Bluetooth da placa no display OLED e inicia o anúncio BLE usando o serviço padrão **Nordic UART Service (NUS)**.
3. Se já existir um `main.py` salvo na placa, o `boot.py` aguarda **10 segundos** por uma conexão Bluetooth antes de iniciar o `main.py`. Se não houver `main.py`, permanece aguardando sem limite de tempo.
4. Mesmo depois que o `main.py` começa a rodar, o chip **CYW43439** mantém o anúncio BLE ativo em segundo plano. Quando a interface web envia um novo comando (`WAKE` ou `BEGIN:`), uma interrupção (`ble.irq`) responde `REBOOTING`, grava a marca de upload no registrador `SCRATCH1` e executa `machine.soft_reset()`, reiniciando direto no modo de recebimento sem precisar tocar na placa.
5. No modo de recebimento, o novo código é gravado em `main.tmp` por blocos (*chunks*) e renomeado para `main.py` ao concluir 100% da transferência. Em seguida, o MicroPython executa o novo `main.py` mantendo o BLE novamente ativo em segundo plano.
6. Em reinicializações via software (`Ctrl+D` pelo Thonny ou pelo cabo USB do BIPES), o registrador `SCRATCH1` do RP2040 faz o `boot.py` pular a janela de espera para não travar a conexão serial.

## Função dos botões A e B

Os botões A (`GP5`) e B (`GP6`) estão nos mesmos pinos na V6 e na V7:

- **Botão A (`A:Main`):** interrompe imediatamente a contagem de 10 segundos e inicia o `main.py` já salvo na placa. Útil para quem não vai usar o envio via Bluetooth naquele momento.
- **Botão B (`B:Tela`):** alterna o driver do display entre **OLED pequeno (`SSD1306`, 128x64)** e **OLED grande (`SH1107`, 128x128)**, salva a preferência em `ble_config.json`, redesenha a tela na hora e reinicia a contagem por mais **10 segundos**. Se a tela inicial aparecer em branco ou com rabiscos, basta apertar o Botão B uma vez para corrigir e gravar o modelo da placa.

## Por que o código exibido no display é importante

Em ambientes com várias placas BitDogLab ligadas ao mesmo tempo (como salas de aula e oficinas), todas anunciam Bluetooth simultaneamente. O código exibido na tela OLED (por exemplo, `BitDogLab-4821`) é exatamente o mesmo nome anunciado no Bluetooth, permitindo que o usuário identifique sua placa física e selecione o dispositivo correto na interface web sem etiquetas manuais nem risco de enviar código para a placa de outra pessoa.

## Como o código único da placa é gerado (Hexadecimal)

Cada Raspberry Pi Pico W possui um número de série único de fábrica de **8 bytes (64 bits)** gravado na memória flash, lido pela função `machine.unique_id()`.

- Em representação hexadecimal (`ubinascii.hexlify`), **1 byte** corresponde a **2 caracteres** (`00` a `FF`).
- Portanto, os **8 bytes** completos geram **16 caracteres** hexadecimais.
- Como os primeiros bytes costumam ser parecidos em placas do mesmo lote de fabricação, o `boot.py` extrai os **últimos 2 bytes** (`machine.unique_id()[-2:]`), que produzem **4 caracteres** hexadecimais em maiúsculo.

```python
code = ubinascii.hexlify(machine.unique_id()[-2:]).decode().upper()
name = "BitDogLab-" + code
```

### Exemplos

| ID completo de fábrica (8 bytes / 16 caracteres hex) | Últimos 2 bytes (`[-2:]`) | Nome exibido no OLED e no Bluetooth |
| --- | --- | --- |
| `E6614103E72B4821` | `4821` | `BitDogLab-4821` |
| `E6614103E72BA3F2` | `A3F2` | `BitDogLab-A3F2` |
| `E6614103E72B09C4` | `09C4` | `BitDogLab-09C4` |

Como o valor vem diretamente do hardware, o código é permanente para cada placa e não exige configuração manual.
