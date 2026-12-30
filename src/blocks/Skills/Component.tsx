import React, { Fragment } from 'react'

import type { SkillsBlock as SkillsBlockProps } from '@/payload-types'

import { AsciiCover, AsciiReveal } from '@/components/AsciiReveal'
import { sectionProps } from '@/components/Section/settings'
import { cn } from '@/utilities/ui'

import { SkillsDrum } from './Drum.client'
import './skills.css'

export const SkillsBlock: React.FC<SkillsBlockProps> = ({
  display,
  groups,
  heading,
  pace,
  speed,
  ...settings
}) => {
  const { className, id, reveal } = sectionProps(settings)
  const skills = (groups || []).flatMap((group) =>
    (group.items || []).map((item, i) => ({ ...item, group: i === 0 ? group.name : null })),
  )

  return (
    // The cover goes on the stage, which stays on screen while the section scrolls
    <AsciiReveal className={cn('skills', className)} id={id} reveal={false}>
      <div className="skills-stage">
        {heading && (
          <div className="container">
            <h2 className="skills-title text-[clamp(2.75rem,6vw,5rem)] leading-[0.95] tracking-normal">
              {heading}
            </h2>
          </div>
        )}
        <div className="skills-body container">
          <ul aria-hidden="true" className="skills-index">
            {groups?.map((group) => (
              <Fragment key={group.id}>
                <li className="skills-index-group">{group.name}</li>
                {group.items?.map((item) => (
                  <li className="skills-index-name" key={item.id}>
                    {item.name}
                  </li>
                ))}
              </Fragment>
            ))}
          </ul>
          <ul className="skills-list">
            {skills.map((skill, i) => (
              <li
                className="skills-row grid-row"
                key={skill.id}
                // Drafts save unfinished rows, so the name can still be empty
                style={
                  { '--i': i, '--len': Math.max(1, skill.name?.length ?? 0) } as React.CSSProperties
                }
              >
                <span aria-hidden="true" className="grid-x is-left" />
                <span aria-hidden="true" className="grid-x is-right" />
                <div className="skills-item">
                  {skill.group && <p className="skills-group">{skill.group}</p>}
                  <h3 className="skills-name">{skill.name}</h3>
                  {skill.description && <p className="skills-description">{skill.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
        {reveal && <AsciiCover />}
      </div>
      {skills.map((skill, i) => (
        <i
          aria-hidden="true"
          className="skills-step"
          key={skill.id}
          style={{ '--i': i } as React.CSSProperties}
        />
      ))}
      <SkillsDrum
        count={skills.length}
        enabled={display !== 'list'}
        pace={pace || 'normal'}
        speed={speed || 'normal'}
      />
    </AsciiReveal>
  )
}
