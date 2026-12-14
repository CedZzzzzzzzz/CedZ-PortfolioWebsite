export interface Program {
  handle: WebGLProgram
  uniform(name: string): WebGLUniformLocation | null
  attribute(name: string): number
}

function compile(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('Could not create a shader')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error(`Shader failed to compile: ${log ?? 'no log'}`)
  }
  return shader
}

/** Compiles and links a program, caching uniform and attribute lookups. */
export function createProgram(
  gl: WebGLRenderingContext,
  vertex: string,
  fragment: string,
): Program {
  const handle = gl.createProgram()
  if (!handle) throw new Error('Could not create a program')
  const vs = compile(gl, gl.VERTEX_SHADER, vertex)
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment)
  gl.attachShader(handle, vs)
  gl.attachShader(handle, fs)
  gl.linkProgram(handle)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
    throw new Error(
      `Program failed to link: ${gl.getProgramInfoLog(handle) ?? 'no log'}`,
    )
  }
  const uniforms = new Map<string, WebGLUniformLocation | null>()
  const attributes = new Map<string, number>()
  return {
    handle,
    uniform(name) {
      if (!uniforms.has(name))
        uniforms.set(name, gl.getUniformLocation(handle, name))
      return uniforms.get(name) ?? null
    },
    attribute(name) {
      let location = attributes.get(name)
      if (location === undefined) {
        location = gl.getAttribLocation(handle, name)
        attributes.set(name, location)
      }
      return location
    },
  }
}
