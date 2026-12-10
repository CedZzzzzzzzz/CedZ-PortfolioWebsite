import type { ModelMesh, ModelPart, Vec3 } from '../../../types/model'
import { partCenter } from '../explode'

export interface PartBuffers {
  part: ModelPart
  center: Vec3
  positions: WebGLBuffer
  normals: WebGLBuffer
  colors: WebGLBuffer
  lines: WebGLBuffer
  vertexCount: number
  lineVertexCount: number
}

export interface MeshBuffers {
  mesh: ModelMesh
  parts: PartBuffers[]
  triangleCount: number
  dispose(): void
}

/** Copies every part's arrays to the GPU once; the mesh never changes after upload. */
export function uploadMesh(
  gl: WebGLRenderingContext,
  mesh: ModelMesh,
): MeshBuffers {
  const created: WebGLBuffer[] = []
  const buffer = (data: number[]) => {
    const handle = gl.createBuffer()
    if (!handle) throw new Error('Could not create a vertex buffer')
    gl.bindBuffer(gl.ARRAY_BUFFER, handle)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    created.push(handle)
    return handle
  }
  const parts = mesh.parts.map((part): PartBuffers => ({
    part,
    center: partCenter(part),
    positions: buffer(part.positions),
    normals: buffer(part.normals),
    colors: buffer(part.colors),
    lines: buffer(part.lines),
    vertexCount: part.positions.length / 3,
    lineVertexCount: part.lines.length / 3,
  }))
  return {
    mesh,
    parts,
    triangleCount: parts.reduce((sum, p) => sum + p.vertexCount / 3, 0),
    dispose() {
      for (const handle of created) gl.deleteBuffer(handle)
    },
  }
}
