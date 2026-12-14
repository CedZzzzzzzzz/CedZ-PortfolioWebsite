import type { ModelMesh, RenderMode } from '../../../types/model'
import {
  orbitCamera,
  projectToScreen,
  type Camera,
  type Orbit,
} from '../camera'
import { floorAt, partTransform, transformPoint } from '../explode'
import { hexToRgb, type SceneTokens } from '../materials'
import { createGlyphTexture } from './glyphAtlas'
import { uploadMesh, type MeshBuffers } from './meshBuffers'
import { createProgram, type Program } from './program'
import { createRenderTarget, type RenderTarget } from './renderTarget'
import * as shaders from './shaders'

export interface Frame {
  orbit: Orbit
  explode: number
  mode: RenderMode
  selected: string | null
  hovered: string | null
  tokens: SceneTokens
}

export interface Viewport {
  /** CSS pixels. */
  width: number
  height: number
  pixelRatio: number
}

const LIGHT_DIRECTION = (() => {
  const l = [0.42, 0.85, -0.45]
  const len = Math.hypot(l[0], l[1], l[2])
  return l.map((v) => v / len)
})()

/** Exploded models spread out, so the camera backs off to keep them in view. */
const fitRadius = (mesh: ModelMesh, explode: number) =>
  mesh.radius * (1 + explode * 0.55)

/** Draws one model with WebGL 1. Throws on construction when WebGL is unavailable. */
export class ModelRenderer {
  private readonly gl: WebGLRenderingContext
  private readonly scene: Program
  private readonly line: Program
  private readonly ground: Program
  private readonly post: Program
  private readonly quad: WebGLBuffer
  private readonly glyphs: WebGLTexture
  private target: RenderTarget | null = null
  private buffers: MeshBuffers | null = null
  private viewport: Viewport = { width: 0, height: 0, pixelRatio: 1 }
  private camera: Camera | null = null

