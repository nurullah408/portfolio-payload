import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { AsciiReveal } from '@/components/AsciiReveal'
import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { HeadlineBlock } from '@/blocks/Headline/Component'
import { JourneyBlock } from '@/blocks/Journey/Component'
import { LetterIntroBlock } from '@/blocks/LetterIntro/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { SkillsBlock } from '@/blocks/Skills/Component'
import { Thread } from '@/components/Grid/Thread'

const blockComponents = {
  archive: ArchiveBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  formBlock: FormBlock,
  headline: HeadlineBlock,
  journey: JourneyBlock,
  letterIntro: LetterIntroBlock,
  mediaBlock: MediaBlock,
  skills: SkillsBlock,
} satisfies Record<Page['layout'][number]['blockType'], unknown>

// These draw their own section. The others are wrapped in one here.
const ownSection = new Set<string>(['headline', 'journey', 'letterIntro', 'skills'])

type LayoutBlock = Page['layout'][number]

const hasLine = (block: LayoutBlock) => 'line' in block && Boolean(block.line)

export const RenderBlocks: React.FC<{
  blocks: LayoutBlock[]
}> = (props) => {
  const { blocks } = props

  if (!blocks || !Array.isArray(blocks) || blocks.length === 0) return null

  const render = (block: LayoutBlock, key: number) => {
    const Block = blockComponents[block.blockType]
    if (!Block) return null

    const element = (
      // @ts-expect-error -- each block takes its own props, which TypeScript cannot pair up here
      <Block {...block} disableInnerContainer />
    )

    if (ownSection.has(block.blockType)) return <Fragment key={block.id || key}>{element}</Fragment>

    return (
      <AsciiReveal className="py-16" key={block.id || key}>
        {element}
      </AsciiReveal>
    )
  }

  // The lime line runs from the first block that has it on to the last, through any in between
  const first = blocks.findIndex(hasLine)
  const last = blocks.length - 1 - [...blocks].reverse().findIndex(hasLine)

  if (first === -1) return <Fragment>{blocks.map(render)}</Fragment>

  return (
    <Fragment>
      {blocks.slice(0, first).map(render)}
      <Thread>{blocks.slice(first, last + 1).map((block, i) => render(block, first + i))}</Thread>
      {blocks.slice(last + 1).map((block, i) => render(block, last + 1 + i))}
    </Fragment>
  )
}
