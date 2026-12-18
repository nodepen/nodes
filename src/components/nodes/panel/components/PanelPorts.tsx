import React from 'react'
import type * as NodePen from '@/types'
import PanelPort from './PanelPort'
import { getPanelPortTemplate } from '@/utils/templates/getGenericParameterDefinition'

type PanelPortsProps = {
    node: NodePen.DocumentNode
    template: NodePen.NodeTemplate
}

export const PanelPorts = ({ node, template }: PanelPortsProps) => {
    const { instanceId: id } = node

    return (
        <>
            {/* Grasshopper 2's Text Input takes no wires, so its node has no input. */}
            {'input' in node.inputs ? <PanelPort nodeInstanceId={id} portInstanceId='input' template={getPanelPortTemplate(template, 'input')} /> : null}
            <PanelPort nodeInstanceId={id} portInstanceId='output' template={getPanelPortTemplate(template, 'output')} />
        </>
    )
}