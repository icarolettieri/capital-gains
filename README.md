# Capital Gains

Aplicação CLI para cálculo de imposto sobre ganho de capital em operações no mercado financeiro de ações.

## Decisões Técnicas e Arquiteturais

### Arquitetura

O projeto foi estruturado seguindo princípios de **separação de responsabilidades** e **programação funcional**, dividido em três camadas principais:

```
src/
├── cli/              # Camada de interface (entrada/saída)
├── operations/       # Camada de lógica de negócio
└── state/            # Camada de gerenciamento de estado
```

#### Camada CLI (`src/cli/`)
- **`index.js`**: Ponto de entrada da aplicação, gerencia leitura de stdin linha por linha
- **`parse.js`**: Responsável por parsing de JSON e formatação de saída
- **`run.js`**: Orquestrador que processa cada linha independentemente

#### Camada de Operações (`src/operations/`)
- **`process-operation.js`**: Roteador que direciona operações buy/sell
- **`buy.js`**: Lógica de operações de compra
- **`sell.js`**: Lógica de operações de venda
- **`price.js`**: Cálculos de preço médio ponderado e ganho/perda
- **`tax.js`**: Cálculo de imposto e gerenciamento de prejuízos acumulados

#### Camada de Estado (`src/state/`)
- **`initial-state.js`**: Definição do estado inicial
- **`update.js`**: Funções puras para atualização de estado

### Decisões de Design

1. **Programação Funcional**: Todas as funções são puras, sem efeitos colaterais, facilitando testes e manutenção

2. **Imutabilidade**: O estado nunca é modificado diretamente, sempre criamos novos objetos

3. **ES Modules**: Uso de módulos ES6 nativos (`"type": "module"`) para melhor organização do código

4. **Processamento Independente**: Cada linha da entrada é processada isoladamente, sem compartilhamento de estado

5. **Transparência Referencial**: Mesmos inputs sempre produzem mesmos outputs, sem dependências externas

### Justificativa de Bibliotecas

- **Jest (v30.2.0)**: Framework de testes escolhido por:
  - Suporte robusto a ES Modules
  - Excelente experiência de desenvolvimento
  - Rich assertion library
  - Coverage reports integrados

- **Prettier (v3.6.2)**: Formatação automática de código para manter consistência

Nenhum framework foi utilizado, mantendo a aplicação simples e focada na resolução do problema.

## Requisitos

- Node.js v20 ou superior
- npm v10 ou superior

## Instalação

```bash
npm install
```

## Como Executar

### Executar a aplicação

```bash
npm start
```

A aplicação aguarda entrada via stdin linha por linha. Digite ou cole as operações em formato JSON e pressione Enter para processar cada linha. A saída é gerada imediatamente. Para finalizar, pressione Ctrl+D (EOF).

#### Exemplo de uso manual:

```bash
npm start
```

Digite (ou cole) a primeira linha:
```json
[{"operation":"buy", "unit-cost":10.00, "quantity": 100},{"operation":"sell", "unit-cost":15.00, "quantity": 50},{"operation":"sell", "unit-cost":15.00, "quantity": 50}]
```

Pressione Enter. A saída será exibida imediatamente:
```json
[{"tax":0},{"tax":0},{"tax":0}]
```

Digite outra linha para processar mais operações, ou pressione Ctrl+D para encerrar.

#### Usando redirecionamento de arquivo:

**Lendo de arquivo de entrada:**
```bash
npm start < input.txt
```

**Salvando saída em arquivo:**
```bash
npm start > output.txt
```

**Lendo entrada e salvando saída:**
```bash
npm start < input.txt > output.txt
```

### Formato de entrada

- Cada linha contém um array JSON de operações
- Cada operação contém: `operation` (buy/sell), `unit-cost` (número), `quantity` (número)
- Cada linha é processada independentemente e gera uma linha de saída
- Linhas em branco são ignoradas
- EOF (Ctrl+D) ou fim do arquivo encerra a aplicação

