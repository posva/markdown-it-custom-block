const embedRE = /^@\[([\w-]+)\]\((.+)\)[ \t]*$/

export default function plugin(md, options) {
  md.renderer.rules.custom = function tokenizeBlock(tokens, idx) {
    const { tag, arg } = tokens[idx].info
    if (!tag) return ''
    return options[tag](arg) + '\n'
  }

  md.block.ruler.before(
    'fence',
    'custom',
    function customEmbed(state, startLine, endLine, silent) {
      // A run of blocks must still be separated from surrounding paragraphs.
      if (startLine > 0 && !state.isEmpty(startLine - 1)) return false

      const blocks = []
      let line = startLine
      while (line < endLine && !state.isEmpty(line)) {
        // Don't consume lazy continuations or indented code as embeds.
        const indent = state.sCount[line] - state.blkIndent
        if (indent < 0 || indent >= 4) return false

        const start = state.bMarks[line] + state.tShift[line]
        const match = embedRE.exec(state.src.slice(start, state.eMarks[line]))
        if (!match || !options || !Object.hasOwn(options, match[1])) return false
        if (typeof options[match[1]] !== 'function') return false
        blocks.push(match)
        line++
      }

      if (!blocks.length) return false
      if (silent) return true

      // Only emit tokens once we know every line is a custom block.
      for (const [index, [markup, tag, arg]] of blocks.entries()) {
        const token = state.push('custom', 'div', 0)
        token.markup = markup.trimEnd()
        token.info = { arg, tag }
        token.block = true
        token.map = [startLine + index, startLine + index + 1]
      }
      state.line = line
      return true
    },
    { alt: ['paragraph', 'reference', 'blockquote', 'list'] },
  )
}
