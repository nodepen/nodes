import { useId } from 'react'
import type * as NodePen from '@/types'
import { getGradientKey } from '../utils/getGradientKey'

type GradientPreviewProps = {
    nodeInstanceId: string
    grips: NodePen.GradientGrip[]
    width: number
    height: number
}

const toRgb = ({ r, g, b }: NodePen.GradientGripColor): string => `rgb(${r}, ${g}, ${b})`

export const GradientPreview = ({ nodeInstanceId, grips, width, height }: GradientPreviewProps) => {
    const namespace = useId()

    if (grips.length === 0 || width <= 0 || height <= 0) {
        return null
    }

    const gradientId = `${getGradientKey(nodeInstanceId)}-${namespace}`

    const sortedGrips = [...grips].sort((a, b) => a.position - b.position)

    return (
        <>
            <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                    {sortedGrips.flatMap((grip, i) => {
                        const offset = Math.min(Math.max(grip.position, 0), 1)
                        return [
                            <stop key={`${i}-l`} offset={offset} stopColor={toRgb(grip.colorLeft)} />,
                            <stop key={`${i}-r`} offset={offset} stopColor={toRgb(grip.colorRight)} />,
                        ]
                    })}
                </linearGradient>
            </defs>
            <rect x={0} y={0} width={width} height={height} rx={2} ry={2} fill={`url(#${gradientId})`} />
        </>
    )
}
