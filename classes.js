class Sprite {
  constructor({
    position,
    velocity,
    image,
    frames = { max: 1, hold: 10 },
    sprites,
    animate = false,
    rotation = 0
  }) {
    this.position = position
    this.image = new Image()
    this.frames = { ...frames, val: 0, elapsed: 0 }
    this.image.onload = () => {
      this.width = this.image.width / this.frames.max
      this.height = this.image.height
    }
    this.image.src = image.src

    this.animate = animate
    this.sprites = sprites
    this.opacity = 1

    this.rotation = rotation
  }

  draw() {
    c.save()
    c.translate(
      this.position.x + this.width / 2,
      this.position.y + this.height / 2
    )
    c.rotate(this.rotation)
    c.translate(
      -this.position.x - this.width / 2,
      -this.position.y - this.height / 2
    )
    c.globalAlpha = this.opacity
    c.drawImage(
      this.image,
      this.frames.val * this.width,
      0,
      this.image.width / this.frames.max,
      this.image.height,
      this.position.x,
      this.position.y,
      this.image.width / this.frames.max,
      this.image.height
    )
    c.restore()

    if (!this.animate) return

    if (this.frames.max > 1) {
      this.frames.elapsed++
    }

    if (this.frames.elapsed % this.frames.hold === 0) {
      if (this.frames.val < this.frames.max - 1) this.frames.val++
      else this.frames.val = 0
    }
  }
}

class Monster extends Sprite {
  constructor({
    position,
    velocity,
    image,
    frames = { max: 1, hold: 10 },
    sprites,
    animate = false,
    rotation = 0,
    isEnemy = false,
    name,
    attacks
  }) {
    super({
      position,
      velocity,
      image,
      frames,
      sprites,
      animate,
      rotation
    })
    this.health = 100
    this.isEnemy = isEnemy
    this.name = name
    this.attacks = attacks
  }

  faint() {
    document.querySelector('#dialogueBox').innerHTML = this.name + ' fainted!'
    gsap.to(this.position, {
      y: this.position.y + 20
    })
    gsap.to(this, {
      opacity: 0
    })
    audio.battle.stop()
    // la música de victoria solo suena si cae el enemigo
    if (this.isEnemy) audio.victory.play()
  }

  attack({ attack, recipient, renderedSprites }) {
    document.querySelector('#dialogueBox').style.display = 'block'
    document.querySelector('#dialogueBox').innerHTML =
      this.name + ' used ' + attack.name

    recipient.health -= attack.damage

    // cada tipo de animación se programa una sola vez
    if (attack.animation === 'charge') this.charge(attack, recipient, renderedSprites)
    else this.projectile(attack, recipient, renderedSprites)
  }

  // crea el dibujo del efecto a partir de los datos del ataque
  createEffect(attack, position, rotation = 0) {
    return new Sprite({
      position,
      image: { src: attack.image },
      frames: { max: attack.frames, hold: 10 },
      animate: true,
      rotation
    })
  }

  // barra de vida, sacudida y parpadeo del que recibe el golpe
  hit(attack, recipient) {
    audio[attack.hitSound].play()
    gsap.to(this.isEnemy ? '#playerHealthBar' : '#enemyHealthBar', {
      width: recipient.health + '%'
    })
    gsap.to(recipient.position, {
      x: recipient.position.x + 10,
      yoyo: true,
      repeat: 5,
      duration: 0.08
    })
    gsap.to(recipient, { opacity: 0, repeat: 5, yoyo: true, duration: 0.08 })
  }

  // algo que viaja desde el atacante hasta el objetivo
  projectile(attack, recipient, renderedSprites) {
    audio[attack.startSound].play()
    const effect = this.createEffect(
      attack,
      { x: this.position.x, y: this.position.y },
      this.isEnemy ? -2.2 : 1
    )
    renderedSprites.splice(1, 0, effect)

    gsap.to(effect.position, {
      x: recipient.position.x,
      y: recipient.position.y,
      onComplete: () => {
        this.hit(attack, recipient)
        renderedSprites.splice(1, 1)
      }
    })
  }

  // el atacante embiste y aparece un efecto sobre el objetivo
  charge(attack, recipient, renderedSprites) {
    const effect = this.createEffect(attack, {
      x: recipient.position.x - 35,
      y: recipient.position.y - 45
    })
    const distance = this.isEnemy ? -20 : 20
    const startX = this.position.x

    gsap
      .timeline()
      .to(this.position, { x: startX - distance })
      .to(this.position, {
        x: startX + distance * 2,
        duration: 0.1,
        onComplete: () => {
          this.hit(attack, recipient)
          renderedSprites.splice(1, 0, effect)
          gsap.delayedCall(0.5, () => renderedSprites.splice(1, 1))
        }
      })
      .to(this.position, { x: startX })
  }
}

class Boundary {
  static width = 48
  static height = 48
  constructor({ position }) {
    this.position = position
    this.width = 48
    this.height = 48
  }

  draw() {
    c.fillStyle = 'rgba(255, 0, 0, 0)'
    c.fillRect(this.position.x, this.position.y, this.width, this.height)
  }
}
