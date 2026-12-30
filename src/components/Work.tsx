import { useState } from 'react'
import {
  Bot,
  Check,
  CodeXml,
  Database,
  FileText,
  GraduationCap,
  Heart,
  Layers3,
  Minus,
  Plus,
  Search,
} from 'lucide-react'

const projects = [
  {
    title: 'Playwright Lab',
    theme: 'browser',
    source: 'https://github.com/sparkcubelabs/playwright-lab',
    tags: ['Playwright', 'React', 'Storybook'],
    text: 'A release board that tracks builds, open bugs, and who approved each release.',
    detail:
      'What happens if QA reopens a blocking bug while someone is approving a release? I check that the board refuses the outdated approval in Chromium, Firefox, and WebKit. A failing trace shows me where the workflow broke.',
  },
  {
    title: 'API Testing Lab',
    theme: 'api',
    source: 'https://github.com/sparkcubelabs/api-quality-engineering-portfolio',
    tags: ['TypeScript', 'HTTP', 'Playwright'],
    text: 'A test suite for a local AI model’s HTTP API, covering reliability, speed, and error handling.',
    detail:
      'I send invalid input to check how the service fails. For streaming responses, I measure how long it takes to get the first token and how fast the rest arrive. I use Grafana to investigate slow runs.',
  },
  {
    title: 'Local AI Assistant',
    theme: 'ai',
    tags: ['Ollama', 'Python', 'RAG'],
    text: 'A personal knowledge base that answers questions from local documents and points to its sources.',
    detail:
      'I use synthetic documents to test retrieval, conflicting versions, and missing evidence. When the source is missing, I want the assistant to tell me what it could not verify. My private documents stay on my own hardware.',
  },
] as const

function ProjectArt({ theme }: { theme: (typeof projects)[number]['theme'] }) {
  return (
    <div aria-hidden="true" className={'project-art ' + theme}>
      {theme === 'browser' ? (
        <div className="window">
          <div className="window-bar">
            <i />
            <i />
            <i />
          </div>
          <div className="checks">
            {['Chromium', 'Firefox', 'WebKit'].map((label) => (
              <span key={label}>
                <Check size={16} /> {label}
                <i />
              </span>
            ))}
          </div>
        </div>
      ) : theme === 'api' ? (
        <div className="window">
          <div className="window-bar">
            <i />
            <i />
            <i />
          </div>
          <div className="request">
            <b>GET</b> /api/tests
          </div>
          <code>
            <span>200 OK</span> <br />
            {'{ "passed": '}
            <em>true</em>
            {' }'}
          </code>
        </div>
      ) : (
        <div className="graph">
          <Bot size={48} />
          <div>
            <FileText />
            <Search />
            <Database />
            <Layers3 />
          </div>
        </div>
      )}
    </div>
  )
}
export function Projects() {
  return (
    <section className="section wrap" id="projects" aria-labelledby="project-title" tabIndex={-1}>
      <h2 id="project-title">
        Selected <span>projects</span>
      </h2>
      <div className="project-list">
        {projects.map((p) => (
          <article key={p.title}>
            <ProjectArt theme={p.theme} />
            <div className="card-copy">
              <h3>{p.title}</h3>
              <p>{p.text}</p>
              <ul className="tags">
                {p.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <details>
                <summary>
                  <span>How I test it</span>
                  <span className="sr-only"> — {p.title}</span>
                  <Plus size={19} />
                  <Minus size={19} />
                </summary>
                <p>{p.detail}</p>
                {'source' in p && (
                  <a className="source-link" href={p.source} target="_blank" rel="noopener noreferrer">
                    <CodeXml aria-hidden="true" size={18} />
                    View {p.title} source
                  </a>
                )}
              </details>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

const topics = [
  {
    label: 'Engineering',
    icon: CodeXml,
    heading: 'From interface to deployment',
    story:
      'I build web apps with TypeScript, from the first click in the browser to the database query behind it. I automate tests and deployments so I can catch problems early.',
    list: [
      'TypeScript, React & Next.js',
      'Node.js & Express.js',
      'PostgreSQL & MongoDB',
      'Jenkins & GitHub Actions',
    ],
  },
  {
    label: 'Education',
    icon: GraduationCap,
    heading: 'From mechatronics to software',
    story:
      'I earned my bachelor’s and master’s degrees in Mechatronics Engineering. After completing a coding bootcamp, I transitioned into a career as a Fullstack TypeScript Developer.',
    list: [
      'B.Sc. & M.Sc. in Mechatronics Engineering',
      'ISTQB Foundation Level',
      'AWS Certified Cloud Practitioner',
    ],
  },
  {
    label: 'Off the clock',
    icon: Heart,
    heading: 'From chessboards to speedcubes',
    story:
      'I love the quiet calculation of chess and Go and the race against the clock when I solve a Rubik’s Cube. I also play padel and finished the Berlin Marathon in 2026.',
    list: ['Chess & Go', 'Speedcubing', 'Padel', 'Distance running'],
  },
] as const
export function About() {
  const [selected, setSelected] = useState(0)
  const topic = topics[selected]
  return (
    <section className="about" id="about" tabIndex={-1} aria-labelledby="about-title">
      <span id="aboutme" className="legacy-target" aria-hidden="true" />
      <span id="myskills" className="legacy-target" aria-hidden="true" />
      <div className="section wrap about-layout">
        <div>
          <h2 id="about-title">
            About <span>me</span>
          </h2>
          <p>
            I built the first version of this site for a coding bootcamp in 2019. Today I’m a fullstack
            engineer in Berlin, and this portfolio has its own test suite.
          </p>
          <div className="topics" role="group" aria-label="About me topics">
            {topics.map(({ label, icon: Icon }, index) => (
              <button
                type="button"
                key={label}
                aria-controls="topic"
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </div>
        </div>
        <div id="topic" aria-live="polite">
          <h3>{topic.heading}</h3>
          <p>{topic.story}</p>
          <ul>
            {topic.list.map((label) => (
              <li key={label}>
                <Check size={17} />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
