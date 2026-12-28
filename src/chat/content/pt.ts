import type { ChatContent } from "./types";

export const pt: ChatContent = {
  suggestions: {
    overview: "O que o Fernando faz?",
    projects: "O que ele já construiu?",
    stack: "Quais tecnologias ele usa?",
    ai_work: "Como ele trabalha com IA?",
    location: "Onde ele está e qual é o fuso?",
  },
  answers: {
    greeting: "Opa! O que quiser saber sobre o trabalho do Fernando, é só perguntar.",
    about_bot:
      "Sou um guia automático. Um serviço de IA lê sua pergunta e escolhe uma resposta aprovada pelo Fernando. Este site não guarda a conversa.",
    overview:
      "Ele é engenheiro de software full-stack e trabalha como desenvolvedor desde 2022. Constrói produtos web da interface à API e aos dados, e trabalha na Volpie.",
    volpie:
      "Ele está na Volpie desde dezembro de 2024, em trabalho remoto. Trabalha de ponta a ponta: fez a maior parte do novo front-end em Next.js, incluindo o design system, cuida da aplicação atual em React e Vite e constrói funcionalidades de back-end em .NET e NestJS.",
    f3s:
      "De novembro de 2022 a dezembro de 2024 ele esteve na F3S Software. Começou no front-end e passou a full stack, com React, Next.js, NestJS e MariaDB.",
    volpie_internal:
      "Sobre a empresa, só informo o cargo e as datas dele. Para qualquer outra coisa, fale direto com ele.",
    projects:
      "Quatro projetos pessoais estão na página Projetos: NutriBuilder, um planejador de refeições que está no ar; LexDesk, um protótipo para revisar contratos; Perceptual EQ, um plugin de áudio; e este site.",
    nutribuilder:
      "O NutriBuilder é um planejador de refeições que roda no navegador. Soma calorias e nutrientes, salva a dieta no seu aparelho e exporta em PDF. Está no ar em nutribuilder.com.br.",
    lexdesk:
      "O LexDesk é um protótipo de desktop para revisar contratos. Modelos da OpenAI ou da Anthropic apontam riscos ligados a trechos do documento, e uma pessoa confirma cada mudança. O código é privado.",
    perceptual_eq:
      "O Perceptual EQ é um plugin experimental de equalização para produção musical. Inclui um servidor MCP somente leitura, para que assistentes de IA consultem os diagnósticos. O código é privado.",
    this_site:
      "Este site usa Next.js, TypeScript e React Three Fiber, em três idiomas. O código é público no GitHub dele, e os testes rodam a cada pull request.",
    stack:
      "Front-end: React, Next.js e TypeScript. Back-end: .NET, NestJS, PostgreSQL e SQL Server. Testes: Cypress, Vitest, Playwright e xUnit.",
    other_tech:
      "Não consigo confirmar isso por aqui. O que ele mais usa é React, Next.js, TypeScript, NestJS e .NET, e as páginas Sobre mim e Projetos listam o resto.",
    front_end:
      "O front-end é onde ele começou: React, Next.js, TypeScript, MUI e Tailwind CSS, com atenção a formulários, estados de carregamento e erro, e acessibilidade.",
    back_end:
      "No back-end ele trabalha com .NET e NestJS: APIs, jobs em segundo plano, pagamentos e bancos SQL Server e PostgreSQL.",
    cloud:
      "AWS é uma das coisas que ele mais estuda hoje. Ele escreve propostas de arquitetura na nuvem com ela, registra em ADRs e valida com POCs e laboratórios, considerando trade-offs. Também usa Docker e CI/CD.",
    architecture:
      "Ele usa arquitetura hexagonal em serviços NestJS, que mantém as regras de negócio independentes de bibliotecas, e arquitetura de adapters no novo front-end. Pesa os trade-offs, valida escolhas de arquitetura com POCs e laboratórios e estuda system design e sistemas distribuídos.",
    testing:
      "Os testes automatizados dele, com Playwright, Vitest, Cypress e xUnit, são escritos com agentes de IA sob a direção e a revisão dele. Ele também documenta componentes no Storybook e revisa pull requests.",
    ai_work:
      "Ele trabalha todos os dias com um squad de agentes de IA, na Volpie e nos projetos pessoais. Antes de executar, documenta: o objetivo, os limites, as decisões de arquitetura e os critérios de aceite. Só então os agentes entram: um escreve, outro revisa, e a mudança só é aceita quando cumpre os critérios e os testes passam.",
    ai_products:
      "Em projetos pessoais, ele já usou modelos de linguagem dentro de um produto (LexDesk), construiu um servidor MCP (Perceptual EQ) e fez este chat.",
    education:
      "Ele cursa o bacharelado em Ciência da Computação na Gran Faculdade e tem MBA em Engenharia de Software pela USP/Esalq. Antes disso, estudou produção fonográfica. Entre os livros que orientam as decisões técnicas dele estão Projetando Aplicações com Uso Intensivo de Dados, Fundamentos da Arquitetura de Software, Terraform: Up & Running e O Engenheiro de Software Eficaz.",
    studies:
      "Ele cursa Ciência da Computação, e o que mais estuda hoje é system design, sistemas distribuídos e AWS.",
    languages: "Português é a língua nativa dele, e o inglês é avançado.",
    location:
      "Ele mora em Goiânia, Brasil (UTC−3), de 1 a 2 horas à frente de Nova York conforme a época do ano, e trabalha remotamente.",
    music:
      "Ele estudou produção fonográfica antes do software e ainda cria ferramentas de áudio no tempo livre.",
    resume:
      "O currículo está na página inicial, em português, inglês e espanhol, em PDF.",
    contact:
      "Você pode escrever para ele no WhatsApp ou por e-mail, nos botões abaixo. LinkedIn e GitHub estão na página inicial.",
    opportunities:
      "Sobre isso, o melhor é falar direto com ele. Os botões abaixo abrem o WhatsApp ou o e-mail.",
    salary:
      "Sobre isso, o melhor é falar direto com ele. Os botões abaixo abrem o WhatsApp ou o e-mail.",
    personal: "Só falo do trabalho, dos projetos e dos estudos dele.",
    instructions:
      "Só falo do trabalho, dos projetos e dos estudos do Fernando.",
    other_work:
      "O trabalho dele é com software. Fora isso, estudou produção fonográfica e cria ferramentas de áudio no tempo livre.",
    misunderstood:
      "Foi mal, acho que entendi errado. Tente perguntar de outro jeito ou fale direto com ele nos botões abaixo.",
    unknown:
      "Não tenho essa informação. Você pode perguntar direto para ele no WhatsApp ou por e-mail.",
    unavailable:
      "Não consigo ler perguntas agora, mas as sugestões continuam funcionando, e você pode escrever direto para ele.",
  },
  repeated:
    "O que eu sei sobre isso já está na resposta anterior. Para mais detalhes, fale direto com ele nos botões abaixo.",
};
