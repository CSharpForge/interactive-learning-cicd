import { useTranslation } from 'react-i18next'
import { Icon } from './Icon'
import { poly, project } from './iso'
import { NODES, type NodeId, type NodeStatus, type PipelineStep } from './pipelineSteps'
import './iso.css'

/** Floor positions (world units) of each node: a zig-zag that fits phones and desktops. */
const POS: Record<NodeId, { x: number; y: number }> = {
  dev: { x: 0, y: 0 },
  repo: { x: 4, y: 0 },
  build: { x: 4, y: 4 },
  test: { x: 8, y: 4 },
  deploy: { x: 8, y: 8 },
}
const HUE: Record<NodeId, string> = { dev: 'violet', repo: 'butter', build: 'sky', test: 'peach', deploy: 'mint' }
const S = 0.65 // half footprint
const H = 0.7 // block height

function Badge({ status, cx, cy }: { status: NodeStatus; cx: number; cy: number }) {
  if (status === 'idle') return null
  return (
    <g className={`badge badge--${status}`} transform={`translate(${cx} ${cy})`}>
      <circle r="11" />
      {status === 'ok' && <path d="M-5 0.5l3.5 3.5L5.5-3.5" />}
      {status === 'fail' && <path d="M-4-4l8 8M4-4l-8 8" />}
      {status === 'skipped' && <path d="M-5 0h10" />}
      {status === 'running' && (
        <>
          <circle className="dot d1" cx="-5" cy="0" r="1.8" />
          <circle className="dot d2" cx="0" cy="0" r="1.8" />
          <circle className="dot d3" cx="5" cy="0" r="1.8" />
        </>
      )}
    </g>
  )
}

function Block({ id, status, label }: { id: NodeId; status: NodeStatus; label: string }) {
  const { x, y } = POS[id]
  const p = (dx: number, dy: number, z: number) => project(x + dx, y + dy, z)
  const top = [p(-S, -S, H), p(S, -S, H), p(S, S, H), p(-S, S, H)]
  const left = [p(-S, S, H), p(S, S, H), p(S, S, 0), p(-S, S, 0)]
  const right = [p(S, S, H), p(S, -S, H), p(S, -S, 0), p(S, S, 0)]
  const c = project(x, y, H)
  const front = p(S, S, 0)
  const w = Math.max(64, label.length * 7.6 + 24)
  return (
    <g className={`iso iso--${HUE[id]}`} data-status={status}>
      <polygon className="iso__face iso__left" points={poly(left)} />
      <polygon className="iso__face iso__right" points={poly(right)} />
      <polygon className="iso__face iso__top" points={poly(top)} />
      {status === 'running' && <polygon className="iso__pulse" points={poly(top)} />}
      <g transform={`translate(${c.x - 13} ${c.y - 13}) scale(1.08)`} className="iso__icon"><Icon name={id === 'dev' ? 'laptop' : id} size={24} /></g>
      <g transform={`translate(${c.x} ${front.y + 20})`} className="iso__label">
        <rect x={-w / 2} y="-13" width={w} height="26" rx="13" />
        <text textAnchor="middle" dominantBaseline="central">{label}</text>
      </g>
      <Badge status={status} cx={top[1].x + 4} cy={top[1].y - 6} />
    </g>
  )
}

interface Props {
  step: PipelineStep
  commit: string
}

export function IsoScene({ step, commit }: Props) {
  const { t } = useTranslation()
  const at = POS[step.at]
  const pk = project(at.x, at.y, H + 1.05)

  const grid: React.ReactNode[] = []
  for (let i = -2; i <= 10; i++) {
    const a = project(i, -2), b = project(i, 10), c = project(-2, i), d = project(10, i)
    grid.push(<line key={`x${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />, <line key={`y${i}`} x1={c.x} y1={c.y} x2={d.x} y2={d.y} />)
  }

  const lanes = NODES.slice(0, -1).map((id, i) => {
    const next = NODES[i + 1]
    const a = project(POS[id].x, POS[id].y), b = project(POS[next].x, POS[next].y)
    const s = step.statuses[next]
    const lit = s === 'running' || s === 'ok' || s === 'fail'
    return (
      <g key={id} className={`lane ${lit ? 'lane--lit' : ''}`}>
        <line className="lane__bed" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        <line className="lane__dash" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
      </g>
    )
  })

  return (
    <svg className="iso-scene" viewBox="0 0 360 500" role="img" aria-label={t('scene.alt')}>
      <g className="iso-grid">{grid}</g>
      {lanes}
      {NODES.map((id) => (
        <Block key={id} id={id} status={step.statuses[id]} label={t(`nodes.${id}`)} />
      ))}
      <g className="packet" style={{ transform: `translate(${pk.x}px, ${pk.y}px)` }}>
        <line className="packet__string" x1="0" y1="0" x2="0" y2="34" />
        <circle className="packet__dot" r="11" />
        <path className="packet__mark" d="M-4 0h8M0-4v8" />
        <g transform="translate(18 0)">
          <rect x="0" y="-12" width="84" height="24" rx="12" className="packet__chip" />
          <text x="42" textAnchor="middle" dominantBaseline="central" className="packet__text">{commit}</text>
        </g>
      </g>
    </svg>
  )
}
