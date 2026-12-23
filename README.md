# CV Analyzer

Analiza un CV con IA y recibe **las correcciones marcadas sobre tu propio PDF**, con un puntaje y propuestas para reescribirlas.

![Pantalla de inicio de CV Analyzer](docs/landing.png)

[![CI](https://github.com/maurolores92/ai-cv-analyzer/actions/workflows/ci.yml/badge.svg)](https://github.com/maurolores92/ai-cv-analyzer/actions/workflows/ci.yml)

## Qué hace

- **Marca el PDF original:** cada corrección se numera y subraya en el lugar exacto del CV.
- **Propone cómo reescribirlo:** muestra lo que dice hoy y una alternativa, con huecos como `[X %]` en lugar de datos inventados.
- **Puntúa cuatro criterios:** estructura, logros, claridad y relevancia.
- **Compara con una oferta (opcional):** indica qué palabras clave aparecen y cuáles faltan.
- **Señala lo que ya funciona**, para que no lo borres.
- **Exporta el informe:** cópialo o descárgalo en Markdown.
- Incluye un CV ficticio para probarlo, diseño adaptable y modo oscuro según el sistema.

## Stack

| Área           | Tecnología                                      |
| -------------- | ----------------------------------------------- |
| Framework      | Next.js 16 (App Router), React 19, TypeScript 6 |
| Estilos        | Tailwind CSS 4                                  |
| IA             | AI SDK 7 con Groq (`openai/gpt-oss-120b`)       |
| Lectura de PDF | PDF.js 6, en el navegador                       |
| Validación     | Zod 4                                           |
| Calidad        | Vitest 5, ESLint 10, Prettier, GitHub Actions   |

## Empezar

Necesitas Node.js 22.13 o superior y una [clave gratuita de Groq](https://console.groq.com/keys).

```bash
git clone https://github.com/maurolores92/ai-cv-analyzer.git
cd ai-cv-analyzer
npm install
cp .env.example .env.local
```

Añade tu clave a `.env.local` y arranca la aplicación:

```bash
npm run dev
```

Estará disponible en <http://localhost:3000>.

| Variable       | Obligatoria | Descripción                                              |
| -------------- | ----------- | -------------------------------------------------------- |
| `GROQ_API_KEY` | Sí          | Clave de la API de Groq. Solo se usa en el servidor.     |
| `GROQ_MODEL`   | No          | Modelo que se usará. Por defecto, `openai/gpt-oss-120b`. |

## Cómo funciona

```mermaid
flowchart LR
  PDF["CV en PDF"] -->|PDF.js en el navegador| Texto["Texto con posiciones"]
  Texto -->|Solo el texto| API["/api/analysis"]
  Oferta["Oferta (opcional)"] --> API
  API -->|Esquema JSON estricto| Groq
  Groq -->|Correcciones con citas literales| Marcas["Búsqueda de cada cita"]
  Texto --> Marcas
  Marcas --> Informe["PDF marcado e informe"]
```

### Decisiones técnicas

- **Respuesta con estructura garantizada.** Un único esquema de Zod define lo que devuelve el modelo, valida la respuesta y genera los tipos de la interfaz.
- **Las citas se comprueban.** El modelo devuelve fragmentos literales y la aplicación los busca en el PDF. Si uno no existe, no se marca.
- **Las cifras inventadas se quitan.** Si una propuesta trae un número que no está en el CV, el código lo cambia por un hueco para completar.
- **La búsqueda tolera el formato.** Compara solo letras y números, así que los saltos de línea, guiones, viñetas y tildes no impiden encontrar una cita.
- **El puntaje total se calcula en el código**, no lo decide el modelo, y siempre coincide con sus partes.
- **El PDF no sale del navegador.** A Groq se envía su texto, que incluye los datos personales que contenga. La aplicación no lo guarda.

### Estructura

```text
src/
├── app/          Rutas, estilos globales y endpoint de la API
├── components/   Componentes compartidos
├── features/     Funcionalidades: landing, resume, analysis y report
├── lib/          Lógica pura y esquemas compartidos entre cliente y servidor
└── server/       Prompt, llamada al modelo y errores del proveedor
```

## Scripts

| Comando             | Acción                            |
| ------------------- | --------------------------------- |
| `npm run dev`       | Inicia el servidor de desarrollo  |
| `npm run build`     | Genera la versión de producción   |
| `npm test`          | Ejecuta los tests                 |
| `npm run lint`      | Analiza el código con ESLint      |
| `npm run typecheck` | Comprueba los tipos               |
| `npm run format`    | Da formato al código con Prettier |

## Limitaciones

- El CV debe ser un PDF con texto, de hasta 10 MB y 15.000 caracteres. Los escaneados no se pueden leer.
- El puntaje es orientativo: lo estima un modelo y puede variar entre análisis.
- El límite de uso por visitante se guarda en la memoria de cada instancia del servidor: frena el abuso ocasional, pero no es una cuota estricta.

## Autor

**Mauricio Lores** · [GitHub](https://github.com/maurolores92) · [LinkedIn](https://www.linkedin.com/in/mauriciolores/)

## Licencia

[MIT](LICENSE)
