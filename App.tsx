
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Node, Edge, TaskStatus } from './types';
import { generateWorkflow } from './services/geminiService';
import { NodeCard } from './components/NodeCard';
import { 
  Plus, 
  Sparkles, 
  Save, 
  Trash2, 
  MousePointer2, 
  BrainCircuit, 
  Workflow as WorkflowIcon,
  ChevronRight,
  Loader2,
  MousePointerClick
} from 'lucide-react';

const App: React.FC = () => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('mindflow-data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setNodes(parsed.nodes || []);
        setEdges(parsed.edges || []);
      } catch (e) { console.error("Failed to load saved data"); }
    }
  }, []);

  const saveToLocal = useCallback(() => {
    localStorage.setItem('mindflow-data', JSON.stringify({ nodes, edges }));
  }, [nodes, edges]);

  const handleAiGenerate = async () => {
    if (!aiPrompt) return;
    setLoading(true);
    try {
      const data = await generateWorkflow(aiPrompt);
      setNodes(data.nodes);
      setEdges(data.edges);
      setAiPrompt('');
    } catch (error) {
      alert("Failed to generate workflow.");
    } finally {
      setLoading(false);
    }
  };

  const addNode = (x = 200, y = 200) => {
    const newNode: Node = {
      id: crypto.randomUUID(),
      x,
      y,
      label: 'New Task',
      description: 'Describe this step...',
      status: TaskStatus.TODO
    };
    setNodes(prev => [...prev, newNode]);
    setSelectedNodeId(newNode.id);
    return newNode;
  };

  const addChildNode = (parentId: string) => {
    const parent = nodes.find(n => n.id === parentId);
    if (!parent) return;

    // Position child slightly to the right and potentially offset y if it has siblings
    const siblings = edges.filter(e => e.sourceId === parentId).length;
    const newNode = addNode(parent.x + 300, parent.y + (siblings * 100));
    
    setEdges(prev => [...prev, { 
      id: crypto.randomUUID(), 
      sourceId: parentId, 
      targetId: newNode.id 
    }]);
  };

  const updateNodeStatus = (id: string, status: TaskStatus) => {
    setNodes(nodes.map(n => n.id === id ? { ...n, status } : n));
  };

  const deleteNode = (id: string) => {
    setNodes(nodes.filter(n => n.id !== id));
    setEdges(edges.filter(e => e.sourceId !== id && e.targetId !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };

  const onNodeMouseDown = (e: React.MouseEvent, id: string) => {
    const node = nodes.find(n => n.id === id);
    if (!node) return;
    setDraggingNode(id);
    setDragOffset({ x: e.clientX - node.x, y: e.clientY - node.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }

    if (draggingNode) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      setNodes(prev => prev.map(n => n.id === draggingNode ? { ...n, x: newX, y: newY } : n));
    }
  };

  const handleMouseUp = () => {
    setDraggingNode(null);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (connectingFrom) setConnectingFrom(null);
    else setSelectedNodeId(null);
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      addNode(e.clientX - rect.left - 128, e.clientY - rect.top - 40);
    }
  };

  const startConnection = (id: string) => {
    setConnectingFrom(id);
  };

  const finishConnection = (id: string) => {
    if (connectingFrom && connectingFrom !== id) {
      const edgeExists = edges.some(e => 
        (e.sourceId === connectingFrom && e.targetId === id)
      );
      if (!edgeExists) {
        setEdges([...edges, { id: crypto.randomUUID(), sourceId: connectingFrom, targetId: id }]);
      }
    }
    setConnectingFrom(null);
  };

  const getNodeCenter = (node: Node) => ({
    x: node.x + 128,
    y: node.y + 50
  });

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 text-slate-900 font-sans select-none overflow-hidden">
      <header className="h-16 border-b bg-white flex items-center justify-between px-6 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">MindFlow</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Connect & Flow</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center bg-slate-100 rounded-full px-4 py-1.5 border border-slate-200">
            <Sparkles className="w-4 h-4 text-indigo-500 mr-2" />
            <input 
              type="text" 
              placeholder="Generate workflow for..." 
              className="bg-transparent border-none outline-none text-sm w-64 text-slate-600 font-medium"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAiGenerate()}
            />
            <button onClick={handleAiGenerate} disabled={loading || !aiPrompt} className="ml-2 p-1 text-indigo-600">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-5 h-5" />}
            </button>
          </div>
          <button onClick={saveToLocal} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-semibold hover:bg-slate-800 transition-all shadow-md">
            <Save className="w-4 h-4" /> Save
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        <aside className="w-16 border-r bg-white flex flex-col items-center py-6 gap-6 z-20">
          <button onClick={() => addNode()} className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
            <Plus className="w-5 h-5" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
            <MousePointer2 className="w-5 h-5" />
          </div>
          <button onClick={() => { setNodes([]); setEdges([]); }} className="w-10 h-10 rounded-xl bg-red-50 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all mt-auto mb-4">
            <Trash2 className="w-5 h-5" />
          </button>
        </aside>

        <main 
          ref={canvasRef}
          className="flex-1 relative overflow-hidden dot-pattern"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseDown={handleCanvasClick}
          onDoubleClick={handleCanvasDoubleClick}
        >
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
              </marker>
            </defs>
            {edges.map(edge => {
              const source = nodes.find(n => n.id === edge.sourceId);
              const target = nodes.find(n => n.id === edge.targetId);
              if (!source || !target) return null;
              const s = getNodeCenter(source);
              const t = getNodeCenter(target);
              const dx = t.x - s.x;
              return (
                <path
                  key={edge.id}
                  d={`M ${s.x} ${s.y} C ${s.x + dx/2} ${s.y}, ${t.x - dx/2} ${t.y}, ${t.x} ${t.y}`}
                  stroke="#cbd5e1"
                  strokeWidth="2.5"
                  fill="none"
                  markerEnd="url(#arrowhead)"
                  className="edge-path"
                />
              );
            })}

            {connectingFrom && (
              <path
                d={`M ${getNodeCenter(nodes.find(n => n.id === connectingFrom)!).x} ${getNodeCenter(nodes.find(n => n.id === connectingFrom)!).y} 
                   C ${getNodeCenter(nodes.find(n => n.id === connectingFrom)!).x + (mousePos.x - getNodeCenter(nodes.find(n => n.id === connectingFrom)!).x)/2} ${getNodeCenter(nodes.find(n => n.id === connectingFrom)!).y}, 
                     ${mousePos.x - (mousePos.x - getNodeCenter(nodes.find(n => n.id === connectingFrom)!).x)/2} ${mousePos.y}, 
                     ${mousePos.x} ${mousePos.y}`}
                stroke="#6366f1"
                strokeWidth="2.5"
                fill="none"
                strokeDasharray="6"
              />
            )}
          </svg>

          <div className="absolute inset-0 z-10">
            {nodes.map(node => (
              <NodeCard
                key={node.id}
                node={node}
                onUpdateStatus={updateNodeStatus}
                onDelete={deleteNode}
                onMouseDown={onNodeMouseDown}
                onStartConnection={startConnection}
                onAddChild={addChildNode}
                isSelected={selectedNodeId === node.id}
                isConnecting={connectingFrom === node.id}
                isPotentialTarget={!!connectingFrom && connectingFrom !== node.id}
                onSelect={(id) => connectingFrom ? finishConnection(id) : setSelectedNodeId(id)}
              />
            ))}
          </div>

          <div className="absolute top-6 left-6 flex items-center gap-2 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg border shadow-sm text-[11px] font-bold text-slate-400 z-30">
            <MousePointerClick className="w-3.5 h-3.5" />
            DOUBLE-CLICK TO ADD NODE
          </div>

          <div className="absolute bottom-6 left-6 flex items-center gap-4 bg-white/90 backdrop-blur px-4 py-2 rounded-full border shadow-lg z-30">
            <span className="text-[10px] font-bold text-emerald-500 uppercase">{nodes.filter(n => n.status === TaskStatus.COMPLETED).length} Done</span>
            <span className="text-[10px] font-bold text-blue-500 uppercase">{nodes.filter(n => n.status === TaskStatus.IN_PROGRESS).length} In Progress</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase">{nodes.filter(n => n.status === TaskStatus.TODO).length} Todo</span>
          </div>
        </main>

        {selectedNodeId && (
          <aside className="w-80 border-l bg-white p-6 z-20 animate-in slide-in-from-right duration-200 shadow-xl">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <WorkflowIcon className="w-5 h-5 text-indigo-600" /> Task Edit
            </h2>
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">LABEL</label>
                <input 
                  className="w-full px-3 py-2 bg-slate-50 border rounded-lg text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-100"
                  value={nodes.find(n => n.id === selectedNodeId)?.label || ''}
                  onChange={(e) => setNodes(nodes.map(n => n.id === selectedNodeId ? { ...n, label: e.target.value } : n))}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1">DESCRIPTION</label>
                <textarea 
                  className="w-full h-32 px-3 py-2 bg-slate-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-100 resize-none"
                  value={nodes.find(n => n.id === selectedNodeId)?.description || ''}
                  onChange={(e) => setNodes(nodes.map(n => n.id === selectedNodeId ? { ...n, description: e.target.value } : n))}
                />
              </div>
              <button onClick={() => deleteNode(selectedNodeId)} className="w-full py-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100">
                DELETE TASK
              </button>
            </div>
          </aside>
        )}
      </div>

      {loading && (
        <div className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-xs text-center border border-indigo-100">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
            <h3 className="text-lg font-bold text-slate-800">Drafting Architecture...</h3>
            <p className="text-xs text-slate-500 mt-2">Gemini is mapping out the most efficient workflow for your goal.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
