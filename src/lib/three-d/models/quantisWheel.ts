import type { ModelMesh } from '../../../types/model'
import { createPartSet } from '../geometry'
import type { Materials } from '../materials'
import { box, cylinder, lathe, type LathePoint } from '../primitives'

/** 2022+ F1 front wheel on an 18-inch rim, in millimetres. The axle runs along z. */
export function buildQuantisWheel(m: Materials): ModelMesh {
  const set = createPartSet()
  const r = m.rubber
  const s = m.stripe
  const tyre: LathePoint[] = [
    [229, -170, r],
    [262, -190, r],
    [298, -198, s, true],
    [318, -198, r, true],
    [342, -188, r],
    [356, -168, r],
    [360, -140, r, true],
    [360, 140, r, true],
    [356, 168, r],
    [342, 188, r],
    [318, 198, s, true],
    [298, 198, r, true],
    [262, 190, r],
    [229, 170, r],
  ]
  lathe(set.part('tyre', 0), tyre, 96)

  const g = set.part('rim', -170)
  const w = m.rim
  const rim: LathePoint[] = [
    [226, -168, w],
    [237, -176, w, true],
    [237, -160, w],
    [214, -150, w, true],
    [205, -120, w],
    [205, 150, w],
    [214, 160, w],
    [237, 168, w],
    [226, 172, w],
  ]
  lathe(g, rim, 96)
  cylinder(g, [0, 0, -140], 'z', 64, 22, 34, 48, m.rim)
  for (let i = 0; i < 10; i++)
    box(g, [136, 0, -140], [150, 17, 12], m.rim, {
      rotZ: (i / 10) * Math.PI * 2,
    })

  cylinder(set.part('nut', -330), [0, 0, -176], 'z', 40, 18, 36, 6, m.nut)
  cylinder(set.part('brake', 150), [0, 0, -10], 'z', 164, 86, 32, 72, m.disc)
  box(set.part('caliper', 240), [0, 156, -10], [128, 58, 84], m.caliper, {
    rotZ: -0.55,
  })
  cylinder(set.part('hub', 340), [0, 0, 110], 'z', 72, 0, 150, 48, m.upright)

  return {
    parts: set.list(),
    axis: 2,
    center: [0, 0, 0],
    radius: 380,
    floor: -360,
    grid: 100,
    shadow: 300,
  }
}
