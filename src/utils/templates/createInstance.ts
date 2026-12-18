import type * as NodePen from '@/types'
import { newGuid } from '../common'
import { getNodeDimensions } from '../node-dimensions'
import { getGradientDimensions } from '../node-dimensions/getGradientDimensions'
import { getNodeTypeForTemplate } from './getNodeTypeForTemplate'
import { getToggleDefaults } from './getToggleDefaults'
import { getScriptNodeLanguage } from './getScriptNodeLanguage'
import { getScriptNodeDefaults } from './getScriptNodeDefaults'
import { COMPONENTS, DIMENSIONS } from '@/constants'
import { createSingleValue } from '../data-trees/createSingleValue'
import { createEmptyTree } from '../data-trees/createEmptyTree'

export const createInstance = (
    template: NodePen.NodeTemplate,
    preferences?: NodePen.DocumentPreferences
): NodePen.DocumentNode => {
    const { guid, category, inputs: templateInputs, outputs: templateOutputs } = template

    const node: NodePen.DocumentNode = {
        instanceId: newGuid(),
        templateId: guid,
        position: {
            x: 0,
            y: 0,
        },
        dimensions: {
            width: 0,
            height: 0,
        },
        status: {
            isVisible: true,
            isEnabled: true,
            isProvisional: false,
        },
        anchors: {
            labelDeltaX: {
                dx: 0,
                dy: 0,
            },
        },
        values: {},
        sources: {},
        inputs: {},
        outputs: {},
        portConfigurations: {},
    }

    switch (getNodeTypeForTemplate(template)) {
        case 'generic-node':
        case 'cluster': {
            for (const input of templateInputs) {
                const { __order: order } = input

                const inputInstanceId = newGuid()

                node.sources[inputInstanceId] = []
                node.inputs[inputInstanceId] = order
                node.values[inputInstanceId] = {
                    branches: [],
                    stats: {
                        branchCount: 0,
                        branchValueCountDomain: [0, 0],
                        treeStructure: 'empty',
                        valueCount: 0,
                        valueTypes: [],
                    },
                }
                node.portConfigurations[inputInstanceId] = {
                    label: null,
                    flags: [],
                }
            }

            for (const output of templateOutputs) {
                const { __order: order } = output

                const outputInstanceId = newGuid()

                node.outputs[outputInstanceId] = order
                node.portConfigurations[outputInstanceId] = {
                    label: null,
                    flags: [],
                }
            }

            const { dimensions, anchors } = getNodeDimensions(node, template, preferences)

            node.dimensions = dimensions
            node.anchors = anchors

            const toggleDefaults = getToggleDefaults(template)

            if (toggleDefaults) {
                node.nodeConfiguration = toggleDefaults
            }

            break
        }
        case 'script': {
            const language = getScriptNodeLanguage(guid)

            if (!language) {
                break
            }

            const { configuration, inputs, outputs } = getScriptNodeDefaults(language)

            inputs.forEach((label, order) => {
                const inputInstanceId = newGuid()

                node.sources[inputInstanceId] = []
                node.inputs[inputInstanceId] = order
                node.values[inputInstanceId] = createEmptyTree()
                // no type hint by default
                node.portConfigurations[inputInstanceId] = {
                    label,
                    flags: [],
                    access: 'item',
                }
            })

            outputs.forEach((label, order) => {
                const outputInstanceId = newGuid()

                node.outputs[outputInstanceId] = order
                node.portConfigurations[outputInstanceId] = {
                    label,
                    flags: [],
                }
            })

            node.nodeConfiguration = configuration

            const { dimensions, anchors } = getNodeDimensions(node, template, preferences)

            node.dimensions = dimensions
            node.anchors = anchors

            break
        }
        case 'expression': {
            const defaultInputLabels = ['x', 'y']
            const defaultInputValues = ['9', '8']

            for (const input of templateInputs) {
                const { __order: order } = input

                const inputInstanceId = newGuid()

                node.sources[inputInstanceId] = []
                node.inputs[inputInstanceId] = order
                node.values[inputInstanceId] = defaultInputValues[order] !== undefined
                    ? createSingleValue(defaultInputValues[order], 'number')
                    : createEmptyTree()
                node.portConfigurations[inputInstanceId] = {
                    label: defaultInputLabels[order] ?? null,
                    flags: [],
                }
            }

            for (const output of templateOutputs) {
                const { __order: order } = output

                const outputInstanceId = newGuid()

                node.outputs[outputInstanceId] = order
                node.portConfigurations[outputInstanceId] = {
                    label: null,
                    flags: [],
                }
            }

            node.nodeConfiguration = {
                expression: 'x + y',
            } as NodePen.ExpressionConfig

            const { dimensions, anchors } = getNodeDimensions(node, template, preferences)

            node.dimensions = dimensions
            node.anchors = anchors

            break
        }
        case 'generic-parameter': {
            node.outputs['output'] = 0
            node.inputs['input'] = 0
            node.portConfigurations = {
                input: {
                    label: null,
                    flags: []
                },
                output: {
                    label: null,
                    flags: []
                }
            }
            node.dimensions = {
                width: 2 * DIMENSIONS.NODE_PORT_MINIMUM_WIDTH + DIMENSIONS.NODE_LABEL_WIDTH + 4 * DIMENSIONS.NODE_INTERNAL_PADDING,
                height: DIMENSIONS.NODE_LABEL_WIDTH
            }
            node.anchors = {
                'labelDeltaX': {
                    dx: 21,
                    dy: 0
                },
                'output': {
                    dx: node.dimensions.width,
                    dy: node.dimensions.height / 2
                },
                'input': {
                    dx: 0,
                    dy: node.dimensions.height / 2
                }
            }
            node.sources = {
                'input': []
            }

            // Trying to stay positive
            if (template.name.toLowerCase() === 'boolean') {
                node.values['input'] = createSingleValue('true', 'boolean')
            } else {
                node.values['input'] = {
                    branches: [],
                    stats: {
                        branchCount: 0,
                        branchValueCountDomain: [0, 0],
                        treeStructure: 'empty',
                        valueCount: 0,
                        valueTypes: [],
                    },
                }
            }

            break
        }
        case 'number-slider': {
            node.inputs['input'] = 0
            node.outputs['output'] = 0
            node.portConfigurations = {
                input: {
                    label: null,
                    flags: []
                },
                output: {
                    label: null,
                    flags: []
                }
            }
            node.dimensions = {
                width: DIMENSIONS.NUMBER_SLIDER_VALUE_WIDTH + DIMENSIONS.NUMBER_SLIDER_SLIDER_WIDTH + 5 * DIMENSIONS.NODE_INTERNAL_PADDING,
                height: DIMENSIONS.NUMBER_SLIDER_HEIGHT
            }
            node.anchors = {
                'labelDeltaX': {
                    dx: 0,
                    dy: 0
                },
                'output': {
                    dx: node.dimensions.width,
                    dy: node.dimensions.height / 2
                },
                'handle': {
                    dx: 0,
                    dy: 0
                }
            }
            node.values['input'] = createSingleValue('5', 'number')
            node.nodeConfiguration = {
                min: 0,
                max: 10,
                precision: 2
            } as NodePen.NumberSliderConfig

            break
        }
        case 'md-slider': {
            node.inputs['input'] = 0
            node.outputs['output'] = 0
            node.portConfigurations = {
                input: {
                    label: null,
                    flags: []
                },
                output: {
                    label: null,
                    flags: []
                }
            }
            node.dimensions = {
                width: DIMENSIONS.MD_SLIDER_SIZE,
                height: DIMENSIONS.MD_SLIDER_SIZE
            }
            node.anchors = {
                'labelDeltaX': {
                    dx: 0,
                    dy: 0
                },
                'output': {
                    dx: node.dimensions.width,
                    dy: node.dimensions.height / 2
                },
            }
            node.sources['input'] = []
            node.values['input'] = createSingleValue('0.5,0.5,0', 'point')
            node.nodeConfiguration = {
                mode: '2D',
                x: { min: 0, max: 1 },
                y: { min: 0, max: 1 },
                z: { min: 0, max: 1 },
            } as NodePen.MDSliderConfig

            break
        }
        case 'graph-mapper': {
            node.inputs['input'] = 0
            node.outputs['output'] = 0
            node.portConfigurations = {
                input: {
                    label: null,
                    flags: []
                },
                output: {
                    label: null,
                    flags: []
                }
            }
            node.dimensions = {
                width: DIMENSIONS.GRAPH_MAPPER_SIZE,
                height: DIMENSIONS.GRAPH_MAPPER_SIZE
            }
            node.anchors = {
                'labelDeltaX': {
                    dx: 0,
                    dy: 0
                },
                'input': {
                    dx: 0,
                    dy: node.dimensions.height / 2
                },
                'output': {
                    dx: node.dimensions.width,
                    dy: node.dimensions.height / 2
                },
            }
            node.sources['input'] = []
            node.values['input'] = createEmptyTree()
            node.nodeConfiguration = {
                graphType: null,
                grips: [],
                domain: {
                    source: { min: 0, max: 1 },
                    target: { min: 0, max: 1 },
                },
            } as NodePen.GraphMapperConfig

            break
        }
        case 'panel': {
            node.inputs['input'] = 0
            node.outputs['output'] = 0
            node.portConfigurations = {
                input: {
                    label: null,
                    flags: []
                },
                output: {
                    label: null,
                    flags: []
                }
            }
            node.dimensions = {
                width: DIMENSIONS.PANEL_DEFAULT_WIDTH,
                height: DIMENSIONS.PANEL_DEFAULT_HEIGHT
            }
            node.anchors = {
                'labelDeltaX': {
                    dx: 0,
                    dy: 0
                },
                'input': {
                    dx: 0,
                    dy: DIMENSIONS.PANEL_DEFAULT_HEIGHT / 2
                },
                'output': {
                    dx: DIMENSIONS.PANEL_DEFAULT_WIDTH,
                    dy: DIMENSIONS.PANEL_DEFAULT_HEIGHT / 2
                }
            }
            node.nodeConfiguration = {
                textContent: null,
                multilineData: false
            } as NodePen.PanelConfig
            node.sources['input'] = []
            node.values['input'] = createSingleValue('', 'string')

            // Grasshopper 2's Text Input takes no wires: a panel with no input port, showing what it says.
            if (template.guid === COMPONENTS.GHZ.TEXT_INPUT) {
                delete node.inputs['input']
                delete node.portConfigurations['input']
                delete node.anchors['input']
                delete node.sources['input']
                delete node.values['input']
                node.nodeConfiguration = { textContent: '', multilineData: false } as NodePen.PanelConfig
            }

            break
        }
        case 'value-list': {
            node.inputs['input'] = 0
            node.outputs['output'] = 0
            node.portConfigurations = {
                input: {
                    label: null,
                    flags: []
                },
                output: {
                    label: null,
                    flags: []
                }
            }
            node.dimensions = {
                width: DIMENSIONS.VALUE_LIST_WIDTH,
                height: DIMENSIONS.VALUE_LIST_HEIGHT
            },
                node.anchors = {
                    'labelDeltaX': {
                        dx: 0,
                        dy: 0
                    },
                    'output': {
                        dx: node.dimensions.width,
                        dy: node.dimensions.height / 2
                    },
                },
                node.nodeConfiguration = {
                    listMode: 'dropdown',
                    items: [
                        {
                            name: 'Ladybug',
                            expression: "\"Ladybug\"",
                            isSelected: true,
                        },
                        {
                            name: 'Pufferfish',
                            expression: "\"Pufferfish\"",
                            isSelected: false
                        },
                        {
                            name: 'Weaverbird',
                            expression: "\"Weaverbird\"",
                            isSelected: false
                        }
                    ]
                } as NodePen.ValueListConfig
            node.sources['input'] = []
            node.values['input'] = createEmptyTree()

            break
        }
        case 'boolean-toggle': {
            node.inputs['input'] = 0
            node.outputs['output'] = 0
            node.portConfigurations = {
                input: {
                    label: 'Toggle',
                    flags: []
                },
                output: {
                    label: null,
                    flags: []
                }
            }
            node.dimensions = {
                width: DIMENSIONS.BOOLEAN_TOGGLE_WIDTH,
                height: DIMENSIONS.BOOLEAN_TOGGLE_HEIGHT
            }
            node.anchors = {
                'labelDeltaX': {
                    dx: 0,
                    dy: 0
                },
                'output': {
                    dx: node.dimensions.width,
                    dy: node.dimensions.height / 2
                },
            }
            node.nodeConfiguration = {
                value: false
            } as NodePen.BooleanToggleConfig
            node.sources['input'] = []
            node.values['input'] = createEmptyTree()

            break
        }
        case 'color-swatch': {
            node.inputs['input'] = 0
            node.outputs['output'] = 0
            node.portConfigurations = {
                input: {
                    label: null,
                    flags: []
                },
                output: {
                    label: null,
                    flags: []
                }
            }
            node.dimensions = {
                width: DIMENSIONS.COLOR_SWATCH_WIDTH,
                height: DIMENSIONS.COLOR_SWATCH_HEIGHT
            }
            node.anchors = {
                'labelDeltaX': {
                    dx: 0,
                    dy: 0
                },
                'output': {
                    dx: node.dimensions.width,
                    dy: node.dimensions.height / 2
                },
            }
            node.nodeConfiguration = {
                r: 243,
                g: 149,
                b: 50
            } as NodePen.ColorSwatchConfig
            node.sources['input'] = []
            node.values['input'] = createEmptyTree()

            break
        }
        case 'relay': {
            node.inputs['input'] = 0
            node.outputs['output'] = 0
            node.portConfigurations = {
                input: {
                    label: null,
                    flags: []
                },
                output: {
                    label: null,
                    flags: []
                }
            }
            node.dimensions = {
                width: DIMENSIONS.RELAY_WIDTH,
                height: DIMENSIONS.RELAY_HEIGHT
            }
            node.anchors = {
                'labelDeltaX': {
                    dx: 0,
                    dy: 0
                },
                'input': {
                    dx: 0,
                    dy: DIMENSIONS.RELAY_HEIGHT / 2
                },
                'output': {
                    dx: DIMENSIONS.RELAY_WIDTH,
                    dy: DIMENSIONS.RELAY_HEIGHT / 2
                },
            }
            node.sources['input'] = []
            node.values['input'] = createEmptyTree()

            break
        }
        case 'color-gradient': {
            for (const input of templateInputs) {
                const { __order: order } = input

                const inputInstanceId = newGuid()

                node.sources[inputInstanceId] = []
                node.inputs[inputInstanceId] = order
                node.values[inputInstanceId] = {
                    branches: [],
                    stats: {
                        branchCount: 0,
                        branchValueCountDomain: [0, 0],
                        treeStructure: 'empty',
                        valueCount: 0,
                        valueTypes: [],
                    },
                }
                node.portConfigurations[inputInstanceId] = {
                    label: null,
                    flags: [],
                }
            }

            for (const output of templateOutputs) {
                const { __order: order } = output

                const outputInstanceId = newGuid()

                node.outputs[outputInstanceId] = order
                node.portConfigurations[outputInstanceId] = {
                    label: null,
                    flags: [],
                }
            }

            const { dimensions, anchors } = getGradientDimensions(node, template)

            node.dimensions = dimensions
            node.anchors = anchors

            node.nodeConfiguration = {
                grips: [
                    { position: 0.1, colorLeft: { r: 152, g: 226, b: 198 }, colorRight: { r: 152, g: 226, b: 198 } },
                    { position: 0.9, colorLeft: { r: 63, g: 204, b: 221 }, colorRight: { r: 63, g: 204, b: 221 } },
                ],
                linear: false,
                locked: false,
            } as NodePen.GradientConfig

            break
        }
    }

    return node
}
