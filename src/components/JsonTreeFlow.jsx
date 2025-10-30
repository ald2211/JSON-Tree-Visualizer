import { useCallback, useContext, useEffect, useMemo, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Panel,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "dagre";
import TooltipNode from "./ToolTipNode";
import { toPng } from "html-to-image";
import { Camera, Moon, RefreshCcw, Sun } from "lucide-react";
import { GlobalContext } from "../context/GlobalContext";
import { toast } from "react-toastify";

const typeColors = {
  object: "#3b82f6", 
  array: "#22c55e", 
  primitive: "#f59e0b",
  highlight: "#E91E63",
};
const nodeWidth = 160;
const nodeHeight = 60;
const JsonTreeFlow = ({ data, searchPath, onReset }) => {
  const { theme, setTheme } = useContext(GlobalContext);
  const reactFlowWrapper = useRef(null);
  const { setCenter, getNode } = useReactFlow();

  // handle theme toggle
  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };
  //  Recursive node-edge generator
  const generateNodesAndEdges = (
    obj,
    parentId = null,
    depth = 0,
    offset = 0,
    keyName = "root"
  ) => {
    const nodes = [];
    const edges = [];

    const nodeId = parentId
      ? keyName.startsWith("[")
        ? `${parentId}${keyName}` 
        : `${parentId}.${keyName}` 
      : keyName || "root";

    const type =
      obj === null
        ? "primitive"
        : Array.isArray(obj)
        ? "array"
        : typeof obj === "object"
        ? "object"
        : "primitive";

    const label = keyName || "root";
    const nodeColor = typeColors[type];

    // Create current node
    nodes.push({
      id: nodeId,
      position: { x: 0, y: 0 },
      data: { label, path: nodeId, value: obj },
      style: {
        background: nodeColor,
        color: "white",
        borderRadius: 8,
        padding: 10,
        width: nodeWidth,
        textAlign: "center",
        fontSize: 12,
      },
      type: "tooltipNode",
    });

    // Connect to parent
    if (parentId) {
      edges.push({
        id: `e-${parentId}-${keyName}-${Math.random()
          .toString(36)
          .slice(2, 7)}`,
        source: parentId,
        target: nodeId,
      });
    }

    // Traverse children
    if (type === "object") {
      const entries = Object.entries(obj);
      entries.forEach(([key, value], i) => {
        const childOffset = offset + i - (entries.length - 1) / 2;

        const { nodes: childNodes, edges: childEdges } = generateNodesAndEdges(
          value,
          nodeId,
          depth + 1,
          childOffset,
          key
        );
        nodes.push(...childNodes);
        edges.push(...childEdges);
      });
    } else if (type === "array") {
      obj.forEach((value, i) => {
        const key = `[${i}]`;
        const childOffset = offset + i - (obj.length - 1) / 2;
        const { nodes: childNodes, edges: childEdges } = generateNodesAndEdges(
          value,
          nodeId,
          depth + 1,
          childOffset,
          key
        );
        nodes.push(...childNodes);
        edges.push(...childEdges);
      });
    } else {
      // 🌿 Primitive value
      const valueNodeId = `${nodeId}.value`;
      nodes.push({
        id: valueNodeId,
        position: { x: 0, y: 0 },
        data: { label: String(obj), path: valueNodeId, value: obj },
        style: {
          background: typeColors.primitive,
          color: "white",
          borderRadius: 8,
          padding: 8,
          width: nodeWidth,
          textAlign: "center",
          fontSize: 12,
        },
        type: "tooltipNode",
      });
      edges.push({
        id: `e-${nodeId}-value-${Math.random().toString(36).slice(2, 7)}`,
        source: nodeId,
        target: valueNodeId,
        type: "straight",
      });
    }

    return { nodes, edges };
  };

  // Dagre layout
  const applyLayout = (nodes, edges, direction = "TB") => {
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));

    const isHorizontal = direction === "LR" || direction === "RL";
    dagreGraph.setGraph({ rankdir: direction });

    nodes.forEach((node) => {
      dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
    });

    edges.forEach((edge) => {
      dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    const laidOutNodes = nodes.map((node) => {
      const nodeWithPosition = dagreGraph.node(node.id);
      node.position = {
        x: isHorizontal
          ? nodeWithPosition.x - nodeWidth / 2
          : nodeWithPosition.x - nodeWidth / 2,
        y: isHorizontal
          ? nodeWithPosition.y - nodeHeight / 2
          : nodeWithPosition.y - nodeHeight / 2,
      };
      return node;
    });

    const laidOutEdges = edges.map((edge) => ({
      ...edge,
      type: "straight",
    }));

    return { nodes: laidOutNodes, edges: laidOutEdges };
  };

  let matchFound = false;
  const { nodes, edges } = useMemo(() => {
    const { nodes, edges } = generateNodesAndEdges(data);
    return applyLayout(nodes, edges, "TB"); // "TB" = Top to Bottom
  }, [data]);

  // Highlight matching node
  const highlightedNodes = nodes.map((node) => {
    if (!searchPath) return node;

    const targetPath = `root.${searchPath.trim()}`;

    if (node.id === `${targetPath}.value`) {
      matchFound = true;
      return {
        ...node,
        style: {
          ...node.style,
          background: typeColors.highlight,
          border: "2px solid #FF80AB",
          boxShadow: "0 0 12px rgba(233,30,99,0.6)",
        },
      };
    }

    return node;
  });
  useEffect(() => {
    if (!searchPath) return;

    const targetPath = `root.${searchPath.trim()}`;
    const nodeId = `${targetPath}.value`;

    const node = getNode(nodeId);
    if (node) {
      const { position, measured } = node;
      const zoom = 1.5; // adjust zoom level (1 = default)
      const nodeWidth = measured?.width || 160;
      const nodeHeight = measured?.height || 60;
      const centerX = position.x + nodeWidth / 2;
      const centerY = position.y + nodeHeight / 2;

      // Smoothly pan & zoom toward the node
      setCenter(centerX, centerY, { zoom, duration: 800 });
    }
  }, [searchPath, getNode, setCenter]);
  //  Copy path on click
  const onNodeClick = useCallback((_, node) => {
    navigator.clipboard.writeText(node.data.path);
    toast.success(` path copied: ${node.data.path}`, {
      position: "top-center",
    });
  }, []);

  //  Download flow as image
  const downloadImage = async () => {
    if (!reactFlowWrapper.current) return;
    const image = await toPng(reactFlowWrapper.current, {
      backgroundColor: theme === "dark" ? "#111" : "#fff",
    });
    const link = document.createElement("a");
    link.download = "json-tree.png";
    link.href = image;
    link.click();
  };

  return (
    <div ref={reactFlowWrapper} className="w-full h-full relative">
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button
          onClick={toggleTheme}
          className="cursor-pointer flex items-center justify-center gap-2 border border-gray-400 text-gray-700 dark:text-gray-200 hover:text-green-400 hover:border-green-400 px-3 py-1.5 rounded-md text-sm transition-colors duration-200"
        >
          {theme === "dark" ? (
            <>
              <Sun size={16} className="transition-colors duration-200" />
            </>
          ) : (
            <>
              <Moon size={16} className="transition-colors duration-200" />
            </>
          )}
        </button>

        <button
          onClick={onReset}
          className="cursor-pointer flex items-center justify-center gap-2 border border-gray-400 text-gray-700 dark:text-gray-200 hover:text-green-400 hover:border-green-400 px-3 py-1.5 rounded-md text-sm transition-colors duration-200"
        >
          <RefreshCcw size={16} className="transition-colors duration-200" />
        </button>

        <button
          onClick={downloadImage}
          className="cursor-pointer flex items-center justify-center gap-2 border border-gray-400 text-gray-700 dark:text-gray-200 hover:text-green-400 hover:border-green-400 px-3 py-1.5 rounded-md text-sm transition-colors duration-200"
        >
          <Camera size={16} className="transition-colors duration-200" />
        </button>
      </div>

      <ReactFlow
        colorMode={theme}
        nodes={highlightedNodes}
        onNodeClick={onNodeClick}
        edges={edges}
        defaultEdgeOptions={{
          type: "straight",
          style: { strokeWidth: 2, stroke: "#888" },
        }}
        fitView
        nodesDraggable={false}
        panOnDrag
        zoomOnScroll
        nodeTypes={{ tooltipNode: TooltipNode }}
      >
        <Background gap={20} />
        <Controls />
        <Panel
          className="flex gap-1 rounded-md bg-primary-foreground p-1 text-foreground"
          position="top-left"
        ></Panel>
      </ReactFlow>

      {searchPath && !matchFound && (
        <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded shadow-md text-sm">
          Path not found
        </div>
      )}
    </div>
  );
};

export default JsonTreeFlow;
