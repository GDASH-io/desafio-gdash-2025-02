# Explicação Concisa

Vou apresentar a arquitetura da aplicação, o pipeline completo de dados, como os insights de IA são gerados, as principais decisões técnicas e uma demonstração prática da aplicação rodando.

---

## ARQUITETURA GERAL

A aplicação foi desenvolvida seguindo uma arquitetura de microserviços, composta por 4 serviços principais, além de serviços de infraestrutura.

O primeiro serviço é o Python Collector, responsável por coletar dados climáticos da Open-Meteo API periodicamente, a cada 1 hora. Ele extrai informações como temperatura, umidade, velocidade do vento e precipitação, normaliza esses dados e os envia para uma fila no RabbitMQ.

O segundo serviço é o Go Worker, que consome mensagens do RabbitMQ, valida e processa os dados, e envia requisições HTTP para a API NestJS.

O terceiro serviço é a API NestJS, desenvolvida em TypeScript. Ela recebe os dados do Go Worker, valida usando DTOs e class-validator, e armazena no MongoDB. A API também expõe endpoints REST para o frontend e integra com o serviço de IA.

O quarto serviço é o React Frontend, que consome a API e apresenta os dados em um dashboard interativo e moderno.

Além desses, temos serviços de suporte: MongoDB para persistência, RabbitMQ como message broker, Redis para cache, e um Python AI Service dedicado para gerar insights inteligentes.

Todos os serviços estão orquestrados via Docker Compose, facilitando o deploy e garantindo que as dependências estejam corretamente configuradas, com health checks e redes isoladas.

---

## PIPELINE DE DADOS

Agora vou explicar o fluxo completo dos dados, desde a coleta até a exibição no frontend.

O pipeline começa com o Python Collector, que roda periodicamente e consulta a API Open-Meteo para obter dados climáticos da cidade configurada - no caso, São Paulo. Esses dados incluem temperatura, umidade relativa, velocidade do vento e precipitação. Os dados são normalizados e enviados para uma fila no RabbitMQ em formato JSON.

O RabbitMQ funciona como message broker, desacoplando o coletor do processador e garantindo que mensagens não sejam perdidas mesmo se o worker estiver indisponível momentaneamente.

O Go Worker está continuamente escutando essa fila. Quando uma mensagem chega, ele primeiro valida os dados. Se válidos, aplica transformações se necessário e envia uma requisição HTTP POST para o endpoint /api/weather/logs da API NestJS. Se ocorrer um erro, o worker implementa retry com backoff exponencial - tentando novamente após 5 segundos, depois 10, 20, e assim por diante. Após todas as tentativas, se ainda falhar, a mensagem é enviada para uma Dead Letter Queue, garantindo que nenhum dado seja perdido.

A API NestJS recebe esses dados, valida usando DTOs com class-validator, e persiste no MongoDB na coleção weather_logs. O Redis é usado como cache, melhorando significativamente a performance das consultas frequentes ao banco de dados.

Por fim, o React Frontend faz requisições HTTP para a API NestJS e exibe os dados em um dashboard moderno. O frontend usa React Query para gerenciar o estado das requisições, incluindo cache, refetch automático e tratamento de erros. Os dados são exibidos em gráficos interativos, tabelas paginadas e cards informativos.

---

## INSIGHTS DE IA

Os insights de IA são gerados por um serviço Python dedicado que analisa os dados climáticos históricos.

Quando o frontend solicita insights através do endpoint GET /api/insights, o NestJS verifica primeiro se há dados em cache no Redis. Se não houver, ou se for solicitado um refresh forçado, ele faz uma chamada HTTP para o Python AI Service.

O serviço de IA recebe os últimos 50 registros de dados climáticos e realiza várias análises. Primeiro, calcula médias de temperatura e umidade para identificar tendências. Segundo, detecta padrões como temperaturas subindo ou caindo ao longo do tempo. Terceiro, identifica condições extremas como calor extremo, frio intenso ou alta probabilidade de chuva. Quarto, calcula uma pontuação de conforto climático baseada em múltiplos fatores.

