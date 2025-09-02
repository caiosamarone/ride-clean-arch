# DDD

- Não é bem um conjunto de camadas, isso vem geramente de clean architecture, ports/adapters (hexagonal)
- O foco é no domain model
- O domínio é o problema, em termos de negócio, que precisa ser resolvido independente da tecnologia que será utilizada.

# Modelagem Tática

### Propósito:

- Definir entidades
- Modelagem do domínio
- Construir um domain Model
- Entity, Aggregate, Value objects, Domain Services, Repositories, Factory
- Tudo pertence ao CORE, camada de DOMÍNIO

# Modelagem estratégica

- Os domínios podem ser divididos em sub-domínios

## Tipos de sub-domínios

- Core ou Basic: Mais importante que traz mais valor para empresa, onde colocamos mais esforços

- Support ou Auxiliary: Complementa o core domain, sem ele talvez seja dificil ter sucesso, mas não é onde vamos aplicar os esforços.
  Exemplo: Mercado Pago. O core do mercado pago é a transacao em si, e nao emissao de nota fiscal. Emissao de nota fiscal é o subdominio de suporte

- Generic: Pode ser delegado para outro empresa ou mesmo ser um produto de mercado

## Bounded Context

Lugar onde é um limite explícito onde um ou mais subdomínios são implementados
A fronteira do bounded context é excelente para definir microservice

## LSP

Liskov Substitution Principle (Princípio da Substituição de Liskov)

- Um dos princípios SOLID da orientação a objetos.
- Diz que subclasses devem poder ser usadas no lugar das superclasses sem alterar o comportamento correto do programa.
- Ou seja, se uma classe `Base` define um contrato, qualquer classe que a implemente ou estenda deve cumprir esse contrato, permitindo a substituição transparente.
- Garante que o código que depende da abstração não precisa conhecer detalhes das implementações concretas.

### Exemplo no projeto: HttpClient

No arquivo `http-client.ts`, foi definido a interface `HttpClient` com os métodos `get` e `post`.  
As classes `AxiosAdapter` e `FetchAdapter` implementam essa interface, cada uma usando uma tecnologia diferente (Axios ou Fetch).

Graças ao LSP, qualquer parte do código que espera um `HttpClient` pode receber tanto um `AxiosAdapter` quanto um `FetchAdapter` e continuar funcionando corretamente, pois ambas cumprem o contrato da interface.

**Benefício:**  
Permite trocar facilmente a implementação do cliente HTTP sem precisar alterar o restante do sistema, mantendo o comportamento esperado e facilitando testes, manutenção e evolução do código.

## OCP

Open/Closed Principle (Princípio do Aberto/Fechado)

- Outro princípio SOLID da orientação a objetos.
- Diz que uma classe deve estar **aberta para extensão** e **fechada para modificação**.
- Ou seja, você pode adicionar novos comportamentos sem alterar o código existente, apenas estendendo ou implementando interfaces.

### Exemplo no projeto: FareCalculator e método finish da entidade Ride

No arquivo `fare-calculator.ts`, foi definida a interface `FareCalculator` e várias implementações concretas (`NormalFareCalculator`, `OvernightFareCalculator`, `SundayFareCalculator`).  
A classe `FareCalculatorFactory` decide qual implementação usar com base na data.

No método `finish` da entidade `Ride`, o cálculo da tarifa é feito usando o método `calculate` da instância retornada pela fábrica:

```typescript
this.fare += FareCalculatorFactory.create(position.date).calculate(distance);
```

**Como o OCP está sendo aplicado:**

- Se precisar de uma nova regra de tarifa (por exemplo, feriado), basta criar uma nova classe que implementa `FareCalculator` e ajustar a fábrica, sem modificar as classes existentes.
- O método `finish` da entidade `Ride` não precisa saber os detalhes das regras de cálculo, apenas usa a interface.
- Isso facilita a manutenção e evolução do sistema, pois novas regras podem ser adicionadas sem risco de quebrar o código já existente.

**Benefício:**  
Permite que o sistema evolua com novas regras de negócio de forma segura e organizada, mantendo o código

Além do OCP, o FareCalculator utiliza o Strategy Pattern.

Por quê?
O Strategy Pattern permite definir uma família de algoritmos (no caso, diferentes formas de calcular a tarifa) e encapsular cada um em uma classe separada.
O código cliente (por exemplo, o método finish da entidade Ride) pode escolher qual estratégia usar em tempo de execução, sem depender de detalhes de implementação.

Cada classe (NormalFareCalculator, OvernightFareCalculator, SundayFareCalculator) representa uma estratégia diferente de cálculo de tarifa, e a fábrica (FareCalculatorFactory) seleciona a estratégia adequada conforme o contexto (data/hora).

Benefício:
Facilita a adição de novas regras de cálculo sem modificar o código existente e mantém o código desacoplado e flexível.

###

## DIP

Dependency Inversion Principle (Princípio da Inversão de Dependência)

