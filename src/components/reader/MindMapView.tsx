import React, { useState, useRef, useMemo, useEffect, useLayoutEffect, useCallback } from 'react';
import { Book, MindMapNode } from '../../types';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Minimize2,
  RotateCcw, 
  Search, 
  Download, 
  ChevronRight, 
  BookOpen, 
  Layers,
  Sparkles,
  Info,
  Volume2,
  X,
  GripVertical
} from 'lucide-react';

interface MindMapViewProps {
  book: Book;
  onStartAudio: (headline: string, text: string) => void;
  fontSizeIndex?: number;
}

interface LayoutNode {
  id: string;
  label: string;
  description?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  level: number;
  branchIdx: number;
  isLeft: boolean;
  children: LayoutNode[];
  isExpanded: boolean;
  rawNode: MindMapNode;
  parent?: LayoutNode;
}

interface ConnectorPath {
  id: string;
  d: string;
  color: string;
  isHighlighted: boolean;
}

const BRANCH_COLORS = [
  { stroke: '#10b981', fill: '#ecfdf5', darkFill: '#064e3b', border: '#10b981', text: '#065f46', darkText: '#a7f3d0' }, // Emerald
  { stroke: '#6366f1', fill: '#eef2ff', darkFill: '#312e81', border: '#6366f1', text: '#3730a3', darkText: '#c7d2fe' }, // Indigo
  { stroke: '#f59e0b', fill: '#fffbeb', darkFill: '#78350f', border: '#f59e0b', text: '#92400e', darkText: '#fde68a' }, // Amber
  { stroke: '#8b5cf6', fill: '#f5f3ff', darkFill: '#4c1d95', border: '#8b5cf6', text: '#5b21b6', darkText: '#ddd6fe' }, // Violet
  { stroke: '#f43f5e', fill: '#fff1f2', darkFill: '#881337', border: '#f43f5e', text: '#9f1239', darkText: '#fecdd3' }, // Rose
  { stroke: '#06b6d4', fill: '#ecfeff', darkFill: '#164e63', border: '#06b6d4', text: '#155e75', darkText: '#a5f3fc' }, // Cyan
];

