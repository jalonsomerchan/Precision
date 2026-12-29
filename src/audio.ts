import { Howl } from 'howler'
const fx = ['tick', 'score', 'perfect'].map(
  (name) => new Howl({ src: ['/' + name + '.wav'] }),
)
export function play(i: number) {
  fx[i].play()
}