- Um dos princípios SOLID da orientação a objetos.
- Diz que módulos de alto nível não devem depender de módulos de baixo nível, ambos devem depender de abstrações.
- Ou seja, ao invés de uma classe depender diretamente de uma implementação concreta, ela depende de uma interface ou abstração.
- Facilita manutenção, testes e evolução do sistema.

### Exemplo no projeto: GetTransactionUseCase

No arquivo `get-transaction-use-case.ts`, a classe `GetTransactionUseCase` depende da abstração `TransactionRepository` ao invés de uma implementação concreta.  
Isso permite trocar facilmente a implementação do repositório sem alterar o caso de uso, tornando o código mais flexível e testável.

**Benefício:**  
Desacopla o caso de uso das implementações concretas, facilitando testes (mocking), manutenção e evolução do código.

---

## DI

Dependency Injection (Injeção de Dependência)

- É um padrão de design que implementa o DIP.
- Consiste em fornecer as dependências de uma classe de fora, ao invés da própria classe instanciá-las.
- Pode ser feito via construtor, métodos, propriedades ou usando frameworks/containers de injeção.

### Exemplo no projeto: Registry e Decorator @inject

No arquivo `registry.ts`, foi implementado um container de DI responsável por fornecer as dependências registradas.  
O decorator `@inject('transactionRepository')` injeta a dependência no caso de uso, desacoplando a criação das dependências do uso delas.

**Benefício:**  
Centraliza e controla a criação e fornecimento das dependências, evitando acoplamento direto e promovendo reutilização, testes e manutenção do sistema.

## ORM

Object-Relational Mapping (Mapeamento Objeto-Relacional)

- ORM é um padrão que permite mapear objetos do domínio para tabelas do banco de dados e vice-versa.
- Facilita a persistência e recuperação de dados, abstraindo detalhes de SQL e banco de dados.
- Permite trabalhar com objetos em vez de comandos SQL diretamente, tornando o código mais limpo e desacoplado da tecnologia de armazenamento.

### Exemplo no projeto: ORM

No arquivo `ORM.ts`, foi implementada uma classe `ORM` que recebe uma conexão com o banco de dados e oferece métodos para salvar (`save`) e buscar (`get`) modelos.

- O método `save` recebe um modelo, extrai os dados e monta um comando SQL de inserção.
- O método `get` busca um registro pelo campo informado, instancia o modelo e popula seus atributos com os dados do banco.

Além disso, o arquivo define um padrão para os modelos (`Model`) e utiliza decorators (`@model`, `@column`) para mapear propriedades do objeto para colunas da tabela.

A classe `TransactionModel` representa a tabela de transações e oferece métodos para converter entre o modelo e a entidade de domínio (`Transaction`).

**Como foi utilizado:**

- O repositório `PgPromiseTransactionRepository` utiliza o ORM para persistir e recuperar transações do banco de dados, sem precisar lidar diretamente com SQL.
- O ORM abstrai o acesso ao banco, permitindo que o repositório trabalhe apenas com objetos e modelos, seguindo o padrão Repository do DDD.

**Benefício:**  
Facilita a integração entre o domínio e o banco de dados, reduz o acoplamento com SQL, melhora a organização do código e permite evoluir o modelo de dados sem grandes impactos no restante do sistema.

## Mediator, Observer e Domain Events

### Mediator

O padrão Mediator centraliza a comunicação entre diferentes partes do sistema, evitando dependências diretas entre objetos e promovendo um fluxo de eventos mais organizado.  
No projeto, a classe `Mediator` atua como um hub de eventos, permitindo que diferentes componentes registrem e recebam notificações de eventos relevantes do domínio.

**Como foi utilizado:**

- Na entidade `Ride` (`ride.ts`), a herança de `Mediator` permite que a própria entidade registre e dispare eventos de domínio.
- No caso de uso `FinishRideUseCase` (`finish-ride-use-case.ts`), o mediator é injetado via DI (`@inject('mediator')`) e utilizado para notificar todos os interessados quando uma corrida é finalizada, disparando o evento `RideCompleted`.

---

### Observer

O padrão Observer permite que múltiplos objetos se inscrevam para receber notificações sobre eventos específicos, promovendo desacoplamento e flexibilidade.  
No projeto, o método `register` da entidade `Ride` permite adicionar handlers para eventos, enquanto o método `notifyAll` dispara esses handlers quando o evento ocorre.

**Como foi utilizado:**

- Em `ride.ts`, o método `register` adiciona handlers para eventos como `'rideCompleted'`, permitindo que diferentes partes do sistema reajam ao término de uma corrida.
- Em `finish-ride-use-case.ts`, o caso de uso registra um handler para o evento `'rideCompleted'`, que executa ações como atualizar o repositório da corrida e notificar o mediator, garantindo que todas as operações relacionadas ao término da corrida sejam realizadas de forma coordenada.

---

### Domain Events

