import { replaceTemplates, SILENT_LINE } from "./trailing-templates"

// The limits are heuristic; contributing/decisions/generator/reference-sections-found-by-content.md gives the measurements.

/** Number of sections with the same heading that the finder must judge by their content before it judges by the heading. */
const MIN_SECTIONS = 50

/** Share of these sections that must have references for the heading to identify them. */
const MIN_SHARE = 0.6

/** Heading of any level below the title of the article. */
const HEADING = /^(={2,6})([^\n]*[^=\n])\1[ \t]*(?:\n|$(?![\s\S]))/gm

/** Address of a page, or a number of a publication. */
const IDENTIFIER = /\/\/\w|\bISBN\b|\bISSN\b|\b10\.\d{4,}\//i

const EXTERNAL_LINK = /\[(?:https?:)?\/\/[^[\]\n]*\]|https?:\/\/\S+/gi

const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u

const LIST_MARKER = /^[*#:;\s]+/

/** Definition term, or a line in bold, which authors use instead of a heading. */
const LABEL = /^(?:;[^\n]*|'''[^\n]*'''[:.]?)$/

/** Italics or an opening quotation mark, which a title has. */
const TITLE = /''|["“„«『「《]/

/** Year between 1500 and 2099. */
const YEAR = /(?<!\d)(?:1[5-9]|20)\d\d(?!\d)/

/** Wikitext split into its prose and the items of its reference sections. */
interface Split {
  /** Wikitext with an empty template in place of every item. */
  prose: string
  /** Wikitext of the items without list markers. */
  references: string[]
}

/** Section of an article, up to the next heading of any level. */
interface Section {
  heading: string
  /** Wikitext of the heading line. */
  title: string
  blocks: Block[]
}

/**
 * Kind of a block:
 * - `silent` prints nothing by itself;
 * - `template` is a template outside of a list, such as a navigation box;
 * - `citation` has an address or a number of a publication;
 * - `publication` is a list item that looks like a citation but has none of them;
 * - `link` is a list item with only a link to another article;
 * - `item` is any other list item;
 * - `label` is a line that names a part of a list;
 * - `paragraph` is any other text.
 */
type Kind =
  "silent" | "template" | "citation" | "publication" | "link" | "item" | "label" | "paragraph"

/** Line of a section, or several lines that one template spans. */
interface Block {
  kind: Kind
  source: string
}

/**
 * Finds the sections with bibliographies and external links in the wikitext of articles.
 *
 * A section at the end of an article has references if most of its content is citations: list items, or links and templates on lines of their own.
 * The finder also learns while it works: when most sections with some heading are such lists, the heading identifies the others at the end of articles, whose items have no addresses or numbers of publications.
 * It is heuristic, but does not depend on the names of the sections in the language of the wiki.
 */
export class ReferenceSectionFinder {
  /** Number of sections with each heading that their content identifies, and how many of them have references. */
  #sections = new Map<string, { total: number; references: number }>()

  /** Learn from the wikitext of the next article, and separate its references from its prose. */
  split(wikitext: string): Split {
    const sections = parseSections(wikitext)
    const found = this.#findReferences(sections)
    let prose = ""
    const references: string[] = []
    for (const section of sections) {
      prose += section.title
      for (const block of section.blocks) {
        // A paragraph in a reference section is prose, such as an introduction to the list.
        if (!found.has(section) || isLayout(block) || block.kind === "paragraph") {
          prose += block.source
        } else {
          references.push(block.source.replace(LIST_MARKER, ""))
          // Like a template, the item prints text that the rest of the wikitext does not contain.
          prose += "{{}}\n"
        }
      }
    }
    return { prose, references }
  }

  /** Return the sections with references at the end of an article, and update the counts of headings. */
  #findReferences(sections: Section[]): Set<Section> {
    const result = new Set<Section>()
    // Whether no prose follows the section: in the middle of an article, the same list may be a list of works by its subject.
    let isEnding = true
    for (const section of sections.slice(1).reverse()) {
      const { heading, blocks } = section
      const hasReferences: boolean = isEnding && isCitationList(blocks)
      this.#learn(section, hasReferences)
      const isIdentified: boolean = isEnding && this.#isLearned(heading)
      if (hasReferences || isIdentified) {
        result.add(section)
      }
      isEnding &&= isIdentified
        ? blocks.every(({ kind }) => kind !== "paragraph")
        : hasReferences || blocks.every(block => isQuiet(block) || block.kind === "link")
    }
    return result
  }

  /** Count the section if its content tells whether it has references. */
  #learn({ heading, blocks }: Section, hasReferences: boolean): void {
    // A list of publications without numbers, or in the middle of an article, may also be a list of works or films.
    if (!hasReferences && blocks.every(block => isQuiet(block) || isReference(block))) {
      return
    }
    const counts = this.#sections.get(heading) ?? { total: 0, references: 0 }
    counts.total++
    if (hasReferences) counts.references++
    this.#sections.set(heading, counts)
  }

  /** Tell whether the heading identifies references. */
  #isLearned(heading: string): boolean {
    const { total, references } = this.#sections.get(heading) ?? { total: 0, references: 0 }
    return total >= MIN_SECTIONS && references / total >= MIN_SHARE
  }
}

