# RPG de Inventário — Projeto Final (CRUD + GUI + Persistência)

## Nome da aplicação
**RPG de Inventário** — gerenciador de itens de um personagem de RPG, com interface gráfica (Java Swing) e dados salvos em arquivo CSV.

Este projeto é a continuação e atualização do *Mini Sistema CRUD* (versão em terminal): a interface de texto foi substituída por uma janela gráfica e foi adicionada a persistência em arquivo.

## Descrição das funcionalidades

**Janela principal**
- **Formulário** (à esquerda): lista suspensa (`JComboBox`) para o tipo do item, caixas de texto (`JTextField`) para nome, peso, valor e atributo do tipo, e caixa de seleção (`JCheckBox`) "Item raro".
- **Tabela** (ao centro): lista todos os itens; clicar no cabeçalho de uma coluna ordena.
- **Barra de status** (embaixo): total de itens, peso e moedas, além do caminho do arquivo de dados.

**Operações (CRUD)**

| Botão | O que faz |
|-------|-----------|
| Adicionar | Cria um item do tipo escolhido (Arma, Armadura ou Poção) com os dados do formulário |
| Atualizar | Altera o item selecionado na tabela (o tipo do item não muda) |
| Remover | Apaga o item selecionado, com confirmação |
| Limpar | Limpa o formulário e a seleção |

Ao clicar numa linha da tabela, o formulário é preenchido com os dados do item. Com uma linha selecionada ficam ativos Atualizar e Remover; sem seleção, fica ativo Adicionar.

**Validações:** nome obrigatório, de até 40 caracteres e sem `;`; peso maior ou igual a 0 (aceita vírgula ou ponto); valor maior ou igual a 0; dano, defesa e cura maiores que 0. Erros aparecem em uma janela de aviso e nada é alterado.

**Persistência:** cada alteração é salva automaticamente em `inventario.csv` (na pasta de onde o programa é executado). Ao abrir, o arquivo é lido e a lista é restaurada.
- Se o arquivo tiver linhas inválidas, elas são ignoradas, o programa avisa e uma cópia do original é guardada em `inventario.csv.bak`.
- Se o arquivo não puder ser lido, o programa não abre com lista vazia (para não sobrescrever os dados).
- Se não for possível gravar, a alteração é desfeita e um erro é mostrado.

Formato do arquivo (pode ser aberto em qualquer editor de texto ou planilha):
```
tipo;id;nome;peso;valor;atributo;raro
ARMA;1;Espada Longa;3.5;150;25;true
POCAO;2;Poção de Cura;0.5;30;50;false
```

## Organização do código
```
src/
├── main/         Main.java                      → ponto de entrada
├── gui/          JanelaPrincipal.java           → janela Swing (formulário, tabela, botões)
├── servico/      InventarioService.java         → regras do CRUD e lista em memória
├── persistencia/ InventarioRepositorio.java     → leitura e gravação do CSV
└── modelo/       Item.java (abstrata)           → família de classes com herança
                  ├── Arma.java
                  ├── Armadura.java
                  ├── Pocao.java
                  └── TipoItem.java (enum)
```

Conceitos usados: estruturas condicionais, laços de repetição, métodos, classes, encapsulamento, herança, classe abstrata, polimorfismo (`getTipo()`, `getDetalhe()`, `setAtributo()`), enum, tratamento de exceções, interface gráfica com eventos (Swing) e persistência de dados em arquivo.

## Como executar
Requisito: JDK 17 ou superior (`java -version` e `javac -version`).

1. Entre na pasta do projeto:
   ```bash
   cd rpg-inventario-gui
   ```
2. Compile:
   ```bash
   mkdir -p out
   javac -encoding UTF-8 -d out $(find src -name '*.java')
   ```
3. Execute:
   ```bash
   java -cp out main.Main
   ```
   Para usar outro arquivo de dados: `java -cp out main.Main /caminho/meu-inventario.csv`

**Windows (PowerShell):**
```powershell
mkdir out
javac -encoding UTF-8 -d out (Get-ChildItem -Recurse -Filter *.java src).FullName
java -cp out main.Main
```

**Linux com Hyprland (Wayland):** se a janela abrir toda cinza ou em branco, execute antes:
```bash
export _JAVA_AWT_WM_NONREPARENTING=1
```
(ou coloque `env = _JAVA_AWT_WM_NONREPARENTING,1` no `hyprland.conf`).

## Limitações conhecidas
- O nome do item não pode conter `;` (é o separador do CSV).
- Se o último item (maior ID) for removido e o programa for reaberto, o ID dele pode ser usado por um item novo.
- Não há controle de acesso simultâneo: não abra o mesmo arquivo em duas janelas ao mesmo tempo.