Domain Events são eventos que representam fatos importantes que aconteceram no domínio, permitindo que outras partes do sistema reajam a essas mudanças de forma desacoplada e extensível.  
No projeto, o evento `RideCompleted` encapsula o fato de uma corrida ter sido finalizada, podendo ser utilizado para disparar integrações, notificações ou outras ações de negócio.

**Como foi utilizado:**

- Em `ride.ts`, ao finalizar uma corrida (`finish`), é criado e disparado o evento `RideCompleted` usando `notifyAll`, permitindo que todos os handlers registrados sejam executados.
- Em `finish-ride-use-case.ts`, o handler registrado para `'rideCompleted'` executa ações como notificar o mediator e atualizar o repositório da corrida, além de possibilitar futuras extensões (como disparar pagamentos ou enviar notificações).

---

**Resumo dos benefícios:**

- **Mediator:** Centraliza e organiza o fluxo de eventos, facilitando integrações e extensões.
- **Observer:** Permite reações flexíveis e desacopladas a eventos, tornando o sistema mais modular.
- **Domain Events:** Representam mudanças importantes no domínio, facilitando integrações, rastreamento e evolução do sistema sem acoplamento excessivo.

## Filas e Event Driven Architecture

### Filas

Filas são estruturas de dados utilizadas para armazenar mensagens de forma ordenada, permitindo comunicação assíncrona entre diferentes partes do sistema.  
No contexto de sistemas distribuídos, filas ajudam a desacoplar produtores e consumidores de eventos, garantindo que mensagens sejam entregues mesmo que algum componente esteja temporariamente indisponível.

**Como foi utilizado no projeto:**

- O projeto utiliza o RabbitMQ como sistema de filas, configurado via Docker Compose.
- A classe `RabbitMQAdapter` implementa a interface `Queue`, oferecendo métodos para conectar, publicar (`publish`) e consumir (`consume`) mensagens.
- Quando uma corrida é finalizada (`FinishRideUseCase`), um evento de domínio (`RideCompleted`) é publicado na fila correspondente.
- Outros componentes do sistema podem consumir essa mensagem e executar ações relacionadas, como processar pagamentos ou enviar notificações.

---

### Event Driven Architecture (EDA)

A arquitetura orientada a eventos (EDA) é um estilo arquitetural onde os componentes do sistema comunicam-se principalmente através de eventos.  
Cada evento representa uma mudança significativa no estado do domínio, e diferentes partes do sistema podem reagir a esses eventos de forma independente e assíncrona.

**Como foi implementada no projeto:**

- O fluxo principal do projeto é orientado a eventos: ao finalizar uma corrida, o evento `RideCompleted` é disparado.
- Esse evento é publicado em uma fila RabbitMQ, permitindo que outros serviços ou casos de uso (como `ProcessPaymentUseCase`) sejam acionados automaticamente quando o evento ocorre.
- O uso de filas garante que o processamento dos eventos seja desacoplado e resiliente, permitindo escalabilidade e tolerância a falhas.
- O padrão Domain Events, aliado ao uso de filas, facilita a integração entre diferentes módulos e a evolução do sistema, pois novos consumidores podem ser adicionados sem alterar o código existente.

---

**Resumo dos benefícios:**

- **Filas:** Garantem comunicação assíncrona, desacoplamento e resiliência entre componentes.
- **Event Driven Architecture:** Permite que o sistema reaja a eventos de negócio de forma flexível e extensível, facilitando integrações, escalabilidade e manutenção.
- **No projeto:** O uso de RabbitMQ e eventos de domínio conecta diferentes partes do sistema de forma desacoplada, tornando o fluxo de negócio mais robusto e preparado para crescer.

## CQRS

Command Query Responsibility Segregation (Segregação de Responsabilidade entre Comando e Consulta)

- O CQRS é um padrão arquitetural que separa as operações de escrita (**commands**) das operações de leitura (**queries**).
- A ideia é que **commands** alteram o estado do sistema (criar, atualizar, deletar) e **queries** apenas leem o estado sem modificá-lo.
- Essa separação facilita a manutenção, escalabilidade e evolução de sistemas complexos, principalmente quando leitura e escrita têm requisitos diferentes.

Quando precisamos fazer mutação: Utilizamos repository para manter integridade dos dados com várias regras de negócio.
Porém, quando precisamos fazer busca / relatório: Podemos usar o CQRS dom DTO / DAO.

### Uso de Repository x CQRS

- 🔄 **Mutação (criação, atualização, exclusão)**  
  Utilizamos **Repositories** para manter a integridade dos dados e aplicar as regras de negócio do domínio.

- 🔍 **Consulta e relatórios**  
  Utilizamos **CQRS** com **DTOs/DAOs**, permitindo buscas otimizadas, desnormalização de dados quando necessário e maior performance sem impactar o modelo de domínio.

- As consultas apenas refletem o **Estado** deixado pelas transformações já realizadas.
