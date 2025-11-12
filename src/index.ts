import type { MarkdownExit } from 'markdown-exit'
import { getPixels } from '@unpic/pixels'
import { blurhashToDataUri } from '@unpic/placeholder'
import { encode } from 'blurhash'
import { createMarkdownExit } from 'markdown-exit'

const md = createMarkdownExit()

md.use((md: MarkdownExit) => {
  const imageRule = md.renderer.rules.image!
  md.renderer.rules.image = async (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    const src = token.attrGet('src')

    if (!src) {
      throw new Error('Image token is missing src attribute')
    }

    const img = await fetch(src).then(res => res.bytes())

    const data = await getPixels(img)
    const blurhash = encode(Uint8ClampedArray.from(data.data), data.width, data.height, 4, 4)

    token.attrSet('loading', 'lazy')
    token.attrSet('width', data.width.toString())
    token.attrSet('height', data.height.toString())
    token.attrSet('style', `background-size: cover; background-image: url(${blurhashToDataUri(blurhash)});`)
    token.attrSet('src', `${src}?auto=format&fit=crop&q=80&w=800`)

    return imageRule(tokens, idx, options, env, self)
  }
})

async function render() {
  const html = await md.renderAsync(`# Hello World

![This is a placeholder](https://images.unsplash.com/photo-1762707826575-d48c35b9b666)
![This is a placeholder](https://images.unsplash.com/photo-1762707826575-d48c35b9b666)
![This is a placeholder](https://images.unsplash.com/photo-1762707826575-d48c35b9b666)`)

  // eslint-disable-next-line no-console
  console.log(html)
}

render()
