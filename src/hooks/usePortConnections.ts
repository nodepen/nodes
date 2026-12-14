import { useMemo } from 'react'
import { useStoreRef } from '$'
import type * as NodePen from '@/types'
import { getClusterByNodeInstanceId } from '@/utils/clusters/getClusterForNode'
import { getNodeTypeForTemplate, type NodePenNodeType } from '@/utils/templates/getNodeTypeForTemplate'
import { getPortTemplate, type PortReference } from '@/utils/ports/getPortTemplate'

export type PortConnection = {
    input: PortConnectionEnd
    output: PortConnectionEnd
    meta: PortConnectionInfo
}

type PortConnectionEnd = {
    nodeInstanceId: string
    portInstanceId: string
}

type PortConnectionInfo = {
    label: string
    typeName: NodePen.DataTreeValueType
}

/**
 * Get every connection to the given port.
 * @remarks Connections are only stored on inputs, so output ports must search the entire graph.
 */
export const usePortConnections = (
    nodeInstanceId: string,
    portInstanceId: string,
    direction: 'input' | 'output'
): PortConnection[] => {
    const document = useStoreRef((state) => state.document)
    const templates = useStoreRef((state) => state.templates)

    return useMemo(() => {
        const port: PortConnectionEnd = { nodeInstanceId, portInstanceId }

        if (direction === 'input') {
            const sources = document.current.nodes[nodeInstanceId]?.sources[portInstanceId] ?? []

            return sources.map((source) => ({
                input: port,
                output: source,
                meta: getPortConnectionInfo(document.current, templates.current, { ...source, direction: 'output' }),
            }))
        }

        const connections: PortConnection[] = []

        for (const node of Object.values(document.current.nodes)) {
            for (const [inputInstanceId, sources] of Object.entries(node.sources)) {
                if (sources.some((source) => source.nodeInstanceId === nodeInstanceId && source.portInstanceId === portInstanceId)) {
                    const input: PortConnectionEnd = { nodeInstanceId: node.instanceId, portInstanceId: inputInstanceId }

                    connections.push({
                        input,
                        output: port,
                        meta: getPortConnectionInfo(document.current, templates.current, { ...input, direction: 'input' }),
                    })
                }
            }
        }

        return connections
    }, [nodeInstanceId, portInstanceId, direction])
}


const getTypeName = (nodeType: NodePenNodeType, portTemplate: NodePen.PortTemplate): NodePen.DataTreeValueType => {
    switch (nodeType) {
        case 'number-slider': {
            return 'number'
        }
        case 'value-list': {
            return 'data'
        }
        default: {
            return portTemplate.typeName as NodePen.DataTreeValueType
        }
    }
}

/** Describe the port at the other end of a wire. */
const getPortConnectionInfo = (
    document: NodePen.Document,
    templates: Record<string, NodePen.NodeTemplate>,
    ref: PortReference
): PortConnectionInfo => {
    const { nodeInstanceId, portInstanceId } = ref

    const node = document.nodes[nodeInstanceId]

    if (!node) {
        return { label: 'Unknown', typeName: 'data' }
    }

    const configurationTypeName = (node.portConfigurations[portInstanceId]?.typeName ?? 'data') as NodePen.DataTreeValueType
    const portLabel = node.portConfigurations[portInstanceId]?.label?.trim()

    if (node.templateId === 'cluster') {
        const cluster = getClusterByNodeInstanceId(document, nodeInstanceId)
        const nodeLabel = cluster?.ref ? cluster.meta?.documentName ?? 'Cluster' : 'Empty Cluster'

        return {
            label: portLabel ? `${nodeLabel} (${portLabel})` : nodeLabel,
            typeName: configurationTypeName
        }
    }

    const template = templates[node.templateId]

    if (!template) {
        return {
            label: portLabel ? `Unknown (${portLabel})` : 'Unknown',
            typeName: configurationTypeName
        }
    }

    const nodeType = getNodeTypeForTemplate(template)
    const portTemplate = getPortTemplate(document, [template], ref)
    const typeName = getTypeName(nodeType, portTemplate)
    const defaultNickname = portTemplate.nickName.trim()

    if (nodeType === 'generic-parameter') {
        const nodeLabel = node.portConfigurations['input']?.label?.trim() ?? template.name

        return {
            label: `${nodeLabel} (${defaultNickname})`,
            typeName
        }
    }

    const nickname = portLabel ?? defaultNickname

    return {
        label: nickname ? `${template.name} (${nickname})` : template.name,
        typeName
    }
}