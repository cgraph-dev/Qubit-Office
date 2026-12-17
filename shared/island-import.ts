// Local file previews only. No plugin loading, command dispatch, or remote lookups.
import { maskSecrets } from './activity';

type Snapshot = { source: string; summary: string }
type Row = Record<string, unknown>

const MAX_BYTES = 256 * 1024
const MAX_SUMMARY = 1500

function row(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function field(value: unknown, limit = 100): string {
  if (typeof value !== 'string') return ''
  const clean = maskSecrets(value.replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ').trim())
  if (clean.length <= limit) return clean
  return clean.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/, '') + '…'
}

function preview(source: string, lines: string[]): Snapshot {
  const summary = lines.filter(Boolean).join('\n')
  if (!summary) throw new TypeError('empty_snapshot')
  if (summary.length <= MAX_SUMMARY) return { source, summary }
  return { source, summary: summary.slice(0, MAX_SUMMARY - 1).replace(/[\uD800-\uDBFF]$/, '') + '…' }
}

function consensus(text: string): Snapshot {
  const headings = ['Current Phase', 'Active Projects', 'Next Action', 'Priority Issues']
  const values = new Map<string, string[]>()
  let section: string[] | undefined
  for (const line of text.split('\n')) {
    if (/^\s*#/.test(line)) {
      const title = line.match(/^##\s+(.+?)\s*$/)?.[1]
      section = undefined
      if (title && headings.includes(title)) {
        section = []
        values.set(title, section)
      }
    } else if (section) section.push(line)
  }
  if (!values.has('Current Phase') || !values.has('Next Action')) throw new TypeError('invalid_consensus')
  return preview('Autonomous Company', headings.map(key => {
    const value = field(values.get(key)?.join(' '), 330)
    return value && key + ': ' + value
  }))
}

// project.yaml has simple top-level metadata alongside arbitrary nested team data.
// Read just those lines. Do not construct YAML objects or resolve references.
function project(text: string): Snapshot {
  const keys = ['project_id', 'name', 'status', 'product_id']
  const fields = new Map<string, string>()
  for (const line of text.split('\n')) {
    if (/^(---|\.\.\.)(?:\s|$)/.test(line)) throw new TypeError('multiple_documents')
    const match = line.match(/^([a-z_]+):[ \t]+(.*)$/)
    if (!match || !keys.includes(match[1])) continue
    const key = match[1]
    let value = match[2].trim()
    if (fields.has(key)) throw new TypeError('ambiguous_metadata')
    if (value.startsWith("'") && /^'(?:[^']|'')*'$/.test(value)) value = value.slice(1, -1).replace(/''/g, "'")
    else if (value.startsWith('"') && /^"[^"\\]*"$/.test(value)) value = value.slice(1, -1)
    else {
      value = value.replace(/\s+#.*$/, '').trim()
      if (!value || /^[!&*|>{}\[\]#"'%]/.test(value) || /^(null|~)$/i.test(value)) continue
    }
    const clean = field(value, 200)
    if (clean) fields.set(key, clean)
  }
  if (!keys.slice(0, 3).every(key => fields.has(key))) throw new TypeError('invalid_project')
  return preview('OneManCompany', keys.filter(key => fields.has(key)).map(key => key + ': ' + fields.get(key)))
}

// Preserve the raw paper-test units. Keep holdout results separate from validation.
function researchFold(fold: unknown, phase: 'validation' | 'holdout'): string {
  if (!row(fold) || typeof fold.fold !== 'number' || !Number.isSafeInteger(fold.fold) || fold.fold < 1)
    throw new TypeError('invalid_fold')
  const name = field(fold.name, 50)
  const start = field(fold.test_start, 32)
  const end = field(fold.test_end, 32)
  const metrics = row(fold.test) ? fold.test.metrics : null
  if (!name || !start || !end || !row(metrics) || !Number.isFinite(metrics.total_return))
    throw new TypeError('invalid_fold')
  const lines = [phase + ' ' + fold.fold, name, start + ' – ' + end]
  for (const key of ['total_return', 'max_drawdown', 'sharpe']) {
    if (Number.isFinite(metrics[key])) lines.push(key + '=' + metrics[key])
  }
  return lines.join(' · ')
}

function classroom(data: Row): Snapshot {
  if (data.formatVersion !== 1) throw new TypeError('invalid_version')
  if (row(data.stage) && Array.isArray(data.scenes)) {
    const name = field(data.stage.name)
    if (!name) throw new TypeError('invalid_classroom')
    const lines = [[name, field(data.stage.language, 32)].filter(Boolean).join(' · '), field(data.stage.description, 250)]
    for (const scene of data.scenes.slice(0, 8)) {
      if (!row(scene)) continue
      const title = field(scene.title)
      const kind = field(scene.type, 24)
      if (title && kind) lines.push(kind + ' · ' + title)
    }
    return preview('OpenMAIC', lines)
  }
  const definition = data.definition
  if (!row(definition) || !field(data.id) || data.id !== definition.id || !field(definition.title))
    throw new TypeError('invalid_training_project')
  return preview('OpenMAIC', [field(data.id), field(definition.title), field(definition.language, 32)])
}

function jsonSnapshot(data: unknown): Snapshot {
  if (!row(data)) throw new TypeError('invalid_snapshot')
  if (data.kind === 'walk_forward') {
    if (!Array.isArray(data.folds)) throw new TypeError('invalid_report')
    const lines = data.folds.slice(-4).map(fold => researchFold(fold, 'validation'))
    if (data.holdout != null) lines.push(researchFold(data.holdout, 'holdout'))
    return preview('Vibe-Trading', lines)
  }
  if ('formatVersion' in data && ('stage' in data || 'definition' in data)) return classroom(data)
  const layout = row(data.layout) ? data.layout : null
  const map = row(data.map) ? data.map : data
  const station = layout ?? map
  if (Array.isArray(station.rooms)) {
    const lines: string[] = []
    for (const room of station.rooms) {
      if (!row(room)) continue
      const name = field(room.name)
      const kind = field(layout ? room.style : room.type)
      if (!name || !kind) continue
      const links = !layout && Array.isArray(room.joinedTo)
        ? room.joinedTo.slice(0, 2).map(item => field(item, 45)).filter(Boolean)
        : []
      lines.push(name + ' · ' + kind + (links.length ? ' ↔ ' + links.join(', ') : ''))
      if (lines.length === 16) break
    }
    return preview('StarNet', lines)
  }
  const timeline = data.execution_timeline ?? data.timeline
  if (Array.isArray(timeline)) {
    const lines: string[] = []
    for (const event of timeline.slice(-6)) {
      if (!row(event)) continue
      const agent = field(event.agent, 45)
      const activity = field(data.execution_timeline ? event.status : event.action, 60)
      if (!agent || !activity) continue
      lines.push([agent, activity, data.execution_timeline && field(event.summary, 120)].filter(Boolean).join(' · '))
    }
    return preview('AgruAI', lines)
  }
  throw new TypeError('unsupported_snapshot')
}

/** Untrusted reference text. Render with textContent, then let the user review it. */
export function readTeamSnapshot(filename: string, content: string): Snapshot {
  if (typeof filename !== 'string' || typeof content !== 'string' || content.includes('\0')) throw new TypeError('invalid_snapshot')
  if (content.length > MAX_BYTES || new TextEncoder().encode(content).length > MAX_BYTES) throw new RangeError('snapshot_too_large')
  const text = content.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  if (/\.json$/i.test(filename)) {
    let data: unknown
    try { data = JSON.parse(text) } catch { throw new TypeError('invalid_json') }
    return jsonSnapshot(data)
  }
  if (/\.md$/i.test(filename)) return consensus(text)
  if (/\.ya?ml$/i.test(filename)) return project(text)
  throw new TypeError('unsupported_snapshot')
}
