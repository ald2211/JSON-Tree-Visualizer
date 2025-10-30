import { useState } from "react";
import { Handle, Position, NodeToolbar } from "@xyflow/react";

const TooltipNode = ({ data }) => {
  const [visible, setVisible] = useState(false);

  return (
    <div
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      style={{
        background: data.color,
        color: "white",
        borderRadius: 8,
        padding: 10,
        width: 160,
        textAlign: "center",
        fontSize: 12,
        position: "relative",
      }}
    >
      
      <NodeToolbar
        isVisible={visible}
        position={Position.Top}
        style={{
          background: "#333",
          color: "#fff",
          padding: "8px 12px",
          borderRadius: "8px",
          fontSize: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
          zIndex: 100,
        }}
      >
        <div>
          <strong>Path:</strong> {data.path}
        </div>
        {data.value !== undefined && typeof data.value !== "object" && (
          <div>
            <strong>Value:</strong> {String(data.value)}
          </div>
        )}
      </NodeToolbar>

      {data.label}

      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </div>
  );
};

export default TooltipNode;
