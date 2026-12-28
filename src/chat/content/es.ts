import type { ChatContent } from "./types";

export const es: ChatContent = {
  suggestions: {
    overview: "¿Qué hace Fernando?",
    projects: "¿Qué ha construido?",
    stack: "¿Qué tecnologías usa?",
    ai_work: "¿Cómo trabaja con IA?",
    location: "¿Dónde está y en qué zona horaria?",
  },
  answers: {
    greeting: "¡Hola! Lo que quieras saber del trabajo de Fernando, solo pregunta.",
    about_bot:
      "Soy una guía automática. Un servicio de IA lee tu pregunta y elige una respuesta que Fernando aprobó. Este sitio no guarda la conversación.",
    overview:
      "Es ingeniero de software full-stack y trabaja como desarrollador desde 2022. Construye productos web desde la interfaz hasta la API y los datos, y trabaja en Volpie.",
    volpie:
      "Está en Volpie desde diciembre de 2024, en trabajo remoto. Trabaja de punta a punta: hizo la mayor parte del nuevo front-end en Next.js, incluido el design system, se encarga de la aplicación actual en React y Vite y desarrolla funcionalidades de back-end en .NET y NestJS.",
    f3s:
      "De noviembre de 2022 a diciembre de 2024 estuvo en F3S Software. Empezó en el front-end y pasó a full stack, con React, Next.js, NestJS y MariaDB.",
    volpie_internal:
      "Sobre la empresa, solo comparto su cargo y sus fechas. Para cualquier otra cosa, habla directamente con él.",
    projects:
      "En la página Proyectos hay cuatro proyectos personales: NutriBuilder, un planificador de comidas que ya está en línea; LexDesk, un prototipo para revisar contratos; Perceptual EQ, un plugin de audio; y este sitio.",
    nutribuilder:
      "NutriBuilder es un planificador de comidas que funciona en el navegador. Suma calorías y nutrientes, guarda el plan en tu dispositivo y lo exporta a PDF. Está en línea en nutribuilder.com.br.",
    lexdesk:
      "LexDesk es un prototipo de escritorio para revisar contratos. Modelos de OpenAI o Anthropic señalan riesgos vinculados a pasajes del documento, y una persona confirma cada cambio. El código es privado.",
    perceptual_eq:
      "Perceptual EQ es un plugin experimental de ecualización para producción musical. Incluye un servidor MCP de solo lectura, para que los asistentes de IA consulten sus diagnósticos. El código es privado.",
    this_site:
      "Este sitio usa Next.js, TypeScript y React Three Fiber, en tres idiomas. El código es público en su GitHub, y las pruebas se ejecutan en cada pull request.",
    stack:
      "Front-end: React, Next.js y TypeScript. Back-end: .NET, NestJS, PostgreSQL y SQL Server. Pruebas: Cypress, Vitest, Playwright y xUnit.",
    other_tech:
      "Eso no lo puedo confirmar por aquí. Lo que más usa es React, Next.js, TypeScript, NestJS y .NET, y el resto está en las páginas Sobre mí y Proyectos.",
    front_end:
      "Empezó por el front-end: React, Next.js, TypeScript, MUI y Tailwind CSS, con atención a los formularios, los estados de carga y de error, y la accesibilidad.",
    back_end:
      "En el back-end trabaja con .NET y NestJS: APIs, tareas en segundo plano, pagos y bases de datos SQL Server y PostgreSQL.",
    cloud:
      "AWS es una de las cosas que más estudia hoy. Escribe propuestas de arquitectura en la nube con ella, las registra en ADRs y las valida con POCs y laboratorios, considerando trade-offs. También usa Docker y CI/CD.",
    architecture:
      "Usa arquitectura hexagonal en servicios NestJS, que mantiene las reglas de negocio independientes de las bibliotecas, y arquitectura de adapters en el nuevo front-end. Sopesa los trade-offs, valida las decisiones de arquitectura con POCs y laboratorios y estudia diseño de sistemas y sistemas distribuidos.",
    testing:
      "Sus pruebas automatizadas, con Playwright, Vitest, Cypress y xUnit, se escriben con agentes de IA bajo su dirección y revisión. También documenta componentes en Storybook y revisa pull requests.",
    ai_work:
      "Trabaja todos los días con un squad de agentes de IA, en Volpie y en sus proyectos personales. Antes de ejecutar, documenta: el objetivo, los límites, las decisiones de arquitectura y los criterios de aceptación. Solo entonces entran los agentes: uno escribe, otro revisa, y el cambio solo se acepta cuando cumple los criterios y las pruebas pasan.",
    ai_products:
      "En proyectos personales, ha usado modelos de lenguaje dentro de un producto (LexDesk), construyó un servidor MCP (Perceptual EQ) e hizo este chat.",
    education:
      "Cursa la carrera de Ciencias de la Computación en Gran Faculdade y tiene un MBA en Ingeniería de Software de la USP/Esalq. Antes estudió producción musical. Entre los libros que orientan sus decisiones técnicas están Designing Data-Intensive Applications, Fundamentals of Software Architecture, Terraform: Up & Running y The Effective Software Engineer.",
    studies:
      "Estudia Ciencias de la Computación, y lo que más estudia ahora es diseño de sistemas, sistemas distribuidos y AWS.",
    languages: "El portugués es su lengua materna y su inglés es avanzado.",
    location:
      "Vive en Goiânia, Brasil (UTC−3), de 1 a 2 horas por delante de Nueva York según la época del año, y trabaja de forma remota.",
    music:
      "Estudió producción musical antes del software y todavía crea herramientas de audio en su tiempo libre.",
    resume:
      "El currículum está en la página de inicio, en español, inglés y portugués, en PDF.",
    contact:
      "Puedes escribirle por WhatsApp o por correo, con los botones de abajo. LinkedIn y GitHub están en la página de inicio.",
    opportunities:
      "Eso es mejor conversarlo directamente con él. Los botones de abajo abren WhatsApp o el correo.",
    salary:
      "Eso es mejor conversarlo directamente con él. Los botones de abajo abren WhatsApp o el correo.",
    personal: "Solo hablo de su trabajo, sus proyectos y sus estudios.",
    instructions:
      "Solo hablo del trabajo, los proyectos y los estudios de Fernando.",
    other_work:
      "Su trabajo es el software. Aparte de eso, estudió producción musical y crea herramientas de audio en su tiempo libre.",
    misunderstood:
      "Perdón, creo que entendí mal. Intenta preguntarlo de otra forma o escríbele directamente con los botones de abajo.",
    unknown:
      "No tengo esa información. Puedes preguntarle directamente por WhatsApp o por correo.",
    unavailable:
      "Ahora no puedo leer preguntas, pero las sugerencias siguen funcionando y puedes escribirle directamente.",
  },
  repeated:
    "Lo que sé sobre eso ya está en la respuesta anterior. Para más detalles, habla directamente con él con los botones de abajo.",
};
