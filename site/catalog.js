const castle = document.querySelector('.castle')
castle.addEventListener('click', () => {
  if (castle.classList.contains('awake')) return
  castle.classList.add('awake')
  setTimeout(() => castle.classList.remove('awake'), 3400)
})

document.addEventListener('click', event => {
  const button = event.target.closest('button,a')
  if (!button) return
  if (button.dataset.help) document.getElementById(button.dataset.help).showModal()
  if (button.hasAttribute('data-close')) button.closest('dialog').close()
})
