import type { CSSProperties } from 'react'

export const getGradientGripStyle = (position: number, radius: number): CSSProperties => ({
    width: `${radius * 2}px`,
    height: `${radius * 2}px`,
    top: '0',
    left: `${100 * position}%`,
    transform: `translateX(-${radius}px)`
})
