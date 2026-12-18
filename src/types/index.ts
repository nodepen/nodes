export type { Document, DocumentLanguage } from './Document'
export type { DocumentGroup } from './DocumentGroup'
export type { DocumentNode } from './DocumentNode'
export type { DocumentSettings, DocumentUnits } from './settings/DocumentSettings'
export type { DocumentPreferences } from './settings/DocumentPreferences'
export type { DocumentControls, DocumentControl } from './controls/DocumentControls'
export type { BooleanToggleConfig, ColorSwatchConfig, ExpressionConfig, GenericConfiguration, GradientConfig, GradientGrip, GradientGripColor, GraphMapperConfig, GraphMapperDomain, GraphMapperGraphType, GraphMapperGrip, MDSliderConfig, MDSliderDomain, MDSliderMode, NumberSliderConfig, PanelConfig, ScriptNodeConfig, ScriptNodeLanguage, ValueListConfig } from './config'
export type {
    DataTree,
    DataTreeBranch,
    DataTreePath,
    DataTreeStructure,
    DataTreeValue,
    DataTreeValueType,
} from './data'
export type { PortConfiguration, PortFlag } from './ports'
export type { DocumentSolutionData, DocumentSolutionFlags, DocumentSolutionStatusMessage, NodeSolutionData, PortSolutionData } from './solution'
export type { NodeTemplate, NodeToggle, PortAccess, PortTemplate } from './templates'
export type { DocumentAttachmentType, DocumentAttachments } from './attachments'
export type { DocumentPresence } from './presence'
export type { AppFlags, AppFeatures } from './App'
export type { DocumentCluster } from './clusters'

export type NodePortReference = {
    nodeInstanceId: string
    portInstanceId: string
}

export type WireEditMode = 'set' | 'merge' | 'remove' | 'move'