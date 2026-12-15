/** Shared types for story-driven lessons: data in, isometric scene out. */
export type Status = 'idle' | 'running' | 'ok' | 'fail' | 'skipped'
export type Tag = 'trigger' | 'build' | 'test' | 'deploy' | 'problem' | 'idea' | 'result'
export type Hue = 'violet' | 'butter' | 'sky' | 'peach' | 'mint'
export type Unit = 'count' | 's' | 'min' | 'pct' | 'x'

/** Text params: a value like "t:nodes.test" is translated before interpolation. */
export type TextParams = Record<string, string | number>
export interface Chip { key: string; params?: TextParams }

export interface Metric { id: string; n: number | null; unit: Unit; state: Status }

/** A small live gauge (0-100+) and a short note shown above a node. */
export interface NodeExtras { gauge?: number; note?: Chip }
export interface RouteNode extends NodeExtras { id: string; icon: string; hue: Hue; status: Status; chip?: Chip; labelKey?: string }
export interface RouteState { kind: 'route'; nodes: RouteNode[]; at: number; commit: string }

export interface FleetServer extends NodeExtras { id: string; icon?: string; hue: Hue; status: Status; chip?: Chip; stack?: number; traffic: number; labelKey?: string }
export interface FleetState {
  kind: 'fleet'
  lb: NodeExtras & { id: string; icon: string; hue: Hue; status: Status; chip?: Chip; labelKey?: string; stack?: number }
  servers: FleetServer[]
}
export type SceneState = RouteState | FleetState

export interface Step {
  /** Unique within a story (React key). */
  key: string
  /** i18n key under the lesson's text base. Defaults to `key`. */
  text?: string
  tag: Tag
  scene: SceneState
  metrics: Metric[]
  params?: TextParams
  /** 1-based lines of the lesson's code listing that this step is about. */
  lines?: number[]
}

export type ParamValue = string | number | boolean
export type Params = Record<string, ParamValue>

export type Control =
  | { id: string; kind: 'select'; options: string[] }
  | { id: string; kind: 'toggle' }
  | { id: string; kind: 'slider'; min: number; max: number; step: number; unit: Unit }

export interface Lesson {
  id: string
  minutes: number
  /** i18n path holding `<text>.{short,title,body,changed}`. Defaults to `lessons.<id>.steps`. */
  textBase?: string
  controls: Control[]
  defaults: Params
  story: (p: Params) => Step[]
  /** Optional code listing shown under the step text; its highlighted lines follow `Step.lines`. */
  code?: { lang: string; source: (p: Params) => string }
}

export interface Chapter { id: string; lessons: Lesson[] }
