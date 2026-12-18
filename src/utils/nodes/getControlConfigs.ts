import type * as NodePen from '@/types'

/*
 * A control's `nodeConfiguration`. A node normally carries one; one that does not (a Grasshopper 2
 * control read before compute wrote them) is drawn with these defaults. Drawing it writes nothing
 * into the document: until somebody changes it, compute keeps what the control's own state has.
 * See `getNumberSliderConfig` for the slider's.
 */

export const getPanelConfig = (node: NodePen.DocumentNode): NodePen.PanelConfig =>
    (node.nodeConfiguration as NodePen.PanelConfig | undefined) ?? { textContent: null, multilineData: false }

export const getBooleanToggleConfig = (node: NodePen.DocumentNode): NodePen.BooleanToggleConfig =>
    (node.nodeConfiguration as NodePen.BooleanToggleConfig | undefined) ?? { value: false }

export const getColorSwatchConfig = (node: NodePen.DocumentNode): NodePen.ColorSwatchConfig =>
    (node.nodeConfiguration as NodePen.ColorSwatchConfig | undefined) ?? { r: 255, g: 255, b: 255 }

export const getValueListConfig = (node: NodePen.DocumentNode): NodePen.ValueListConfig =>
    (node.nodeConfiguration as NodePen.ValueListConfig | undefined) ?? { listMode: 'dropdown', items: [] }
