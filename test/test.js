import markdownit from 'markdown-it'
import generate from 'markdown-it-testgen'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import customBlock from '../index.js'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

describe('Custom Blocks', function () {
  const md = markdownit().use(customBlock, {
    example(arg) {
      return `<example-${arg}/>`
    },
  })

  generate(join(__dirname, 'fixtures/element.md'), { header: true }, md)
  generate(join(__dirname, 'fixtures/multiple-adjacent.md'), { header: true }, md)
  generate(join(__dirname, 'fixtures/multiline.md'), { header: true }, md)
  generate(join(__dirname, 'fixtures/inline-blocks.md'), { header: true }, md)

  it('keeps a separate source range for each block', function () {
    const tokens = md.parse('\n@[example](one)\n@[example](two)', {})
    assert.deepEqual(
      tokens.map(token => token.map),
      [[1, 2], [2, 3]],
    )
  })

  it('leaves the entire group inline if a tag has no registered renderer', function () {
    const plain = markdownit()
    for (const source of [
      '@[example](one)\n@[unknown](two)',
      '@[unknown](one)\n@[example](two)',
      '@[example](one)\n@[toString](two)',
    ]) {
      assert.equal(md.render(source), plain.render(source))
    }
  })

  it('keeps indented and lazy paragraph continuations inline', function () {
    const plain = markdownit()
    for (const source of [
      '@[example](one)\n    @[example](two)',
      '> @[example](one)\n@[example](two)',
      '- @[example](one)\n@[example](two)',
    ]) {
      assert.equal(md.render(source), plain.render(source))
    }
  })

  it('renders adjacent blocks inside the same blockquote', function () {
    assert.equal(
      md.render('> @[example](one)\n> @[example](two)'),
      '<blockquote>\n<example-one/>\n<example-two/>\n</blockquote>\n',
    )
  })
})
