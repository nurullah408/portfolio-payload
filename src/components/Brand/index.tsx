// The admin panel's logo and icon: the N of the logo font on a royal blue tile. The same
// drawing as public/favicon.svg. The colours come from app/(payload)/custom.scss.
import React from 'react'

import { OUTLINES } from '@/components/NIntro/outlines'

const Mark: React.FC<{ size: string }> = ({ size }) => (
  <svg aria-label="N" height={size} role="img" viewBox="0 0 1000 1000" width={size}>
    <rect fill="var(--brand-blue)" height="1000" rx="220" width="1000" />
    {/* The outline has y pointing up, so it is flipped as it is centred */}
    <path
      d={OUTLINES.N}
      fill="var(--brand-lime)"
      transform="translate(250.3 860) scale(1.218 -1.218)"
    />
  </svg>
)

/** Small, in the admin's navigation: fills whatever slot it is given. */
export const Icon = () => <Mark size="100%" />

/** Large, above the login form. */
export const Logo = () => <Mark size="6rem" />
