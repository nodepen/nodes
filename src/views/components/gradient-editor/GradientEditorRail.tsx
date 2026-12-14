import React, { useCallback, useState } from 'react'
import type * as NodePen from '@/types'
import { COLORS } from '@/constants'
import { getGradientGripStyle } from '@/components/nodes/gradient/utils/getGradientGripStyle'
import { clamp } from '@/utils'
import { GRADIENT_EDITOR_GRIP_RADIUS } from './GradientEditorGrip'

type GradientEditorRailProps = {
    grips: NodePen.GradientGrip[]
    /** 0-1 */
    onAddGrip: (position: number) => void
}

export const GradientEditorRail = ({ grips, onAddGrip }: GradientEditorRailProps) => {
    const [hoverPosition, setHoverPosition] = useState<number | null>(null)

    const getAvailablePosition = useCallback((e: React.MouseEvent<HTMLDivElement>): number | null => {
        const { left, width } = e.currentTarget.getBoundingClientRect()

        if (!width) {
            return null
        }

        const position = clamp((e.clientX - left) / width, 0, 1)

        // Grips are round, so the rail is still exposed around the corners of their bounds
        const isAtGrip = grips.some((grip) => {
            return Math.abs(grip.position - position) * width <= GRADIENT_EDITOR_GRIP_RADIUS
        })

        return isAtGrip ? null : position
    }, [grips])

    const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
        setHoverPosition(getAvailablePosition(e))
    }, [getAvailablePosition])

    const handlePointerLeave = useCallback(() => {
        setHoverPosition(null)
    }, [])

    const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const position = getAvailablePosition(e)

        if (position === null) {
            return
        }

        setHoverPosition(null)
        onAddGrip(position)
    }, [getAvailablePosition, onAddGrip])

    return (
        <div
            className={`${hoverPosition === null ? '' : 'np-cursor-pointer'} np-absolute np-left-0 np-top-0 np-w-full np-h-full`}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onClick={handleClick}
        >
            {hoverPosition === null ? null : (
                <div
                    className="np-absolute np-flex np-items-center np-justify-center np-rounded-full np-bg-light np-pointer-events-none"
                    style={getGradientGripStyle(hoverPosition, GRADIENT_EDITOR_GRIP_RADIUS)}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke={COLORS.DARK} className="np-size-2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" vectorEffect="non-scaling-stroke" />
                    </svg>
                </div>
            )}
        </div>
    )
}
