import { useId, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { repoUrl } from '../data/product.js'
import Link from './Link.jsx'
import './FailoverTrace.css'

const scenarios = [
  {
    label: 'Primary down',
    attempts: [
      { provider: 'primary', model: 'primary-chat', code: 503, status: 'Unavailable' },
      { provider: 'backup', model: 'backup-chat', code: 200, status: 'OK' },
    ],
    result: 'backup-chat',
    announcement: 'Primary returned 503. Backup returned 200 and served the request.',
  },
  {
    label: 'Primary healthy',
    attempts: [{ provider: 'primary', model: 'primary-chat', code: 200, status: 'OK' }],
    result: 'primary-chat',
    announcement: 'Primary returned 200 and served the request.',
  },
]

export default function FailoverTrace() {
  const id = useId()
  const [active, setActive] = useState(0)
  const scenario = scenarios[active]

  return (
    <figure className="failover-trace" aria-labelledby={`${id}-title`}>
      <figcaption className="failover-trace-heading">
        <strong id={`${id}-title`}>Failover trace</strong>
        <span>Replay · local mocks</span>
      </figcaption>

      <div className="failover-trace-request">
        <code>
          <b>POST</b> /v1/chat/completions
        </code>
        <code>
          <span>model</span> support-chat
        </code>
      </div>

      <div className="failover-trace-modes" role="group" aria-label="Replay scenario">
        {scenarios.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === active}
            aria-controls={`${id}-result`}
            onClick={() => setActive(index)}
          >
            {label}
          </button>
        ))}
      </div>

      <div id={`${id}-result`}>
        <ol className="failover-trace-attempts" role="list" aria-label="Provider attempts">
          {scenario.attempts.map(({ provider, model, code, status }) => (
            <li key={provider}>
              <span className="failover-trace-provider">
                {provider}
                <code>{model}</code>
              </span>
              <span className="failover-trace-status" data-code={code}>
                <code>{code}</code> {status}
              </span>
            </li>
          ))}
        </ol>
        <div className="failover-trace-footer">
          <span>
            Returned <code>{scenario.result}</code>
          </span>
          <Link
            href={`${repoUrl}/blob/ddeb331528d27e5a82bf2b25012475ff73c9e352/cmd/gateway/demo.go`}
          >
            Demo source <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <span className="sr-only" role="status">
        {scenario.announcement}
      </span>
    </figure>
  )
}
