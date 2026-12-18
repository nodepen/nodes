import type * as NodePen from '@/types'
import { tryGetSingleValue } from '@/utils/data-trees/tryGetSingleValue'

export const getNumberSliderConfig = (node: NodePen.DocumentNode): NodePen.NumberSliderConfig => {
    if (node.nodeConfiguration) {
        return node.nodeConfiguration as NodePen.NumberSliderConfig
    }

    const value = Number.parseFloat(tryGetSingleValue(node.values['input'])?.value ?? '')

    return {
        min: Number.isFinite(value) ? Math.min(0, value) : 0,
        max: Number.isFinite(value) ? Math.max(1, value) : 1,
        precision: 3,
    }
}
