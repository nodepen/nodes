import { COMPONENTS } from '@/constants'
import type * as NodePen from '@/types'
import { getScriptNodeLanguage } from './getScriptNodeLanguage'

export type NodePenNodeType =
    | 'generic-node'
    | 'generic-parameter'
    | 'cluster'
    | 'number-slider'
    | 'md-slider'
    | 'graph-mapper'
    | 'panel'
    | 'value-list'
    | 'boolean-toggle'
    | 'color-swatch'
    | 'color-gradient'
    | 'relay'
    | 'expression'
    | 'script'
    | 'unknown'

export const getNodeTypeForTemplate = (template?: NodePen.NodeTemplate): NodePenNodeType => {
    if (!template) {
        return 'unknown'
    }

    if (template.guid === 'cluster') {
        return 'cluster'
    }

    if (template.guid === COMPONENTS.GH.EXPRESSION) {
        return 'expression'
    }

    if (getScriptNodeLanguage(template.guid)) {
        return 'script'
    }

    switch (template.category.toLowerCase()) {
        case 'params': {
            switch (template.guid) {
                case COMPONENTS.GH.NUMBER_SLIDER:
                case COMPONENTS.GHZ.NUMBER_SLIDER: {
                    return 'number-slider'
                }
                case COMPONENTS.GH.MD_SLIDER: {
                    return 'md-slider'
                }
                case COMPONENTS.GH.GRAPH_MAPPER: {
                    return 'graph-mapper'
                }
                case COMPONENTS.GH.PANEL:
                case COMPONENTS.GHZ.PANEL:
                case COMPONENTS.GHZ.TEXT_INPUT: {
                    return 'panel'
                }
                case COMPONENTS.GH.VALUE_LIST:
                case COMPONENTS.GHZ.VALUE_LIST: {
                    return 'value-list'
                }
                case COMPONENTS.GH.BOOLEAN_TOGGLE:
                case COMPONENTS.GHZ.BOOLEAN_TOGGLE: {
                    return 'boolean-toggle'
                }
                case COMPONENTS.GH.COLOR_SWATCH:
                case COMPONENTS.GHZ.COLOR_SWATCH: {
                    return 'color-swatch'
                }
                case COMPONENTS.GH.GRADIENT: {
                    return 'color-gradient'
                }
                case COMPONENTS.GH.RELAY:
                case COMPONENTS.GHZ.RELAY: {
                    return 'relay'
                }
                default: {
                    if (template.inputs.length > 0 || template.outputs.length > 0) {
                        // Some params (Read File) have inputs and outputs
                        return 'generic-node'
                    }

                    return 'generic-parameter'
                }
            }
        }
        default: {
            return 'generic-node'
        }
    }
}

// GH2 panel is read-only
export const isReadOnlyPanel = (template?: NodePen.NodeTemplate): boolean => {
    return template?.guid === COMPONENTS.GHZ.PANEL
}
