import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { commitCameraAnchor } from '@/store/utils'
import type * as NodePen from '@/types'
import { COLORS, COMPONENTS } from '@/constants'
import { useDispatch, useStore } from '@/store'
import { usePortLabel } from '@/hooks/usePortLabel'
import { usePortTemplate } from '@/hooks/usePortTemplate'
import { usePortValues } from '@/hooks'
import { getDataTreeSummary, getDataTreeValueString, tryCreateSingleValue, tryGetSingleValue } from '@/utils/data-trees'
import { getNodeTypeForTemplate } from '@/utils/templates/getNodeTypeForTemplate'
import { expireSolution } from '@/store/utils'
import { saveDocument } from '@/store/utils/saveDocument'
import { PortTypeIcon } from '@/components/icons'
import { DocumentControlsNumberSlider } from './DocumentControlsNumberSlider'
import { DocumentControlsBoolean } from './DocumentControlsBoolean'
import { DocumentControlsGeometry } from './DocumentControlsGeometry'
import { DocumentControlsFile } from './DocumentControlsFile'
import { DocumentControlsValueList } from './DocumentControlsValueList'
import { DocumentControlsBooleanToggle } from './DocumentControlsBooleanToggle'
import { DocumentControlsColorSwatch } from './DocumentControlsColorSwatch'
import { useIsEditable } from '@/hooks/useIsEditable'
import { useFlag } from '@/hooks/useFlag'
import { getNumberSliderConfig } from '@/utils/nodes/getNumberSliderConfig'
import { getColorSwatchConfig, getValueListConfig } from '@/utils/nodes/getControlConfigs'

type DocumentControlsRowProps = {
    nodeInstanceId: string
    portInstanceId: string
    controlType: 'input' | 'output'
}