Os insights são retornados em formato JSON com diferentes tipos: "alert" para situações críticas como calor extremo ou chuva intensa, "warning" para avisos como vento forte, e "info" para informações gerais sobre condições climáticas agradáveis.

Esses dados são cacheados por 30 minutos no Redis para evitar recálculos desnecessários e reduzir a carga no serviço de IA.

No frontend, os insights são exibidos em cards coloridos no dashboard: vermelho para alertas, amarelo para avisos e azul para informações. Cada card mostra um título descritivo e uma mensagem explicativa, permitindo ao usuário entender rapidamente as condições climáticas atuais e tendências futuras.

---

## DECISÕES TÉCNICAS

Vou destacar as principais decisões técnicas que tornam a aplicação robusta, escalável e pronta para produção.

Primeiro, optamos por uma arquitetura de microserviços para permitir escalabilidade independente de cada componente. Cada serviço pode ser escalado horizontalmente conforme a demanda específica, sem afetar os outros.

Segundo, implementamos um circuit breaker no Go Worker para proteger a API NestJS em caso de sobrecarga. Quando a taxa de falhas ultrapassa 50% em um período de 10 segundos, o circuito abre e as requisições são bloqueadas temporariamente, evitando sobrecarregar ainda mais a API. Após um timeout de 60 segundos, o circuito entra em estado half-open para testar se a API se recuperou.

Terceiro, utilizamos Dead Letter Queue no RabbitMQ para mensagens que falharam após todas as tentativas de retry. Isso garante que nenhum dado seja perdido e permite análise posterior para identificar problemas recorrentes.

Quarto, implementamos cache em múltiplas camadas: Redis para a API NestJS, reduzindo carga no MongoDB, e cache interno no serviço de IA, reduzindo custo computacional. O cache é invalidado automaticamente após TTL configurado.

Quinto, adicionamos observabilidade completa com Prometheus para coleta de métricas, Grafana para visualização, health checks em todos os serviços para monitoramento de disponibilidade, e logs estruturados em JSON com trace IDs para rastreamento de requisições entre serviços.

Sexto, utilizamos TypeScript strict mode em todo o código frontend e backend, garantindo type safety e reduzindo erros em tempo de execução.

Sétimo, implementamos testes automatizados em todos os serviços: testes unitários no NestJS com Jest, no React com Vitest, no Python com Pytest com cobertura acima de 60%, e no Go com testes nativos.

---

## DEMONSTRAÇÃO

Agora vou fazer uma demonstração rápida da aplicação rodando.

[Mostrar terminal com docker-compose up -d]

Iniciando todos os serviços com Docker Compose. Como podem ver, todos os containers estão sendo criados e iniciados.

[Aguardar alguns segundos]

Os serviços estão prontos. Agora vou abrir o dashboard no navegador.

[Abrir http://localhost:5173]

Aqui está o dashboard principal. Podemos ver cards informativos mostrando temperatura atual, umidade, velocidade do vento e condições climáticas.

[Mostrar gráficos]

Os dados são exibidos em gráficos interativos: temos um gráfico de linha mostrando temperatura ao longo do tempo, um gráfico de área para umidade, e um gráfico de barras para precipitação.

[Mostrar insights]

Aqui temos os insights de IA, gerados automaticamente a partir da análise dos dados. Vejam os cards coloridos: vermelho para alertas críticos, amarelo para avisos, e azul para informações gerais.

[Mostrar tabela]

Aqui temos uma tabela com todos os registros climáticos, com paginação e ordenação por qualquer coluna.

[Mostrar exportação]

E temos botões para exportar os dados em CSV ou XLSX.

[Navegar para /explorar]

Também implementei uma página opcional integrando com a PokéAPI, mostrando uma lista paginada de Pokémons com busca e detalhes.

[Navegar para /users]

E um CRUD completo de usuários com autenticação JWT, onde é possível criar, editar e remover usuários.

[Voltar ao dashboard]

---
