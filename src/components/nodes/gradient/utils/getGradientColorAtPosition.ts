import type * as NodePen from '@/types'

/**
 * Given a gradient's grips, in any order, return the color it shows at some position.
 * @param {NodePen.GradientGrip[]} grips The grips that define the gradient
 * @param {number} position The 0-1 position to sample
 * @returns
 */
export const getGradientColorAtPosition = (grips: NodePen.GradientGrip[], position: number): NodePen.GradientGripColor => {
    const sortedGrips = [...grips].sort((a, b) => {
        return a.position - b.position
    })

    const nextIndex = sortedGrips.findIndex((grip) => {
        return grip.position > position
    })

    const previous = nextIndex === -1 ? sortedGrips[sortedGrips.length - 1] : sortedGrips[nextIndex - 1]
    const next = sortedGrips[nextIndex]

    if (!previous || !next) {
        return { ...(previous?.colorRight ?? next?.colorLeft ?? { r: 255, g: 255, b: 255 }) }
    }

    const t = (position - previous.position) / (next.position - previous.position)

    const interpolate = (from: number, to: number): number => {
        return Math.round(from + (to - from) * t)
    }

    return {
        r: interpolate(previous.colorRight.r, next.colorLeft.r),
        g: interpolate(previous.colorRight.g, next.colorLeft.g),
        b: interpolate(previous.colorRight.b, next.colorLeft.b),
    }
}
