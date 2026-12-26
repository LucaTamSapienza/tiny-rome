// Keep the full portfolio available with scripts or 3D turned off.
function textOnly() {
  document.body.className = 'text-only'
  document.getElementById('work').focus()
}
const surface = document.getElementById('city')
if (
  !window.WebGL2RenderingContext ||
  !surface.getContext('webgl2', { alpha: false, powerPreference: 'high-performance' })
)
  textOnly()
else {
  surface.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    textOnly()
  })
  surface.addEventListener('webglcontextrestored', () => location.reload())
  import('./main.js').catch((e) => {
    console.error(e)
    textOnly()
  })
}