export const MindMapView: React.FC<MindMapViewProps> = ({ book, onStartAudio, fontSizeIndex = 1 }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Canvas Viewport State (Pan & Zoom)
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Map Mode: 'bilateral' (Bilateral radial tree) or 'horizontal' (Left-to-right logic chart)
  const [layoutMode, setLayoutMode] = useState<'bilateral' | 'horizontal'>('bilateral');

  // Search Filter
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Node for Detailed Inspector
  const [selectedNodeId, setSelectedNodeId] = useState<string>(book.mindMap.id);

  // Concept View Mode: 'detailed' (shows in-depth conceptual summaries inside diagram nodes) vs 'compact'
  const [nodeViewMode, setNodeViewMode] = useState<'detailed' | 'compact'>('detailed');

  // Branch Collapse/Expand State
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

  // Fullscreen State
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Floating Controls Pod Dragging
  interface PodPosition {
    left?: number;
    right?: number;
    top?: number;
    bottom?: number;
  }

  const [podPos, setPodPos] = useState<PodPosition | null>(null);
  const podRef = useRef<HTMLDivElement>(null);
  const podDragRef = useRef<{
    isDragging: boolean;
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
    lastX: number;
    lastY: number;
  }>({
    isDragging: false,
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
    lastX: 0,
    lastY: 0
  });

  const handlePodDragStart = (clientX: number, clientY: number, e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if (!containerRef.current || !podRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const podRect = podRef.current.getBoundingClientRect();

    const currentX = podRect.left - containerRect.left;
    const currentY = podRect.top - containerRect.top;

    podDragRef.current = {
      isDragging: true,
      startX: clientX,
      startY: clientY,
      initialX: currentX,
      initialY: currentY,
      lastX: currentX,
      lastY: currentY
    };

    const handlePointerMove = (moveEvent: MouseEvent | TouchEvent) => {
      if (!podDragRef.current.isDragging || !containerRef.current || !podRef.current) return;
      
      const currentClientX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const currentClientY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;

      const dx = currentClientX - podDragRef.current.startX;
      const dy = currentClientY - podDragRef.current.startY;

      const cRect = containerRef.current.getBoundingClientRect();
      const pRect = podRef.current.getBoundingClientRect();

      const maxX = Math.max(8, cRect.width - pRect.width - 8);
      const maxY = Math.max(8, cRect.height - pRect.height - 8);

      const nextX = Math.min(Math.max(8, podDragRef.current.initialX + dx), maxX);
      const nextY = Math.min(Math.max(8, podDragRef.current.initialY + dy), maxY);

      podDragRef.current.lastX = nextX;
      podDragRef.current.lastY = nextY;

      // While dragging, update live coordinates directly for immediate feedback
      setPodPos({ left: nextX, top: nextY });
    };

    const handlePointerUp = () => {
      podDragRef.current.isDragging = false;
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
      window.removeEventListener('touchcancel', handlePointerUp);

      // On release, anchor relative to the nearest edge (bottom vs top, right vs left)
      // This ensures if placed near the bottom, it stays anchored to the bottom when entering/exiting fullscreen!
      if (containerRef.current && podRef.current) {
        const cRect = containerRef.current.getBoundingClientRect();
        const pRect = podRef.current.getBoundingClientRect();
        const finalX = podDragRef.current.lastX;
        const finalY = podDragRef.current.lastY;

        const isBottom = finalY > (cRect.height - pRect.height) / 2;
        const isRight = finalX > (cRect.width - pRect.width) / 2;

        setPodPos({
          ...(isRight
            ? { right: Math.max(8, Math.round(cRect.width - finalX - pRect.width)) }
            : { left: Math.max(8, Math.round(finalX)) }
          ),
          ...(isBottom
            ? { bottom: Math.max(8, Math.round(cRect.height - finalY - pRect.height)) }
            : { top: Math.max(8, Math.round(finalY)) }
          )
        });
      }
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: false });
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);
    window.addEventListener('touchcancel', handlePointerUp);
  };

  // Clamp pod position within canvas bounds on resize or fullscreen toggle
  useEffect(() => {
    if (!podPos || !containerRef.current || !podRef.current) return;
    const cRect = containerRef.current.getBoundingClientRect();
    const pRect = podRef.current.getBoundingClientRect();
    const maxX = Math.max(8, cRect.width - pRect.width - 8);
    const maxY = Math.max(8, cRect.height - pRect.height - 8);

    setPodPos(prev => {
      if (!prev) return null;
      const next: PodPosition = {};
      if (prev.left !== undefined) next.left = Math.min(Math.max(8, prev.left), maxX);
      if (prev.right !== undefined) next.right = Math.min(Math.max(8, prev.right), maxX);
      if (prev.top !== undefined) next.top = Math.min(Math.max(8, prev.top), maxY);
      if (prev.bottom !== undefined) next.bottom = Math.min(Math.max(8, prev.bottom), maxY);
      return next;
    });
  }, [isFullscreen]);

  // Toggle fullscreen, lock body scroll, and push history state for mobile back
  const toggleFullscreen = () => {
    setIsFullscreen(prev => {
      const next = !prev;
      if (next) {
        document.body.style.overflow = 'hidden';
        window.history.pushState({ view: 'mindmap-fullscreen' }, '');
      } else {
        document.body.style.overflow = '';
        if (window.history.state?.view === 'mindmap-fullscreen') {
          window.history.back();
        }
      }
      return next;
    });
  };

  // Escape key or browser/mobile back exits fullscreen
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (window.history.state?.view === 'mindmap-fullscreen') {
          window.history.back();
        } else {
          setIsFullscreen(false);
          document.body.style.overflow = '';
        }
      }
    };

    const handlePopState = () => {
      setIsFullscreen(false);
      document.body.style.overflow = '';
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isFullscreen]);

  // Toggle Collapse/Expand
  const toggleNodeExpand = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedMap(prev => ({
      ...prev,
      [nodeId]: prev[nodeId] === false ? true : false
    }));
  };

  // Measured DOM heights per node so layout reflows accurately and nodes never overlap
  const [measuredHeights, setMeasuredHeights] = useState<Record<string, number>>({});
  const nodeElementsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const setNodeElRef = useCallback((id: string) => (el: HTMLDivElement | null) => {
    nodeElementsRef.current[id] = el;
  }, []);

  // Reset measured heights when book, view mode, or font size changes
  useEffect(() => {
    setMeasuredHeights({});
  }, [book.id, nodeViewMode, fontSizeIndex]);

  // Dimensions
  const ROOT_WIDTH = nodeViewMode === 'detailed' ? 350 : 260;
  const NODE_WIDTH = nodeViewMode === 'detailed' ? 320 : 220;
  const H_GAP = nodeViewMode === 'detailed' ? 104 : 90;
  const V_GAP = nodeViewMode === 'detailed' ? 34 : 24;

  // Conservative font-size-aware height estimate (refined by DOM measurement below)
  const getNodeHeight = (node: MindMapNode, isRoot = false): number => {
    const measured = measuredHeights[node.id];
    if (measured && measured > 0) return measured;

    const metrics = [
      { titleChars: 28, titleLH: 20, descChars: 33, descLH: 17 }, // SM
      { titleChars: 24, titleLH: 23, descChars: 28, descLH: 20 }, // MD
      { titleChars: 20, titleLH: 26, descChars: 24, descLH: 23 }, // LG
      { titleChars: 17, titleLH: 30, descChars: 20, descLH: 27 }, // XL
    ][fontSizeIndex] || { titleChars: 24, titleLH: 23, descChars: 28, descLH: 20 };

    const rawDesc = node.description || '';
    const sentences = rawDesc.split(/(?<=[.!?])(?:\s+|\n+)|(?:\r?\n)+/).map(s => s.trim()).filter(Boolean);
    let descLines = 0;
    for (const s of sentences) {
      descLines += Math.max(1, Math.ceil(s.length / (isRoot ? metrics.descChars + 4 : metrics.descChars)));
    }

    const labelLines = Math.max(1, Math.ceil(node.label.length / (isRoot ? metrics.titleChars + 4 : metrics.titleChars)));

    if (isRoot) {
      if (nodeViewMode === 'compact') return Math.max(76, 48 + metrics.titleLH);
      const sentenceBreaks = Math.max(0, sentences.length - 1);
      return Math.max(108, 60 + labelLines * metrics.titleLH + descLines * metrics.descLH + sentenceBreaks * 6);
    }

    if (nodeViewMode === 'compact') return Math.max(60, 44 + metrics.titleLH);

    // Padding (py-3 = 24px) + badge/header row (22px) + label text + description spacing and lines
    let height = 28 + 22 + (labelLines * metrics.titleLH);
    if (descLines > 0) {
      const sentenceBreaks = Math.max(0, sentences.length - 1);
      height += 10 + (descLines * metrics.descLH) + (sentenceBreaks * 6);
    }
    return Math.max(92, height);
  };

  // Calculate layout coordinates recursively
  const { layoutTree, connectors, bounds } = useMemo(() => {
    const rawRoot = book.mindMap;

    // Helper to calculate total bounding height of a subtree
    const getSubtreeHeight = (node: MindMapNode): number => {
      const isExpanded = expandedMap[node.id] !== false;
      const selfHeight = getNodeHeight(node);
      if (!isExpanded || !node.children || node.children.length === 0) {
        return selfHeight;
      }
      let childrenTotalH = 0;
      for (const child of node.children) {
        childrenTotalH += getSubtreeHeight(child);
      }
      childrenTotalH += (node.children.length - 1) * V_GAP;
      return Math.max(selfHeight, childrenTotalH);
    };

    // Construct LayoutNode hierarchy
    const rootH = getNodeHeight(rawRoot, true);
    const rootLayout: LayoutNode = {
      id: rawRoot.id,
      label: rawRoot.label,
      description: rawRoot.description,
      x: -ROOT_WIDTH / 2,
      y: -rootH / 2,
      width: ROOT_WIDTH,
      height: rootH,
      level: 0,
      branchIdx: 0,
      isLeft: false,
      children: [],
      isExpanded: expandedMap[rawRoot.id] !== false,
      rawNode: rawRoot
    };

    const primaryChildren = rawRoot.children || [];
    let rightChildren: MindMapNode[] = [];
    let leftChildren: MindMapNode[] = [];

    if (layoutMode === 'horizontal') {
      rightChildren = primaryChildren;
      leftChildren = [];
    } else {
      // Bilateral: Alternate branches left and right
      primaryChildren.forEach((child, i) => {
        if (i % 2 === 0) {
          rightChildren.push(child);
        } else {
          leftChildren.push(child);
        }
      });
    }

    // Lay out subtrees recursively
    const layoutSubtree = (
      node: MindMapNode, 
      level: number, 
      branchIdx: number, 
      isLeft: boolean, 
      startX: number, 
      startY: number,
      parent: LayoutNode
    ): LayoutNode => {
      const isExpanded = expandedMap[node.id] !== false;
      const currentHeight = getNodeHeight(node);
      const currentLayout: LayoutNode = {
        id: node.id,
        label: node.label,
        description: node.description,
        x: startX,
        y: startY,
        width: NODE_WIDTH,
        height: currentHeight,
        level,
        branchIdx,
        isLeft,
        children: [],
        isExpanded,
        rawNode: node,
        parent
      };

      if (isExpanded && node.children && node.children.length > 0) {
        let totalChildrenH = 0;
        node.children.forEach(c => {
          totalChildrenH += getSubtreeHeight(c);
        });
        totalChildrenH += (node.children.length - 1) * V_GAP;

        const parentCenterY = startY + currentHeight / 2;
        let currentChildY = parentCenterY - totalChildrenH / 2;
        const nextX = isLeft 
          ? startX - NODE_WIDTH - H_GAP 
          : startX + NODE_WIDTH + H_GAP;

        node.children.forEach(child => {
          const childSubtreeHeight = getSubtreeHeight(child);
          const childH = getNodeHeight(child);
          const childTopY = currentChildY + (childSubtreeHeight - childH) / 2;
          const childLayout = layoutSubtree(
            child, 
            level + 1, 
            branchIdx, 
            isLeft, 
            nextX, 
            childTopY, 
            currentLayout
          );
          currentLayout.children.push(childLayout);
          currentChildY += childSubtreeHeight + V_GAP;
        });
      }

      return currentLayout;
    };

    // Right Side Layout
    if (rightChildren.length > 0) {
      let totalRightH = 0;
      rightChildren.forEach(c => {
        totalRightH += getSubtreeHeight(c);
      });
      totalRightH += (rightChildren.length - 1) * V_GAP;

      let currentY = -totalRightH / 2;
      const startX = ROOT_WIDTH / 2 + H_GAP;

      rightChildren.forEach((childNode) => {
        const origIdx = primaryChildren.indexOf(childNode);
        const branchColorIdx = origIdx % BRANCH_COLORS.length;
        const subH = getSubtreeHeight(childNode);
        const childH = getNodeHeight(childNode);
        const childTopY = currentY + (subH - childH) / 2;

        const childLayout = layoutSubtree(
          childNode,
          1,
          branchColorIdx,
          false,
          startX,
          childTopY,
          rootLayout
        );
        rootLayout.children.push(childLayout);
        currentY += subH + V_GAP;
      });
    }

    // Left Side Layout (Bilateral Mode)
    if (leftChildren.length > 0) {
      let totalLeftH = 0;
      leftChildren.forEach(c => {
        totalLeftH += getSubtreeHeight(c);
      });
      totalLeftH += (leftChildren.length - 1) * V_GAP;

      let currentY = -totalLeftH / 2;
      const startX = -ROOT_WIDTH / 2 - H_GAP - NODE_WIDTH;

      leftChildren.forEach((childNode) => {
        const origIdx = primaryChildren.indexOf(childNode);
        const branchColorIdx = origIdx % BRANCH_COLORS.length;
        const subH = getSubtreeHeight(childNode);
        const childH = getNodeHeight(childNode);
        const childTopY = currentY + (subH - childH) / 2;

        const childLayout = layoutSubtree(
          childNode,
          1,
          branchColorIdx,
          true,
          startX,
          childTopY,
          rootLayout
        );
        rootLayout.children.push(childLayout);
        currentY += subH + V_GAP;
      });
    }

    // Build SVG Connector Paths
    const generatedConnectors: ConnectorPath[] = [];
    let minX = -ROOT_WIDTH / 2;
    let maxX = ROOT_WIDTH / 2;
    let minY = -rootH / 2;
    let maxY = rootH / 2;

    const traverseForConnectors = (node: LayoutNode) => {
      // Update bounds
      minX = Math.min(minX, node.x);
      maxX = Math.max(maxX, node.x + node.width);
      minY = Math.min(minY, node.y);
      maxY = Math.max(maxY, node.y + node.height);

      if (node.isExpanded && node.children.length > 0) {
        node.children.forEach(child => {
          let startX: number;
          let startY: number;
          let endX: number;
          let endY: number;

          if (node.level === 0) {
            // Out from root
            if (child.isLeft) {
              startX = -ROOT_WIDTH / 2;
              startY = 0;
              endX = child.x + child.width;
              endY = child.y + child.height / 2;
            } else {
              startX = ROOT_WIDTH / 2;
              startY = 0;
              endX = child.x;
              endY = child.y + child.height / 2;
            }
          } else {
            // Child to grandchild
            if (child.isLeft) {
              startX = node.x;
              startY = node.y + node.height / 2;
              endX = child.x + child.width;
              endY = child.y + child.height / 2;
            } else {
              startX = node.x + node.width;
              startY = node.y + node.height / 2;
              endX = child.x;
              endY = child.y + child.height / 2;
            }
          }

          const dx = Math.abs(endX - startX) * 0.45;
          const cp1x = child.isLeft ? startX - dx : startX + dx;
          const cp1y = startY;
          const cp2x = child.isLeft ? endX + dx : endX - dx;
          const cp2y = endY;

          const pathD = `M ${startX} ${startY} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${endX} ${endY}`;
          const color = BRANCH_COLORS[child.branchIdx % BRANCH_COLORS.length].stroke;
          const isHighlighted = child.id === selectedNodeId || (child.parent && child.parent.id === selectedNodeId);

          generatedConnectors.push({
            id: `conn-${node.id}-${child.id}`,
            d: pathD,
            color,
            isHighlighted: Boolean(isHighlighted)
          });

          traverseForConnectors(child);
        });
      }
    };

    traverseForConnectors(rootLayout);

    return {
      layoutTree: rootLayout,
      connectors: generatedConnectors,
      bounds: { minX: minX - 100, maxX: maxX + 100, minY: minY - 100, maxY: maxY + 100 }
    };
  }, [book.mindMap, layoutMode, expandedMap, selectedNodeId, nodeViewMode, fontSizeIndex, measuredHeights]);

  // Center the view on initial mount or layout switch
  const centerView = () => {
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    setPan({
      x: clientWidth / 2,
      y: clientHeight / 2
    });
    setZoom(0.9);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      centerView();
    }, 60);
    return () => clearTimeout(timer);
  }, [layoutMode, isFullscreen]);

  // Mouse Pan Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left click
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch Pan & Pinch-to-Zoom Handlers (Mobile Touch Support)
  const touchStateRef = useRef<{
    mode: 'none' | 'pan' | 'pinch';
    startPan: { x: number; y: number };
    startTouch1: { x: number; y: number };
    startTouch2: { x: number; y: number };
    startDist: number;
    startZoom: number;
    hasMoved: boolean;
  }>({
    mode: 'none',
    startPan: { x: 0, y: 0 },
    startTouch1: { x: 0, y: 0 },
    startTouch2: { x: 0, y: 0 },
    startDist: 0,
    startZoom: 1,
    hasMoved: false
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const t = e.touches[0];
      touchStateRef.current = {
        mode: 'pan',
        startPan: { ...pan },
        startTouch1: { x: t.clientX, y: t.clientY },
        startTouch2: { x: 0, y: 0 },
        startDist: 0,
        startZoom: zoom,
        hasMoved: false
      };
      setIsDragging(true);
    } else if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      touchStateRef.current = {
        mode: 'pinch',
        startPan: { ...pan },
        startTouch1: { x: t1.clientX, y: t1.clientY },
        startTouch2: { x: t2.clientX, y: t2.clientY },
        startDist: dist,
        startZoom: zoom,
        hasMoved: true
      };
      setIsDragging(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const t = touchStateRef.current;
    if (t.mode === 'pan' && e.touches.length === 1) {
      const touch = e.touches[0];
      const dx = touch.clientX - t.startTouch1.x;
      const dy = touch.clientY - t.startTouch1.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        t.hasMoved = true;
      }
      setPan({
        x: t.startPan.x + dx,
        y: t.startPan.y + dy
      });
    } else if (t.mode === 'pinch' && e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      if (t.startDist > 0) {
        const factor = dist / t.startDist;
        const newZoom = Math.min(2.0, Math.max(0.35, Number((t.startZoom * factor).toFixed(2))));
        setZoom(newZoom);
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length === 0) {
      touchStateRef.current.mode = 'none';
      setIsDragging(false);
    } else if (e.touches.length === 1) {
      // Transition from pinch back to pan
      const t = e.touches[0];
      touchStateRef.current.mode = 'pan';
      touchStateRef.current.startPan = { ...pan };
      touchStateRef.current.startTouch1 = { x: t.clientX, y: t.clientY };
    }
  };

  // Zoom Controls
  const handleZoom = (delta: number) => {
    setZoom(prev => Math.min(1.8, Math.max(0.4, Number((prev + delta).toFixed(2)))));
  };

  // Find active node object for details card
  const findNodeById = (node: MindMapNode, id: string): MindMapNode | null => {
    if (node.id === id) return node;
    if (node.children) {
      for (const c of node.children) {
        const found = findNodeById(c, id);
        if (found) return found;
      }
    }
    return null;
  };

  const activeNode = findNodeById(book.mindMap, selectedNodeId) || book.mindMap;

  // Dynamic font sizing based on global app font scaler (+2pt boost)
  const nodeFontSizes = [
    { title: 'text-sm font-bold', desc: 'text-xs' },
    { title: 'text-sm sm:text-base font-bold', desc: 'text-xs sm:text-sm' },
    { title: 'text-base sm:text-lg font-bold', desc: 'text-sm sm:text-base' },
    { title: 'text-lg sm:text-xl font-bold', desc: 'text-base sm:text-lg' },
  ][fontSizeIndex] || { title: 'text-sm sm:text-base font-bold', desc: 'text-xs sm:text-sm' };

  // Flatten layout tree for rendering HTML nodes
  const allLayoutNodes = useMemo(() => {
    const list: LayoutNode[] = [];
    const collect = (n: LayoutNode) => {
      list.push(n);
      if (n.isExpanded) {
        n.children.forEach(collect);
      }
    };
    collect(layoutTree);
    return list;
  }, [layoutTree]);

  // Measure actual rendered heights of every visible node and reflow if any differ by > 2px
  useLayoutEffect(() => {
    const nextUpdates: Record<string, number> = {};
    let hasChanges = false;
    for (const node of allLayoutNodes) {
      const el = nodeElementsRef.current[node.id];
      if (!el) continue;
      // Measure natural un-transformed height (scrollHeight covers full content without clipping)
      const actualH = Math.ceil(el.offsetHeight);
      const prevH = measuredHeights[node.id];
      if (actualH > 0 && (prevH === undefined || Math.abs(actualH - prevH) > 2)) {
        nextUpdates[node.id] = actualH;
        hasChanges = true;
      }
    }
    if (hasChanges) {
      setMeasuredHeights(prev => ({ ...prev, ...nextUpdates }));
    }
  }, [allLayoutNodes, measuredHeights]);

  return (
    <div className={`${
      isFullscreen 
        ? 'fixed inset-0 z-50 bg-slate-50 dark:bg-[#0b101b] w-full h-[100dvh] flex flex-col p-0 m-0 overflow-hidden select-none' 
        : 'max-w-7xl mx-auto pt-6 sm:pt-8 pb-16 space-y-4 w-full max-w-full overflow-x-hidden'
    }`}>
      
      {/* Top Controls Toolbar - Hidden completely in Fullscreen Mode */}
      {!isFullscreen && (
        <div className="scroll-mt-44 p-2 sm:p-2.5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-xs flex flex-wrap items-center justify-start gap-2 sm:gap-3 mt-3 sm:mt-4">
          
          {/* Search in map */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Search concepts..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setSearchQuery('');
              }}
              className="pl-8 pr-8 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-700/60 border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none transition w-36 sm:w-44"
            />
            {searchQuery && (
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setSearchQuery('');
                }}
                onClick={() => setSearchQuery('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 flex items-center justify-center rounded-full bg-slate-200/90 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white shadow-xs transition-all cursor-pointer z-10"
                title="Clear search"
                aria-label="Clear search"
              >
                <X className="w-2.5 h-2.5 stroke-[2.5]" />
              </button>
            )}
          </div>

          {/* Layout Mode Switcher */}
          <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-700/60 text-xs font-medium">
            <button
              onClick={() => setLayoutMode('bilateral')}
              className={`px-2.5 py-1 rounded-lg transition ${
                layoutMode === 'bilateral'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
              title="Butterfly View"
            >
              Butterfly
            </button>
            <button
              onClick={() => setLayoutMode('horizontal')}
              className={`px-2.5 py-1 rounded-lg transition ${
                layoutMode === 'horizontal'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
              title="Right Align Chart"
            >
              Right Align
            </button>
          </div>

          {/* Node Detail Density Toggle */}
          <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-700/60 p-0.5 rounded-lg border border-slate-200/80 dark:border-slate-600 text-xs">
            <button
              onClick={() => setNodeViewMode('detailed')}
              className={`px-2.5 py-1 rounded-md transition ${
                nodeViewMode === 'detailed'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
              title="Show 100% full concept descriptions on diagram nodes in place"
            >
              Full Content
            </button>
            <button
              onClick={() => setNodeViewMode('compact')}
              className={`px-2.5 py-1 rounded-md transition ${
                nodeViewMode === 'compact'
                  ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
              title="Compact node layout"
            >
              Compact
            </button>
          </div>

          {/* Audio Overview Trigger */}
          <button
            onClick={() => {
              const branches = book.mindMap.children ? book.mindMap.children.map(c => c.label).join(', ') : '';
              onStartAudio(`${book.title} Concept Map`, `${book.title} concept architecture. ${book.mindMap.description || ''}. Primary branches: ${branches}.`);
            }}
            className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/60 transition flex items-center space-x-1 border border-blue-200/80 dark:border-blue-900/60"
            title="Listen to Mind Map Overview"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold hidden sm:inline">Listen</span>
          </button>

        </div>
      )}

      {/* Main Canvas & Inspector Layout */}
      <div className={`${isFullscreen ? 'w-full h-full flex-1 min-h-0 flex flex-col' : 'grid grid-cols-1 lg:grid-cols-4 gap-4'}`}>
        
        {/* Interactive Infinite SVG Canvas */}
        <div 
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className={`${
            isFullscreen 
              ? 'w-full h-full flex-1 min-h-0 rounded-none border-0' 
              : 'lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-700 h-[600px] sm:h-[680px]'
          } bg-slate-50 dark:bg-[#0b101b] relative overflow-hidden shadow-inner select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{
            backgroundImage: `radial-gradient(circle, rgba(148, 163, 184, 0.25) 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
            touchAction: 'none'
          }}
        >
          {/* Floating Controls Inside Map Canvas (Maximize / Minimize, Zoom, Center) - Movable & Defaults to Top-Left */}
          <div
            ref={podRef}
            style={
              podPos
                ? {
                    ...(podPos.left !== undefined ? { left: `${podPos.left}px` } : {}),
                    ...(podPos.right !== undefined ? { right: `${podPos.right}px` } : {}),
                    ...(podPos.top !== undefined ? { top: `${podPos.top}px` } : {}),
                    ...(podPos.bottom !== undefined ? { bottom: `${podPos.bottom}px` } : {})
                  }
                : { left: '16px', top: '16px' }
            }
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            className="absolute z-30 flex items-center space-x-1 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-1 sm:p-1.5 rounded-xl border border-slate-200/90 dark:border-slate-700/90 shadow-lg select-none"
          >
            {/* Movable Drag Grip Handle */}
            <div
              onMouseDown={(e) => handlePodDragStart(e.clientX, e.clientY, e)}
              onTouchStart={(e) => {
                if (e.touches.length > 0) {
                  handlePodDragStart(e.touches[0].clientX, e.touches[0].clientY, e);
                }
              }}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-grab active:cursor-grabbing touch-none flex items-center justify-center shrink-0"
              title="Drag controls anywhere on map"
              aria-label="Drag controls"
            >
              <GripVertical className="w-3.5 h-3.5" />
            </div>

            <button
              onClick={() => handleZoom(-0.15)}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-mono font-medium text-slate-500 w-9 text-center hidden sm:inline-block">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={centerView}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Reset / Center View"
              aria-label="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleZoom(0.15)}
              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={toggleFullscreen}
              className={`p-1.5 rounded-lg transition shadow-2xs flex items-center space-x-1 cursor-pointer ${
                isFullscreen
                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
              title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Fullscreen Mind Map'}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Mind Map'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
              <span className="text-xs font-semibold px-0.5">
                {isFullscreen ? 'Exit' : 'Full'}
              </span>
            </button>
          </div>
          <div
            className="absolute origin-center transition-transform duration-75"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0'
            }}
          >
            {/* SVG Connecting Splines Layer */}
            <svg
              className="absolute pointer-events-none overflow-visible"
              style={{
                left: 0,
                top: 0,
                width: 1,
                height: 1
              }}
            >
              <defs>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {connectors.map(c => (
                <path
                  key={c.id}
                  d={c.d}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={c.isHighlighted ? 4 : 2.5}
                  strokeOpacity={c.isHighlighted ? 1 : 0.85}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={c.isHighlighted ? 'url(#glow)' : undefined}
                  className="transition-all duration-300"
                />
              ))}
            </svg>

            {/* HTML Mind Map Nodes */}
            {allLayoutNodes.map(node => {
              const isRoot = node.level === 0;
              const isSelected = selectedNodeId === node.id;
              const branchStyle = BRANCH_COLORS[node.branchIdx % BRANCH_COLORS.length];
              const matchesSearch = searchQuery.trim() !== '' && 
                node.label.toLowerCase().includes(searchQuery.toLowerCase());

              const hasChildren = node.rawNode.children && node.rawNode.children.length > 0;
              const isExpanded = node.isExpanded;

              if (isRoot) {
                return (
                  <div
                    key={node.id}
                    ref={setNodeElRef(node.id)}
                    onClick={() => {
                      if (touchStateRef.current.hasMoved) return;
                      setSelectedNodeId(node.id);
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white shadow-xl shadow-blue-600/30 cursor-pointer border-2 transition-colors flex items-start space-x-3.5 ${
                      isSelected ? 'ring-4 ring-blue-400/50 border-white' : 'border-blue-400/30'
                    }`}
                    style={{
                      left: 0,
                      top: 0,
                      width: ROOT_WIDTH
                    }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 mt-0.5">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-blue-200">
                          Central Architecture
                        </span>
                      </div>
                      <h4 className={`font-extrabold leading-snug break-words ${nodeFontSizes.title} ${nodeViewMode === 'compact' ? 'truncate' : ''}`}>
                        {node.label}
                      </h4>
                      {nodeViewMode === 'detailed' && node.description && (
                        <div className={`text-blue-100/95 leading-relaxed mt-1.5 break-words font-sans space-y-1 ${nodeFontSizes.desc}`}>
                          {(node.description.split(/(?<=[.!?])(?:\s+|\n+)|(?:\r?\n)+/).map(s => s.trim()).filter(Boolean)).map((sentence, idx) => (
                            <span key={idx} className="block leading-relaxed">
                              {sentence}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              // Non-root branch node
              return (
                <div
                  key={node.id}
                  ref={setNodeElRef(node.id)}
                  onClick={() => {
                    if (touchStateRef.current.hasMoved) return;
                    setSelectedNodeId(node.id);
                  }}
                  className={`absolute rounded-xl px-3.5 py-3 transition-colors cursor-pointer shadow-sm border ${
                    isSelected
                      ? 'ring-3 ring-blue-500/50 shadow-md z-20 bg-white dark:bg-slate-800'
                      : matchesSearch
                      ? 'ring-3 ring-amber-400 bg-amber-50 dark:bg-amber-950/60 z-10'
                      : 'bg-white dark:bg-slate-800/95 hover:border-slate-400'
                  }`}
                  style={{
                    left: node.x,
                    top: node.y,
                    width: node.width,
                    borderColor: isSelected ? branchStyle.stroke : undefined,
                    borderLeftWidth: node.level === 1 ? '5px' : '3.5px',
                    borderLeftColor: branchStyle.stroke
                  }}
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-1.5 mb-1">
                        {node.level === 1 && (
                          <span 
                            className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded"
                            style={{
                              backgroundColor: branchStyle.fill,
                              color: branchStyle.text
                            }}
                          >
                            Pillar {node.branchIdx + 1}
                          </span>
                        )}
                        {node.level > 1 && (
                          <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: branchStyle.stroke }} />
                        )}
                      </div>

                      <p className={`font-bold leading-snug break-words ${nodeFontSizes.title} ${
                        isSelected 
                          ? 'text-blue-600 dark:text-blue-400' 
                          : 'text-slate-900 dark:text-slate-100'
                      } ${nodeViewMode === 'compact' ? 'truncate' : ''}`}>
                        {node.label}
                      </p>

                      {nodeViewMode === 'detailed' && node.description && (
                        <div className={`text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed font-sans break-words selection:bg-blue-100 dark:selection:bg-blue-900 space-y-1 ${nodeFontSizes.desc}`}>
                          {(node.description.split(/(?<=[.!?])(?:\s+|\n+)|(?:\r?\n)+/).map(s => s.trim()).filter(Boolean)).map((sentence, idx) => (
                            <span key={idx} className="block leading-relaxed">
                              {sentence}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Controls: Audio Listen & Expand/Collapse Toggle */}
                    <div className="flex items-center space-x-1 ml-1 mt-0.5 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const speechText = `${node.label}. ${node.description || ''}`;
                          onStartAudio(node.label, speechText);
                        }}
                        className="w-5 h-5 rounded-md flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 transition"
                        title="Listen to this concept"
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>

                      {hasChildren && (
                        <button
                          onClick={(e) => toggleNodeExpand(node.id, e)}
                          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300"
                          title={isExpanded ? 'Collapse Branch' : `Expand (${node.rawNode.children!.length} items)`}
                        >
                          {isExpanded ? '−' : `+${node.rawNode.children!.length}`}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Controls Watermark / Touch Helper */}
          <div className="absolute bottom-3 left-3 text-[11px] font-medium text-slate-400 dark:text-slate-500 pointer-events-none bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-slate-200/50 dark:border-slate-800/50 flex items-center space-x-1.5 sm:space-x-2">
            <span>👆 Touch/drag to pan</span>
            <span>•</span>
            <span>🤏 Pinch zoom</span>
            <span>•</span>
            <span>Tap node to inspect</span>
          </div>

        </div>

        {/* Selected Node Detailed Inspector - Hidden in Fullscreen */}
        {!isFullscreen && (
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-20 p-5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700/60">
                <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  <Info className="w-4 h-4" />
                  <span>Concept Radar</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold">
                  {activeNode.id === book.mindMap.id ? 'Root' : 'Concept'}
                </span>
              </div>

              <div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {activeNode.label}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  From {book.title} by {book.author}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-serif">
                {activeNode.description ? (
                  <div className="space-y-1.5">
                    {(activeNode.description.split(/(?<=[.!?])(?:\s+|\n+)|(?:\r?\n)+/).map(s => s.trim()).filter(Boolean)).map((sentence, idx) => (
                      <span key={idx} className="block leading-relaxed">
                        {sentence}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="italic text-slate-400">
                    Core architectural branch in the book's conceptual framework.
                  </span>
                )}
              </div>

              {/* Sub-branches list */}
              {activeNode.children && activeNode.children.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Connected Concepts ({activeNode.children.length}):
                    </span>
                    <button
                      onClick={(e) => toggleNodeExpand(activeNode.id, e)}
                      className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-medium"
                    >
                      {expandedMap[activeNode.id] === false ? 'Expand All' : 'Collapse All'}
                    </button>
                  </div>

                  <div className="flex flex-col space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {activeNode.children.map(c => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedNodeId(c.id)}
                        className={`text-left text-xs px-2.5 py-1.5 rounded-lg border transition flex items-center justify-between ${
                          selectedNodeId === c.id
                            ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-400 text-blue-700 dark:text-blue-300 font-semibold'
                            : 'bg-white dark:bg-slate-700/60 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{c.label}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Action Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60 space-y-2">
                <button
                  onClick={() => {
                    const sub = activeNode.children && activeNode.children.length > 0 
                      ? `. Connected concepts: ${activeNode.children.map(c => c.label).join(', ')}` 
                      : '';
                    onStartAudio(activeNode.label, `${activeNode.label}. ${activeNode.description || 'Core concept.'}${sub}`);
                  }}
                  className="w-full py-2 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 text-xs font-semibold transition flex items-center justify-center space-x-1.5"
                  title="Listen to this concept"
                >
                  <Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-pulse" />
                  <span>Listen to Concept</span>
                </button>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${activeNode.label}: ${activeNode.description || ''}`);
                  }}
                  className="w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold transition flex items-center justify-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Copy Concept Note</span>
                </button>
              </div>

            </div>
          </div>
        )}

      </div>

    </div>
  );
};
