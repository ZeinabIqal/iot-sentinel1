import React, { useEffect, useRef } from 'react';
import { IoTLog } from '../types';

interface NetworkMapProps {
  data: IoTLog[];
}

export const NetworkMap: React.FC<NetworkMapProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<any>(null);
  const dataSetRef = useRef<any>({ nodes: null, edges: null });

  useEffect(() => {
    if (!containerRef.current || data.length === 0) return;

    // Helper to generate tooltip HTML
    const getTooltip = (d: IoTLog | undefined, id: string) => {
      if (!d) return `<b>GATEWAY NODE</b><br/>Core Network Interface`;
      return `
        <div style="padding: 5px; font-family: monospace; color: #fff; background: rgba(0,0,0,0.8);">
          <div style="font-weight: bold; border-bottom: 1px solid #333; margin-bottom: 4px;">${d.Device_ID}</div>
          <div>Type: ${d.Device_Type}</div>
          <div>Trust: <span style="color: ${d.Trust_Score < 50 ? '#ef4444' : '#22c55e'}">${d.Trust_Score}</span></div>
          <div>Risk: ${d.Risk_Level}</div>
          <div style="font-size: 9px; color: #888; margin-top: 2px;">${new Date(d.Timestamp).toLocaleTimeString()}</div>
        </div>
      `;
    };

    // 1. Prepare Node Data
    // Gateway Node
    const gatewayNode = { 
        id: 'GATEWAY', 
        label: 'CORE', 
        color: '#06b6d4', // Cyan
        size: 40, 
        shape: 'hexagon',
        font: { color: '#ffffff', face: 'monospace' },
        shadow: { enabled: true, color: '#06b6d4', size: 10 },
        title: getTooltip(undefined, 'GATEWAY')
    };

    // Device Nodes
    const uniqueDevices = Array.from(new Set(data.map(d => d.Device_ID))).map(id => {
      // Find the LATEST log entry for this device in the current filtered data
      // This is crucial for the "Replay" to work correctly - we want the state of the device at the current timestamp point
      const deviceLogs = data.filter(d => d.Device_ID === id);
      const deviceLog = deviceLogs[deviceLogs.length - 1]; 
      
      const isHighRisk = deviceLog?.Risk_Level === 'High';
      const isMediumRisk = deviceLog?.Risk_Level === 'Medium';
      
      let color = '#22c55e'; // Green (Low)
      let size = 20;

      if (isHighRisk) {
        color = '#ef4444'; // Red
        size = 30;
      } else if (isMediumRisk) {
        color = '#f59e0b'; // Amber
        size = 25;
      }

      return {
        id: id,
        label: id.replace('DEV-', ''), // Shorten label
        group: deviceLog?.Risk_Level,
        color: {
          background: color,
          border: '#ffffff',
          highlight: { background: color, border: '#ffffff' }
        },
        size: size,
        shape: isHighRisk ? 'diamond' : 'dot', // Visual distinction
        font: { color: '#e0e0e0', face: 'monospace', size: 12 },
        title: getTooltip(deviceLog, id)
      };
    });

    const nodes = [gatewayNode, ...uniqueDevices];

    // 2. Prepare Edges
    const edges = uniqueDevices.map(device => {
        const isHighRisk = device.group === 'High';
        return {
            id: `edge-${device.id}`,
            from: 'GATEWAY',
            to: device.id,
            color: { color: isHighRisk ? '#ef4444' : '#1e293b', opacity: isHighRisk ? 1 : 0.2 },
            width: isHighRisk ? 3 : 1,
            dashes: !isHighRisk, // Dashed for normal, solid for threat
            arrows: isHighRisk ? { to: { enabled: true, scaleFactor: 1 } } : undefined
        };
    });

    // 3. Initialize or Update
    // @ts-ignore
    const vis = (window as any).vis;
    if (vis) {
      if (networkRef.current) {
        // Update existing dataset for smooth animation
        dataSetRef.current.nodes.update(nodes);
        dataSetRef.current.edges.update(edges);
        
        // Remove nodes that are no longer in data (e.g. during filtering)
        const currentIds = nodes.map(n => n.id);
        const existingIds = dataSetRef.current.nodes.getIds();
        const toRemove = existingIds.filter((id: string) => !currentIds.includes(id));
        dataSetRef.current.nodes.remove(toRemove);

      } else {
        // First Time Init
        dataSetRef.current.nodes = new vis.DataSet(nodes);
        dataSetRef.current.edges = new vis.DataSet(edges);
        
        const options = {
          nodes: { borderWidth: 2, shadow: true },
          edges: { smooth: { type: 'continuous' } },
          physics: {
            stabilization: false,
            barnesHut: {
              gravitationalConstant: -3000,
              springConstant: 0.04,
              springLength: 120
            }
          },
          interaction: { hover: true, tooltipDelay: 50 }, // Fast tooltip
          layout: { randomSeed: 2 } // Keep consistent layout
        };

        networkRef.current = new vis.Network(
          containerRef.current, 
          { nodes: dataSetRef.current.nodes, edges: dataSetRef.current.edges }, 
          options
        );
      }
    }

  }, [data]);

  return (
    <div className="relative w-full h-[600px] border border-cyan-900/50 rounded-lg overflow-hidden bg-black/60 backdrop-blur-sm shadow-[0_0_30px_rgba(0,0,0,0.5)]">
       <div className="absolute top-4 left-4 z-10 bg-black/80 p-2 rounded border border-cyan-800 pointer-events-none">
         <h3 className="text-cyan-400 font-cyber text-sm">LIVE TOPOLOGY MAP</h3>
         <p className="text-xs text-gray-500 font-mono">STAR NETWORK • PHYSICAL LAYER</p>
       </div>
       <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};