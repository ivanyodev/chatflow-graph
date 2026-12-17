import { initViewport } from './canvas/viewport.js';
import { initNodeLayer } from './canvas/nodeLayer.js';
import { initEdgeLayer } from './canvas/edgeLayer.js';   // debe iniciarse después de viewport y nodeLayer
import { initPalette } from './ui/palette.js';
import { initTopbar } from './ui/topbar.js';
import { initZoomControls } from './ui/zoomControls.js';
import { initShortcuts } from './ui/shortcuts.js';
import { initContextMenu } from './ui/contextMenu.js';
import { initPropertiesModal } from './ui/propertiesModal.js';
import { initVariablesModal } from './ui/variablesModal.js';

initPalette(); initTopbar(); initZoomControls(); initShortcuts(); initContextMenu(); initPropertiesModal();
initVariablesModal();
initViewport(); initNodeLayer(); initEdgeLayer();
