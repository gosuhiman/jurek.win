const star = document.querySelector('#star')
const score = document.querySelector('output')
let points = 0

star.addEventListener('click', () => {
  score.value = ++points
  star.style.left = 15 + Math.random() * 70 + '%'
  star.style.top = 30 + Math.random() * 50 + '%'
})
