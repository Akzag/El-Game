// Para crear un ataque nuevo basta con agregarlo aquí
// animation: 'projectile' (viaja hasta el rival) o 'charge' (embestida)
const attacks = {
  Tackle: {
    name: 'Tackle',
    damage: 10,
    type: 'Normal',
    color: 'black',
    animation: 'charge',
    image: './img/powers/smoke.png',
    frames: 6,
    hitSound: 'tackleHit'
  },
  Fireball: {
    name: 'Fireball',
    damage: 25,
    type: 'Fire',
    color: 'red',
    animation: 'projectile',
    image: './img/powers/fireball.png',
    frames: 4,
    startSound: 'initFireball',
    hitSound: 'fireballHit'
  },
  Waterspark: {
    name: 'Waterspark',
    damage: 10,
    type: 'Water',
    color: 'blue',
    animation: 'projectile',
    image: './img/powers/EnergyBall.png',
    frames: 4,
    startSound: 'initWaterspark',
    hitSound: 'fireballHit'
  }
}
