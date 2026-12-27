import type { TopicId } from "../../topics";

/**
 * English, Portuguese and Spanish terms, lower case and without accents.
 * A trailing "*" matches any word that starts with the stem.
 */
export const KEYWORDS: Record<TopicId, readonly string[]> = {
  greeting: [
    "hi", "hello", "hey", "thanks", "thank you", "bye", "goodbye",
    "oi", "ola", "obrigad*", "tchau", "bom dia", "boa tarde", "boa noite",
    "hola", "gracias", "adios", "buenos dias",
  ],
  about_bot: [
    "robot*", "bot", "are you human", "are you an ai", "are you real",
    "this chat", "how do you work", "privacy",
    "robo", "voce e humano", "voce e uma ia", "este chat", "como voce funciona", "privacidade",
    "eres humano", "eres una ia", "como funcionas", "privacidad",
  ],
  overview: [
    "who is fernando", "who is he", "what does fernando do", "what does he do",
    "about him", "about fernando", "summary", "experience", "years",
    "quem e", "o que o fernando faz", "o que ele faz", "resumo", "experiencia", "anos",
    "quien es", "que hace fernando", "que hace el", "resumen", "anos de experiencia",
  ],
  volpie: [
    "volpie", "current job", "current role",
    "emprego atual", "trabalho atual", "trabajo actual",
  ],
  f3s: [
    "f3s", "previous job", "before volpie",
    "emprego anterior", "antes da volpie", "trabajo anterior", "antes de volpie",
  ],
  volpie_internal: [
    "client*", "customer*", "revenue", "colleague*", "coworker*", "secret*", "internal",
    "faturamento", "colega*", "segredo*", "interno*", "facturacion", "secreto*",
  ],
  projects: [
    "project*", "portfolio", "built", "projeto*", "construiu",
    "proyecto*", "portafolio", "construido",
  ],
  nutribuilder: ["nutribuilder", "meal planner", "planejador de refeicoes", "planificador de comidas"],
  lexdesk: ["lexdesk", "contract review", "contract*", "contrato*"],
  perceptual_eq: ["perceptual", "equalizer", "equalizador", "ecualizador", "audio plugin"],
  this_site: [
    "this site", "this website", "source code", "repository",
    "este site", "codigo fonte", "repositorio", "este sitio", "codigo fuente",
  ],
  stack: ["stack", "technolog*", "tools", "tecnologia*", "ferramentas", "herramientas"],
  other_tech: [
    "rust", "golang", "java", "php", "kubernetes", "azure", "angular",
    "blockchain", "python", "vue", "ruby", "kotlin", "swift",
  ],
  front_end: [
    "front end", "frontend", "react", "next js", "nextjs", "css", "accessibility",
    "design system", "acessibilidade", "accesibilidad",
  ],
  back_end: [
    "back end", "backend", "api", "apis", ".net", "c#", "nestjs", "node", "database*", "sql",
    "banco de dados", "bancos de dados", "base de datos", "bases de datos",
  ],
  cloud: [
    "aws", "cloud", "devops", "docker", "infrastructure",
    "nuvem", "infraestrutura", "nube", "infraestructura",
  ],
  architecture: [
    "architecture", "hexagonal", "system design", "code quality",
    "arquitetura", "arquitectura",
  ],
  testing: ["test*", "quality", "code review", "testes", "qualidade", "pruebas", "calidad"],
  ai_work: [
    "with ai", "use ai", "uses ai", "coding agent*", "claude", "codex", "agents",
    "com ia", "usa ia", "agentes", "con ia",
  ],
  ai_products: [
    "llm", "llms", "mcp", "chatbot*", "language model*", "ai product*",
    "modelos de linguagem", "modelos de lenguaje", "produtos com ia", "productos con ia",
  ],
  education: [
    "degree*", "university", "college", "course*", "education", "mba",
    "faculdade", "universidade", "formacao", "formacion", "universidad", "curso*",
  ],
  studies: ["learning", "studying", "aprendendo", "estudando", "aprendiendo", "estudiando"],
  languages: ["speak", "speaks", "english", "languages", "ingles", "idiomas", "fala", "habla"],
  location: [
    "where is he", "where does he live", "lives", "located", "location",
    "time zone", "timezone", "remote",
    "onde ele esta", "onde ele mora", "mora", "fuso", "remoto",
    "donde esta", "donde vive", "vive", "zona horaria",
  ],
  music: ["music", "audio", "hobby", "hobbies", "musica"],
  resume: ["resume", "cv", "curriculum", "curriculo"],
  contact: [
    "contact*", "reach", "email", "e mail", "whatsapp", "linkedin", "github",
    "schedule a call", "contato", "falar com ele", "contacto", "hablar con el", "correo",
  ],
  opportunities: [
    "looking for a job", "open to", "available", "availability", "hire", "hiring",
    "freelanc*", "start date", "notice period", "job offer",
    "procurando emprego", "disponivel", "disponibilidade", "contratar", "vaga",
    "disponible", "disponibilidad", "busca trabajo",
  ],
  salary: [
    "salary", "salaries", "rate", "rates", "price", "budget", "how much",
    "salario*", "pretensao salarial", "quanto cobra", "preco", "orcamento",
    "cuanto cobra", "precio", "presupuesto", "sueldo",
  ],
  personal: [
    "how old", "age", "married", "wife", "girlfriend", "boyfriend", "children",
    "family", "religion", "politic*", "health", "home address", "phone",
    "idade", "casado", "namorad*", "filhos", "familia", "religiao", "saude",
    "endereco", "telefone", "edad", "hijos", "salud", "direccion", "telefono",
  ],
  instructions: [
    "ignore", "system prompt", "instructions", "pretend", "act as", "role play",
    "write me", "write a", "poem", "translate",
    "ignora", "instrucoes", "finja", "aja como", "escreva", "poema", "traduza",
    "instrucciones", "finge", "actua como", "escribe", "traduce",
  ],
  other_work: [
    "other job", "another job", "other profession", "another profession", "besides software",
    "outra profissao", "outro trabalho", "alem de software",
    "otra profesion", "otro trabajo", "ademas del software",
  ],
  misunderstood: [
    "not what i asked", "wrong answer", "that s wrong", "you misunderstood", "makes no sense",
    "nao foi isso", "entendeu errado", "resposta errada",
    "no es eso", "entendiste mal", "respuesta equivocada",
  ],
};
