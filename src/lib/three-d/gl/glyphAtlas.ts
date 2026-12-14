/** Darkest to brightest; index 0 is empty space. */
const RAMP = ' .:-=+*#%@'
const CELL = 32

/** One row of white glyphs on transparent, sampled by the ASCII render mode. */
export function createGlyphTexture(gl: WebGLRenderingContext): WebGLTexture {
  const atlas = document.createElement('canvas')
  atlas.width = RAMP.length * CELL
  atlas.height = 48
  const ctx = atlas.getContext('2d')
  if (!ctx) throw new Error('Could not draw the glyph atlas')
  ctx.fillStyle = '#fff'
  ctx.font = '700 38px "JetBrains Mono", ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ;[...RAMP].forEach((char, i) => ctx.fillText(char, i * CELL + CELL / 2, 25))
  const texture = gl.createTexture()
  if (!texture) throw new Error('Could not create the glyph texture')
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return texture
}
