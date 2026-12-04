import { useLayoutEffect, useRef, useState } from "react"
import type { TooltipConfiguration } from "../../types"
import type { GenericTextTooltipContext } from "../../types/TooltipContext"
import { useTooltip } from "../hooks"
import { clamp } from '@/utils/numerics'

type Props = {
    tooltipKey: string
    config: TooltipConfiguration
    context: GenericTextTooltipContext
}

export const GenericTextTooltip = ({ tooltipKey, config, context }: Props) => {
    const { position, anchor } = config
    const { textContent, hotkeys } = context

    const { x: cx, y: cy } = position

    const containerRef = useRef<HTMLDivElement>(null)

    const [left, setLeft] = useState(cx)
    const [top, setTop] = useState(cy)

    const pageMargin = 24

    useLayoutEffect(() => {
        const el = containerRef.current

        if (!el) {
            return
        }

        const { left, width, top, height } = el.getBoundingClientRect()

        const anchoredLeft = anchor === 'left' ? cx : cx - (width / 2)
        const nextLeft = clamp(anchoredLeft, pageMargin, document.documentElement.clientWidth - width - pageMargin)

        setLeft(nextLeft)
        setTop(cy - (height / 2))
    }, [textContent, anchor])

    return <div ref={containerRef} className="np-absolute np-p-1 np-pl-2 np-pr-2 np-rounded-full np-bg-light np-shadow-main" style={{ left, top }}>
        <p className="np-text-xs np-text-dark np-font-panel np-font-[800]">
            {textContent}
        </p>
    </div>
}