  constructor(private readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false })
    if (!gl) throw new Error('WebGL is unavailable')
    this.gl = gl
    this.scene = createProgram(gl, shaders.SCENE_VERTEX, shaders.SCENE_FRAGMENT)
    this.line = createProgram(gl, shaders.LINE_VERTEX, shaders.LINE_FRAGMENT)
    this.ground = createProgram(
      gl,
      shaders.GROUND_VERTEX,
      shaders.GROUND_FRAGMENT,
    )
    this.post = createProgram(gl, shaders.POST_VERTEX, shaders.POST_FRAGMENT)
    const quad = gl.createBuffer()
    if (!quad) throw new Error('Could not create a vertex buffer')
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    )
    this.quad = quad
    this.glyphs = createGlyphTexture(gl)
  }

  get triangleCount(): number {
    return Math.round(this.buffers?.triangleCount ?? 0)
  }

  setMesh(mesh: ModelMesh): void {
    this.buffers?.dispose()
    this.buffers = uploadMesh(this.gl, mesh)
  }

  resize(viewport: Viewport): void {
    this.viewport = viewport
    const w = Math.max(1, Math.round(viewport.width * viewport.pixelRatio))
    const h = Math.max(1, Math.round(viewport.height * viewport.pixelRatio))
    if (this.canvas.width === w && this.canvas.height === h && this.target)
      return
    this.canvas.width = w
    this.canvas.height = h
    this.target?.dispose()
    this.target = createRenderTarget(this.gl, w, h)
  }

  render(frame: Frame): void {
    const { gl, target, buffers } = this
    if (!target || !buffers) return
    this.camera = orbitCamera(
      frame.orbit,
      fitRadius(buffers.mesh, frame.explode),
      this.viewport.width / this.viewport.height,
    )
    const bg = hexToRgb(frame.tokens.card)
    const post = frame.mode === 'halftone' || frame.mode === 'ascii'
    gl.bindFramebuffer(gl.FRAMEBUFFER, post ? target.framebuffer : null)
    gl.viewport(0, 0, target.width, target.height)
    if (post) gl.clearColor(0, 0, 0, 0)
    else gl.clearColor(bg[0], bg[1], bg[2], 1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(
      gl.SRC_ALPHA,
      gl.ONE_MINUS_SRC_ALPHA,
      gl.ONE,
      gl.ONE_MINUS_SRC_ALPHA,
    )
    this.drawScene(frame, this.camera, false)
    if (post) this.drawPost(frame, bg)
  }

  /** The id of the part under a CSS-pixel point, using the last rendered camera. */
  pick(x: number, y: number, frame: Frame): string | null {
    const { gl, target, buffers, camera } = this
    if (!target || !buffers || !camera) return null
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer)
    gl.viewport(0, 0, target.width, target.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.BLEND)
    this.drawScene(frame, camera, true)
    const pixel = new Uint8Array(4)
    const ratio = this.viewport.pixelRatio
    gl.readPixels(
      Math.round(x * ratio),
      Math.round(target.height - y * ratio),
      1,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      pixel,
    )
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return pixel[3] ? (buffers.parts[pixel[0] - 1]?.part.id ?? null) : null
  }

  /** Screen position (CSS pixels) of a part's centre in the last rendered frame. */
  partScreenPosition(id: string, explode: number): [number, number] | null {
    const entry = this.buffers?.parts.find((p) => p.part.id === id)
    if (!entry || !this.camera || !this.buffers) return null
    const world = transformPoint(
      entry.center,
      partTransform(entry.part, this.buffers.mesh.axis, explode),
    )
    return projectToScreen(
      this.camera.viewProjection,
      world,
      this.viewport.width,
      this.viewport.height,
    )
  }

  dispose(): void {
    const { gl } = this
    this.buffers?.dispose()
    this.target?.dispose()
    gl.deleteBuffer(this.quad)
    gl.deleteTexture(this.glyphs)
    for (const program of [this.scene, this.line, this.ground, this.post])
      gl.deleteProgram(program.handle)
  }

  private drawScene(frame: Frame, camera: Camera, pick: boolean): void {
    const { gl } = this
    const buffers = this.buffers
    if (!buffers) return
    const mesh = buffers.mesh
    const accent = hexToRgb(frame.tokens.ac)
    const blueprint = frame.mode === 'blueprint'
    const focus = frame.selected ?? frame.hovered
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)

    if (!pick) {
      const g = this.ground
      gl.depthMask(false)
      gl.useProgram(g.handle)
      gl.uniformMatrix4fv(g.uniform('uVP'), false, camera.viewProjection)
      gl.uniform1f(g.uniform('uY'), floorAt(mesh, frame.explode))
      gl.uniform1f(g.uniform('uSize'), mesh.radius * 3.2)
      gl.uniform1f(g.uniform('uShadow'), mesh.shadow)
      gl.uniform1f(g.uniform('uStep'), mesh.grid)
      gl.uniform3fv(g.uniform('uGrid'), hexToRgb(frame.tokens.mut))
      this.drawQuad(g)
      gl.depthMask(true)
    }

    const s = this.scene
    gl.useProgram(s.handle)
    const attributes = [
      s.attribute('aPos'),
      s.attribute('aNor'),
      s.attribute('aCol'),
    ]
    for (const a of attributes) gl.enableVertexAttribArray(a)
    gl.uniformMatrix4fv(s.uniform('uVP'), false, camera.viewProjection)
    gl.uniform3fv(s.uniform('uEye'), camera.eye)
    gl.uniform3fv(s.uniform('uLight'), LIGHT_DIRECTION)
    gl.uniform3fv(s.uniform('uAccent'), accent)
    gl.uniform3fv(s.uniform('uBg'), hexToRgb(frame.tokens.card))
    gl.uniform1f(s.uniform('uBlueprint'), blueprint ? 1 : 0)
    gl.uniform1f(s.uniform('uPick'), pick ? 1 : 0)
    // Push faces back a little so outlines win the depth test.
    gl.enable(gl.POLYGON_OFFSET_FILL)
    gl.polygonOffset(1, 1)
    buffers.parts.forEach((entry, i) => {
      const t = partTransform(entry.part, mesh.axis, frame.explode)
      gl.uniform3fv(s.uniform('uOff'), t.offset)
      gl.uniform1f(s.uniform('uScale'), t.scale)
      // Part index + 1 in the red channel; 0 means background.
      gl.uniform3fv(s.uniform('uPickColor'), [(i + 1) / 255, 0, 0])
      gl.uniform1f(s.uniform('uHighlight'), focus === entry.part.id ? 1 : 0)
      gl.uniform1f(
        s.uniform('uDim'),
        frame.selected && frame.selected !== entry.part.id ? 1 : 0,
      )
      const sources = [entry.positions, entry.normals, entry.colors]
      sources.forEach((buffer, k) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.vertexAttribPointer(
          attributes[k],
          k === 2 ? 4 : 3,
          gl.FLOAT,
          false,
          0,
          0,
        )
      })
      gl.drawArrays(gl.TRIANGLES, 0, entry.vertexCount)
    })
    for (const a of attributes) gl.disableVertexAttribArray(a)
    gl.disable(gl.POLYGON_OFFSET_FILL)
    if (pick || frame.mode === 'halftone' || frame.mode === 'ascii') return

    const l = this.line
    gl.useProgram(l.handle)
    const position = l.attribute('aPos')
    gl.enableVertexAttribArray(position)
    gl.uniformMatrix4fv(l.uniform('uVP'), false, camera.viewProjection)
    const fg = hexToRgb(frame.tokens.fg)
    for (const entry of buffers.parts) {
      if (!entry.lineVertexCount) continue
      const dim = frame.selected !== null && frame.selected !== entry.part.id
      const on = focus === entry.part.id
      const alpha = (blueprint ? 0.85 : on ? 0.45 : 0.1) * (dim ? 0.25 : 1)
      const c = blueprint || on ? accent : fg
      gl.uniform4fv(l.uniform('uColor'), [c[0], c[1], c[2], alpha])
      const t = partTransform(entry.part, mesh.axis, frame.explode)
      gl.uniform3fv(l.uniform('uOff'), t.offset)
      gl.uniform1f(l.uniform('uScale'), t.scale)
      gl.bindBuffer(gl.ARRAY_BUFFER, entry.lines)
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0)
      gl.drawArrays(gl.LINES, 0, entry.lineVertexCount)
    }
    gl.disableVertexAttribArray(position)
  }

  private drawPost(frame: Frame, bg: [number, number, number]): void {
    const { gl, target } = this
    if (!target) return
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, target.width, target.height)
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    const p = this.post
    gl.useProgram(p.handle)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, target.texture)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.glyphs)
    gl.uniform1i(p.uniform('uScene'), 0)
    gl.uniform1i(p.uniform('uGlyphs'), 1)
    gl.uniform2fv(p.uniform('uResolution'), [target.width, target.height])
    const ascii = frame.mode === 'ascii'
    gl.uniform1f(p.uniform('uMode'), ascii ? 2 : 1)
    gl.uniform1f(
      p.uniform('uCell'),
      (ascii ? 13 : 7) * this.viewport.pixelRatio,
    )
    gl.uniform3fv(p.uniform('uBg'), bg)
    this.drawQuad(p)
    gl.activeTexture(gl.TEXTURE0)
  }

  private drawQuad(program: Program): void {
    const { gl } = this
    const a = program.attribute('aQuad')
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad)
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.disableVertexAttribArray(a)
  }
}
