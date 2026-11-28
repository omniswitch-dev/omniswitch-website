import { Button, CodePanel, TextLink } from '../components/UI.jsx'
import FailoverTrace from '../components/FailoverTrace.jsx'
import { repoUrl } from '../data/product.js'
import './Home.css'

const routeConfig = `routes:
  support-chat:
    strategy: fallback
    variants:
      - provider: mock-primary
        model: primary-chat
        weight: 100
    fallback_targets:
      - provider: mock-backup
        model: backup-chat`

const capabilities = [
  {
    title: 'Route model requests',
    description:
      'Point an OpenAI-compatible client at one endpoint. Configure retries, weighted routes, and backup models in OmniSwitch.',
    href: '/docs#routing',
    link: 'Routing docs',
  },
  {
    id: 'agents',
    title: 'Control MCP tool calls',
    description:
      'Collect tools from multiple MCP servers behind one endpoint. Set policy for tool discovery and calls.',
    href: '/api#agents',
    link: 'MCP reference',
  },
  {
    title: 'Set limits for each workload',
    description:
      'Issue gateway keys, restrict model access, and set budgets. Apply guardrails to prompts and responses.',
    href: '/security',
    link: 'Security guide',
  },
  {
    title: 'Inspect a request',
    description:
      'See provider attempts and guardrail events in the dashboard. Expose Prometheus metrics and export traces over OTLP.',
    href: '/docs#observability',
    link: 'Tracing docs',
  },
]

export default function Home() {
  return (
    <div className="home">
      <section className="home-hero container" id="top" aria-labelledby="hero-title">
        <div className="home-hero-copy">
          <h1 id="hero-title" tabIndex={-1}>
            When a model fails, <em>take another route.</em>
          </h1>
          <p className="hero-description">
            OmniSwitch is a self-hosted gateway for model requests and MCP tools. Keep the same
            model name in your app. If the primary fails, OmniSwitch can try a backup and show both
            attempts in the trace.
          </p>
          <div className="hero-actions">
            <Button
              href="/quickstart#failover"
              variant="primary"
              arrow
              data-component-id="hero-run"
            >
              Run the failover demo
            </Button>
            <TextLink href={repoUrl} data-component-id="hero-github">
              Source on GitHub
            </TextLink>
          </div>
          <p className="hero-note">No provider API key needed.</p>
        </div>
        <FailoverTrace />
      </section>

      <section
        className="home-capabilities container"
        id="control"
        aria-labelledby="capabilities-title"
      >
        <h2 id="capabilities-title">What you can control</h2>
        <div className="home-capability-list">
          {capabilities.map(({ id, title, description, href, link }) => (
            <article className="home-capability" id={id} key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
              <TextLink href={href}>{link}</TextLink>
            </article>
          ))}
        </div>
      </section>

      <section className="home-route" id="routing" aria-labelledby="route-title">
        <div className="container home-route-layout">
          <div className="home-route-copy">
            <h2 id="route-title">Change the route in YAML.</h2>
            <p>
              The demo sends <code>support-chat</code> on every request. The gateway config decides
              which model answers. For streams, failover can happen up to the first upstream chunk.
            </p>
            <TextLink href={`${repoUrl}/blob/main/examples/failover/gateway.yaml`}>
              See the full example config
            </TextLink>
          </div>
          <CodePanel title="Route excerpt" language="YAML" code={routeConfig} />
        </div>
      </section>

      <section className="home-project container" id="beta" aria-labelledby="project-title">
        <div>
          <h2 id="project-title">An open-source gateway you can run yourself.</h2>
          <p>One Go binary. SQLite built in. Apache-2.0.</p>
        </div>
        <TextLink href="/docs#scope">See what’s in public beta</TextLink>
      </section>
    </div>
  )
}
