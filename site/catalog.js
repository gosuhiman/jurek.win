const sound = document.querySelector('#sound')
const screenButton = document.querySelector('#screen')
let audio
let enabled = false

function chime() {
  if (!enabled) return
  audio ??= new AudioContext()
  audio.resume()
  for (const [offset, hz] of [[0, 523], [.08, 784]]) {
    const start = audio.currentTime + offset
    const note = audio.createOscillator()
    const gain = audio.createGain()
    note.frequency.value = hz
    gain.gain.setValueAtTime(.07, start)
    gain.gain.exponentialRampToValueAtTime(.001, start + .18)
    note.connect(gain).connect(audio.destination)
    note.start(start)
    note.stop(start + .19)
  }
}
sound.onclick = () => {
  enabled = !enabled
  sound.setAttribute('aria-pressed', enabled)
  document.querySelector('#waves').setAttribute('d', enabled ? 'M16 8q4 4 0 8m3-11q7 7 0 14' : 'M16 9l6 6m0-6-6 6')
}
screenButton.hidden = !document.fullscreenEnabled
screenButton.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange = () => {
  screenButton.title = document.fullscreenElement ? 'Wyjdź z pełnego ekranu' : 'Pełny ekran'
  screenButton.setAttribute('aria-label', screenButton.title)
}
document.addEventListener('click', event => {
  const button = event.target.closest('button,a')
  if (!button) return
  if (button.dataset.help) document.getElementById(button.dataset.help).showModal()
  if (button.hasAttribute('data-close')) button.closest('dialog').close()
  chime()
})
