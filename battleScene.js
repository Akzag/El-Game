const battleBackgroundImage = new Image()
battleBackgroundImage.src = './img/battleBackground.png'
const battleBackground = new Sprite({
  position: {
    x: 0,
    y: 0
  },
  image: battleBackgroundImage
})

let enemy
let emby
let renderedSprites
let battleAnimationId
let queue

// la mochila se conserva entre batallas (se reinicia al recargar la página)
const items = {
  Potion: { name: 'Potion', heal: 30, amount: 3 }
}

function initBattle() {
  document.querySelector('#userInterface').style.display = 'block'
  document.querySelector('#dialogueBox').style.display = 'none'
  document.querySelector('#enemyHealthBar').style.width = '100%'
  document.querySelector('#playerHealthBar').style.width = '100%'

  // enemigo al azar
  const selectEnemy = [monsters.Draggle, monsters.Axo]
  const busca = selectEnemy[Math.floor(Math.random() * selectEnemy.length)]

  enemy = new Monster(busca)
  emby = new Monster(monsters.Emby)
  renderedSprites = [enemy, emby]
  queue = []

  showMainMenu()
}

// dibuja los botones del panel inferior
function showMenu(options) {
  const buttons = options.map((option) => {
    const button = document.createElement('button')
    button.innerHTML = option.label
    button.addEventListener('click', option.onClick)
    button.addEventListener('mouseenter', () => {
      const info = document.querySelector('#attackType')
      info.innerHTML = option.info
      info.style.color = option.color || 'black'
    })
    return button
  })
  document.querySelector('#attacksBox').replaceChildren(...buttons)
}

function showMainMenu() {
  showMenu([
    ...emby.attacks.map((attack) => ({
      label: attack.name,
      info: attack.type,
      color: attack.color,
      onClick: () => useAttack(attack)
    })),
    { label: 'Items', info: 'Bag', onClick: showItemMenu },
    { label: 'Run', info: 'Escape', onClick: runAway }
  ])
}

function showItemMenu() {
  showMenu([
    ...Object.values(items).map((item) => ({
      label: item.name + ' x' + item.amount,
      info: '+' + item.heal + ' HP',
      color: 'green',
      onClick: () => useItem(item)
    })),
    { label: 'Back', info: 'Bag', onClick: showMainMenu }
  ])
}

function showMessage(text) {
  const box = document.querySelector('#dialogueBox')
  box.style.display = 'block'
  box.innerHTML = text
}

function useAttack(attack) {
  emby.attack({ attack, recipient: enemy, renderedSprites })

  if (enemy.health <= 0) {
    queue.push(() => enemy.faint())
    queue.push(endBattle)
    return
  }
  queueEnemyTurn()
}

function useItem(item) {
  showMainMenu()
  // si no se puede usar, no se pierde el turno
  if (item.amount <= 0) return showMessage('No ' + item.name + ' left!')
  if (emby.health >= 100) return showMessage('HP is already full!')

  item.amount--
  emby.health = Math.min(100, emby.health + item.heal)
  gsap.to('#playerHealthBar', { width: emby.health + '%' })
  showMessage(emby.name + ' used a ' + item.name)
  queueEnemyTurn()
}

function runAway() {
  showMessage('You got away safely!')
  audio.battle.stop()
  queue.push(endBattle)
}

function queueEnemyTurn() {
  const randomAttack =
    enemy.attacks[Math.floor(Math.random() * enemy.attacks.length)]

  queue.push(() => {
    enemy.attack({ attack: randomAttack, recipient: emby, renderedSprites })

    if (emby.health <= 0) {
      queue.push(() => emby.faint())
      queue.push(endBattle)
    }
  })
}

// fundido a negro y regreso al mapa
function endBattle() {
  gsap.to('#overlappingDiv', {
    opacity: 1,
    onComplete: () => {
      cancelAnimationFrame(battleAnimationId)
      animate()
      document.querySelector('#userInterface').style.display = 'none'
      gsap.to('#overlappingDiv', { opacity: 0 })
      battle.initiated = false
      audio.Map.play()
    }
  })
}

let nextBattleFrame = 0

function animateBattle(time = 0) {
  battleAnimationId = window.requestAnimationFrame(animateBattle)
  if (time < nextBattleFrame - 1) return
  nextBattleFrame = Math.max(nextBattleFrame + FRAME, time)
  battleBackground.draw()
   document.querySelector("#nombreEnemigo").innerHTML= enemy.name // nombre de enemigo 
  renderedSprites.forEach((sprite) => {
    sprite.draw()
  })
}
  animate()
  //initBattle()
  //animateBattle()

document.querySelector('#dialogueBox').addEventListener('click', (e) => {
  if (queue.length > 0) {
    queue[0]()
    queue.shift()
  } else e.currentTarget.style.display = 'none'
})
