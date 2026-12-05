import React from 'react'

/** The two vertical rails, fixed to the viewport and aligned to the content column. */
export const GridRails: React.FC = () => (
  <div aria-hidden="true" className="grid-rails">
    <div className="container h-full">
      <div className="grid-frame" />
    </div>
  </div>
)

/** A full-width hairline with x marks where it crosses the rails. */
export const GridRule: React.FC<{ drawn?: boolean; position?: 'top' | 'bottom' }> = ({
  drawn = true,
  position = 'top',
}) => (
  <div aria-hidden="true" className={`grid-rule is-${position}`} data-drawn={drawn}>
    <div className="grid-rule-line" />
    <div className="container">
      <div className="grid-frame">
        <span className="grid-x is-left" />
        <span className="grid-x is-right" />
      </div>
    </div>
  </div>
)
