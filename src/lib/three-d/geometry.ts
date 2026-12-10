import type { Geometry, ModelPart, Rgba, Vec3 } from '../../types/model'

export function createGeometry(): Geometry {
  return { positions: [], normals: [], colors: [], lines: [] }
}

export function pushVertex(g: Geometry, p: Vec3, n: Vec3, color: Rgba): void {
  g.positions.push(p[0], p[1], p[2])
  g.normals.push(n[0], n[1], n[2])
  g.colors.push(color[0], color[1], color[2], color[3])
}

/** Two triangles a-b-c and a-c-d sharing one flat normal. */
export function pushQuad(
  g: Geometry,
  a: Vec3,
  b: Vec3,
  c: Vec3,
  d: Vec3,
  n: Vec3,
  color: Rgba,
): void {
  for (const p of [a, b, c, a, c, d]) pushVertex(g, p, n, color)
}

export function pushLine(g: Geometry, a: Vec3, b: Vec3): void {
  g.lines.push(a[0], a[1], a[2], b[0], b[1], b[2])
}

/** Collects parts by id so a builder can return to a part it started earlier. */
export function createPartSet() {
  const parts = new Map<string, ModelPart>()
  return {
    part(id: string, lift: number): ModelPart {
      const existing = parts.get(id)
      if (existing) return existing
      const created: ModelPart = { id, lift, ...createGeometry() }
      parts.set(id, created)
      return created
    },
    add(part: ModelPart): void {
      parts.set(part.id, part)
    },
    list(): ModelPart[] {
      return [...parts.values()]
    },
  }
}