/** Tell whether the blocks have citations, more of them than other items, and no paragraphs. */
function isCitationList(blocks: Block[]): boolean {
  const count = (...kinds: Kind[]) => blocks.filter(({ kind }) => kinds.includes(kind)).length
  return (
    count("citation") > 0 &&
    count("citation", "publication") > count("item", "link") &&
    count("paragraph") === 0
  )
}

/** Tell whether the block tells nothing about the content of its section. */
function isQuiet(block: Block): boolean {
  return isLayout(block) || block.kind === "label"
}

/** Tell whether the block is neither prose nor a part of a list. */
function isLayout({ kind }: Block): boolean {
  return kind === "silent" || kind === "template"
}

/** Tell whether the block may be a reference. */
function isReference({ kind }: Block): boolean {
  return kind === "citation" || kind === "publication"
}

/** Split the wikitext at its headings; the first section is the introduction. */
function parseSections(wikitext: string): Section[] {
  const headings = [...wikitext.matchAll(HEADING)]
  const introduction = wikitext.slice(0, headings[0]?.index)
  return [
    { heading: "", title: "", blocks: parseBlocks(introduction) },
    ...headings.map((match, index) => {
      const start = match.index + match[0].length
      return {
        heading: match[2]!.replace(/'{2,}/g, "").trim().toLowerCase(),
        title: match[0],
        blocks: parseBlocks(wikitext.slice(start, headings[index + 1]?.index)),
      }
    }),
  ]
}

/** Split the wikitext of a section into lines, keeping the lines of one template together. */
function parseBlocks(wikitext: string): Block[] {
  const blocks: Block[] = []
  let source = ""
  let depth = 0
  for (const line of wikitext.split(/(?<=\n)/)) {
    source += line
    for (const [braces] of line.matchAll(/\{\{|\}\}/g)) {
      depth += braces === "{{" ? 1 : -1
    }
    if (depth <= 0) {
      blocks.push({ kind: getKind(source.trim()), source })
      source = ""
      depth = 0
    }
  }
  if (source !== "") {
    blocks.push({ kind: getKind(source.trim()), source })
  }
  return blocks
}

function getKind(block: string): Kind {
  if (block === "" || SILENT_LINE.test(block)) {
    return "silent"
  }
  if (LABEL.test(block)) {
    return "label"
  }
  const content = block.replace(LIST_MARKER, "")
  const isItem = content.length < block.length
  const withoutTemplates = replaceTemplates(content, "")
  const hasOnlyTemplates = !LETTER_OR_DIGIT.test(withoutTemplates)
  if (!isItem && LETTER_OR_DIGIT.test(withoutTemplates.replace(EXTERNAL_LINK, ""))) {
    return "paragraph"
  }
  if (IDENTIFIER.test(block)) {
    return "citation"
  }
  if (!isItem) {
    return "template"
  }
  if (hasOnlyTemplates || (TITLE.test(content) && YEAR.test(content))) {
    return "publication"
  }
  return /^\[\[[^\]]*\]\][^\p{L}]*$/u.test(content) ? "link" : "item"
}