### Formato de saída

- Array JSON com objeto `{"tax": valor}` para cada operação
- Saída é enviada para stdout
- Uma linha de saída para cada linha de entrada

## Como Executar os Testes

### Executar todos os testes

```bash
npm test
```

### Executar apenas testes E2E

```bash
npm run test:e2e
```

Os testes E2E incluem:
- 9 casos da especificação oficial
- 10 casos adicionais marcados como `[Extra]`

### Executar apenas testes unitários

```bash
npm run test:unit
```

Os testes unitários cobrem:
- Camada CLI (47 testes)
- Operações de negócio (104 testes)
- Gerenciamento de estado (16 testes)

### Executar testes com cobertura

```bash
npm run test:coverage
```

Gera relatório de cobertura de código:
- **100% de cobertura** em statements, branches, functions e lines
- Relatório HTML disponível em `coverage/index.html`
- Relatório no terminal após execução

### Estrutura de testes

```
test/
├── e2e/
│   └── capital-gains.test.js      # 20 testes E2E
└── unit/
    ├── cli/                        # 47 testes
    │   ├── index.spec.js
    │   ├── parse.spec.js
    │   └── run.spec.js
    ├── operations/                 # 105 testes
    │   ├── buy.spec.js
    │   ├── price.spec.js
    │   ├── process-operation.spec.js
    │   ├── sell.spec.js
    │   └── tax.spec.js
    └── state/                      # 16 testes
        ├── initial-state.spec.js
        └── update.spec.js
```

**Total: 211 testes passando**

## Regras de Negócio

1. **Imposto**: 20% sobre o lucro líquido
2. **Isenção**: Operações com valor total ≤ R$20.000 não pagam imposto
3. **Prejuízo**: Acumulado e deduzido de lucros futuros
4. **Preço Médio Ponderado**: Calculado a cada compra usando a fórmula:
   ```
   nova_media = ((qtd_atual × media_atual) + (qtd_comprada × valor_compra)) / (qtd_atual + qtd_comprada)
   ```
5. **Compra**: Nunca paga imposto
6. **Estado independente**: Cada linha de entrada é processada isoladamente

## Notas Adicionais

- **Arredondamento**: Valores decimais mantidos conforme precisão JavaScript (IEEE 754)
- **Sem validação de erro**: Conforme especificação, assume-se entrada válida
- **Sem dependências externas**: Apenas bibliotecas de desenvolvimento (testes)
- **Estado em memória**: Gerenciado por estruturas JavaScript puras
- **Zero configuração**: Pronto para executar após `npm install`

## Exemplos de Casos de Teste

### Caso #1: Operações isentas
```json
[{"operation":"buy", "unit-cost":10.00, "quantity": 100},{"operation":"sell", "unit-cost":15.00, "quantity": 50},{"operation":"sell", "unit-cost":15.00, "quantity": 50}]
```
Saída: `[{"tax":0},{"tax":0},{"tax":0}]`

### Caso #2: Lucro e prejuízo
```json
[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":20.00, "quantity": 5000},{"operation":"sell", "unit-cost":5.00, "quantity": 5000}]
```
Saída: `[{"tax":0},{"tax":10000},{"tax":0}]`

### Caso #3: Dedução de prejuízo
```json
[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":5.00, "quantity": 5000},{"operation":"sell", "unit-cost":20.00, "quantity": 3000}]
```
Saída: `[{"tax":0},{"tax":0},{"tax":1000}]`

## Ambiente de Execução

- **Sistema Operacional**: Linux/Unix/MacOS
- **Node.js**: v20.19.5 (recomendado)
- **Shell**: zsh/bash

## Estrutura do Código

O código segue padrões de:
- ✅ Clean Code
- ✅ SOLID principles (especialmente Single Responsibility)
- ✅ Functional Programming
- ✅ Testabilidade
- ✅ Manutenibilidade
