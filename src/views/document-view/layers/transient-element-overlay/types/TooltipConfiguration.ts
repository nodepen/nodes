export type TooltipConfiguration = {
    /** Position in overlay space */
    position: {
        x: number
        y: number
    }
    anchor: 'center' | 'left'
    /** If true, tooltip will not be dismissed automatically. */
    isSticky: boolean
}