export const DocumentControlsRow = ({ nodeInstanceId, portInstanceId, controlType }: DocumentControlsRowProps) => {
    const { apply, moveControl } = useDispatch()

    const isEditable = useIsEditable()

    const isControlsEditable = useFlag('isControlsEditable')

    const isValueEditable = controlType === 'input' && isControlsEditable

    const labelPortInstanceId = useMemo(() => {
        const node = useStore.getState().document.nodes[nodeInstanceId]
        return getNodeTypeForTemplate(useStore.getState().templates[node.templateId]) === 'generic-parameter' ? 'input' : portInstanceId
    }, [nodeInstanceId])

    const { currentLabel } = usePortLabel(nodeInstanceId, labelPortInstanceId)
    const portTemplate = usePortTemplate(nodeInstanceId, portInstanceId)

    const currentDataTree = usePortValues(nodeInstanceId, portInstanceId)
    const currentValue = tryGetSingleValue(currentDataTree ?? undefined)

    const isFilePathOutput = useStore((state) => controlType === 'output' && state.document.nodes[nodeInstanceId]?.templateId === COMPONENTS.GH.FILE_PATH)

    const valueType = (isFilePathOutput ? 'file path' : (currentValue?.type ?? portTemplate?.typeName ?? 'string')) as NodePen.DataTreeValueType

    const hasMultipleValues = (currentDataTree?.stats?.valueCount ?? 0) > 1

    const numberSliderConfig = useStore((state) => {
        const node = state.document.nodes[nodeInstanceId]
        const template = node ? state.templates[node.templateId] : undefined

        if (!node || !template || getNodeTypeForTemplate(template) !== 'number-slider') {
            return null
        }

        return getNumberSliderConfig(node)
    })

    const valueListConfig = useStore((state) => {
        const node = state.document.nodes[nodeInstanceId]
        const template = node ? state.templates[node.templateId] : undefined

        if (!node || !template || getNodeTypeForTemplate(template) !== 'value-list') {
            return null
        }

        return getValueListConfig(node)
    })

    const colorSwatchConfig = useStore((state) => {
        const node = state.document.nodes[nodeInstanceId]
        const template = node ? state.templates[node.templateId] : undefined

        if (!node || !template || getNodeTypeForTemplate(template) !== 'color-swatch') {
            return null
        }

        return getColorSwatchConfig(node)
    })

    const [internalLabel, setInternalLabel] = useState(currentLabel)
    useEffect(() => {
        setInternalLabel(currentLabel)
    }, [currentLabel])

    const [internalValue, setInternalValue] = useState(getDataTreeValueString(currentValue))
    useEffect(() => {
        setInternalValue(getDataTreeValueString(currentValue))
    }, [currentValue])

    const commitValue = useCallback((next: string) => {
        const dataTree = tryCreateSingleValue(next, valueType)

        if (!dataTree) {
            // Invalid for this type, snap back to the last known-good value.
            setInternalValue(getDataTreeValueString(currentValue))
            return
        }

        apply((state) => {
            const node = state.document.nodes[nodeInstanceId]

            if (!node) {
                return
            }

            node.values[portInstanceId] = dataTree
            expireSolution(state)
        })
    }, [apply, currentValue, nodeInstanceId, portInstanceId, valueType])

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        setInternalValue(e.currentTarget.value)
    }, [])

    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        e.stopPropagation()
        e.nativeEvent.stopImmediatePropagation()

        if (e.key.toLowerCase() === 'enter') {
            e.currentTarget.blur()
        }
    }, [])

    const handleFocus = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
        e.currentTarget.select()
    }, [])

    const handleBlur = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
        commitValue(e.currentTarget.value)
    }, [commitValue])

    const handleLabelChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        setInternalLabel(e.currentTarget.value)
    }, [])

    const handleLabelKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
        e.stopPropagation()
        e.nativeEvent.stopImmediatePropagation()

        if (e.key.toLowerCase() === 'enter') {
            e.currentTarget.blur()
        }
    }, [])

    const handleLabelFocus = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
        e.currentTarget.select()
    }, [])

    const handleLabelBlur = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
        const nextLabel = e.currentTarget.value

        setInternalLabel(nextLabel)
        e.currentTarget.scroll(0, 0)

        if (nextLabel === currentLabel) {
            return
        }

        apply((state) => {
            const node = state.document.nodes[nodeInstanceId]

            if (!node) {
                return
            }

            node.portConfigurations[labelPortInstanceId] ??= {
                label: null,
                flags: []
            }
            node.portConfigurations[labelPortInstanceId].label = nextLabel
            saveDocument(state)
        })
    }, [apply, currentLabel, nodeInstanceId, portInstanceId])

    const handleLocateSource = useCallback(() => {
        apply((state) => {
            const node = state.document.nodes[nodeInstanceId]

            if (!node) {
                return
            }

            const { position, dimensions } = node

            // TODO: Slick "pan to position"
            state.camera.position = {
                x: position.x + dimensions.width / 2,
                y: -(position.y + dimensions.width / 2)
            }
            commitCameraAnchor(state)
            state.registry.selection.nodes = [nodeInstanceId]
        })
    }, [])

    const handleMoveUp = useCallback(() => {
        moveControl(controlType, nodeInstanceId, portInstanceId, -1)
    }, [moveControl, controlType, nodeInstanceId, portInstanceId])

    const handleMoveDown = useCallback(() => {
        moveControl(controlType, nodeInstanceId, portInstanceId, 1)
    }, [moveControl, controlType, nodeInstanceId, portInstanceId])

    const nodeType = useStore((state) => {
        const node = state.document.nodes[nodeInstanceId]
        return node ? getNodeTypeForTemplate(state.templates[node.templateId]) : 'unknown'
    })

    const getInputRow = () => {
        switch (nodeType) {
            case 'number-slider': {
                if (!numberSliderConfig) {
                    console.log(`🐍 Tried to render input for number slider with no config!`)
                    return null
                }
                return <DocumentControlsNumberSlider nodeInstanceId={nodeInstanceId} portInstanceId={portInstanceId} config={numberSliderConfig} isDisabled={!isValueEditable} />
            }
            case 'value-list': {
                if (!valueListConfig) {
                    console.log(`🐍 Tried to render input for value list with no config!`)
                    return null
                }
                return <DocumentControlsValueList nodeInstanceId={nodeInstanceId} config={valueListConfig} isDisabled={!isValueEditable} />
            }
            case 'boolean-toggle': {
                return <DocumentControlsBooleanToggle nodeInstanceId={nodeInstanceId} isDisabled={!isValueEditable} />
            }
            case 'color-swatch': {
                if (!colorSwatchConfig) {
                    console.log(`🐍 Tried to render input for color swatch with no config!`)
                    return null
                }
                return <DocumentControlsColorSwatch nodeInstanceId={nodeInstanceId} config={colorSwatchConfig} isDisabled={!isValueEditable} />
            }
            case 'generic-node':
            case 'expression':
            case 'script':
            case 'generic-parameter':
            case 'md-slider':
            case 'graph-mapper':
            case 'color-gradient': {
                switch (valueType) {
                    case 'boolean': {
                        return <DocumentControlsBoolean nodeInstanceId={nodeInstanceId} portInstanceId={portInstanceId} isDisabled={!isValueEditable} />
                    }
                    case 'number':
                    case 'integer':
                    case 'text':
                    case 'string': {
                        return <input
                            className={`np-text-dark ${isValueEditable ? 'hover:np-bg-grey' : ''} np-w-full np-h-5 np-pl-1 np-rounded-sm np-text-xs np-font-panel np-font-[800] placeholder:np-text-grey-3 focus:np-outline-none -np-translate-y-1`}
                            value={hasMultipleValues && controlType === 'output' ? getDataTreeSummary(currentDataTree) : internalValue}
                            placeholder={`${isValueEditable ? 'Set' : 'Unset'} ${valueType} value`}
                            disabled={!isValueEditable}
                            onChange={handleChange}
                            onKeyDown={handleKeyDown}
                            onFocus={handleFocus}
                            onBlur={handleBlur}
                        />
                    }
                    case 'point':
                    case 'circle':
                    case 'curve':
                    case 'line':
                    case 'mesh':
                    case 'surface':
                    case 'extrusion':
                    case 'brep':
                    case 'box':
                    case 'geometry':
                        return <DocumentControlsGeometry nodeInstanceId={nodeInstanceId} portInstanceId={portInstanceId} valueType={valueType} isDisabled={!isValueEditable} />
                    case 'file path' as NodePen.DataTreeValueType:
                    case 'file':
                        if (controlType === 'output') {
                            return <input
                                className="np-text-dark np-w-full np-h-5 np-pl-1 np-rounded-sm np-text-xs np-font-panel np-font-[800] placeholder:np-text-grey-3 focus:np-outline-none -np-translate-y-1"
                                value={hasMultipleValues ? getDataTreeSummary(currentDataTree) : internalValue}
                                placeholder="No file path"
                                title={hasMultipleValues ? undefined : internalValue}
                                disabled
                                readOnly
                            />
                        }
                        return <DocumentControlsFile nodeInstanceId={nodeInstanceId} portInstanceId={portInstanceId} isDisabled={!isValueEditable} />
                    case 'data': {
                        return <input
                            className="np-text-dark np-w-full np-h-5 np-pl-1 np-rounded-sm np-text-xs np-font-panel np-font-[800] placeholder:np-text-grey-3 focus:np-outline-none -np-translate-y-1"
                            value={hasMultipleValues ? getDataTreeSummary(currentDataTree) : internalValue}
                            placeholder="No data"
                            disabled
                            readOnly
                        />
                    }
                    case 'reference':
                    default:
                        return null
                }
            }
            default:
                return null
        }
    }

    return (
        <div className="np-w-full np-flex np-flex-col np-pl-0.5 np-pr-0.5">
            <div className="np-w-full np-pl-3 np-flex np-items-center np-justify-start">
                <PortTypeIcon r={16} typeName={valueType} />
                <input
                    className={`${isEditable ? 'hover:np-bg-grey ' : ''} np-ml-1 np-min-w-0 np-flex-grow np-h-5 np-pl-1 np-pt-0.5 np-rounded-sm np-text-xs np-text-dark np-font-panel np-font-[800] focus:np-outline-none`}
                    value={internalLabel}
                    disabled={!isEditable}
                    onChange={handleLabelChange}
                    onKeyDown={handleLabelKeyDown}
                    onFocus={handleLabelFocus}
                    onBlur={handleLabelBlur}
                />
                <div className="np-mr-0.5 np-pr-1 np-flex np-items-center">
                    <div className="np-w-5 np-h-5 np-flex np-justify-center np-items-center np-rounded-full hover:np-bg-grey hover:np-cursor-pointer" onClick={handleLocateSource}>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke={COLORS.DARK} className="np-size-3">
                            <path d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                        </svg>
                    </div>
                    {isEditable ? (<>
                        <div className="np-w-5 np-h-5 np-flex np-justify-center np-items-center np-rounded-full hover:np-bg-grey hover:np-cursor-pointer" onClick={handleMoveUp}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke={COLORS.DARK} className="np-size-3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" vectorEffect="non-scaling-stroke" />
                            </svg>
                        </div>
                        <div className="np-w-5 np-h-5 np-flex np-justify-center np-items-center np-rounded-full hover:np-bg-grey hover:np-cursor-pointer" onClick={handleMoveDown}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke={COLORS.DARK} className="np-size-3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" vectorEffect="non-scaling-stroke" />
                            </svg>
                        </div>
                    </>) : null}
                </div>
            </div>
            <div className='np-w-full np-h-5 np-mb-1.5 np-pl-8'>
                {getInputRow()}
            </div>
        </div>
    )
}
