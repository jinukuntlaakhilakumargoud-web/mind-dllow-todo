
import React from 'react';
import { TaskStatus, Node } from '../types';
import { CheckCircle2, Circle, Clock, AlertCircle, X, ArrowRight, Plus } from 'lucide-react';

interface NodeCardProps {
  node: Node;
  onUpdateStatus: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
  onStartConnection: (id: string) => void;
  onAddChild: (id: string) => void;
  isSelected: boolean;
  isConnecting: boolean;
  isPotentialTarget: boolean;
  onSelect: (id: string) => void;
}

export const NodeCard: React.FC<NodeCardProps> = ({ 
  node, 
  onUpdateStatus, 
  onDelete, 
  onMouseDown, 
  onStartConnection,
  onAddChild,
  isSelected,
  isConnecting,
  isPotentialTarget,
  onSelect
}) => {
  const getStatusColor = () => {
    if (isPotentialTarget) return 'bg-indigo-50 border-indigo-400 ring-4 ring-indigo-100 animate-pulse';
    switch (node.status) {
      case TaskStatus.COMPLETED: return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case TaskStatus.IN_PROGRESS: return 'bg-blue-50 border-blue-200 text-blue-700';
      case TaskStatus.BLOCKED: return 'bg-red-50 border-red-200 text-red-700';
      default: return 'bg-white border-slate-200 text-slate-700';
    }
  };

  const getStatusIcon = () => {
    switch (node.status) {
      case TaskStatus.COMPLETED: return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case TaskStatus.IN_PROGRESS: return <Clock className="w-4 h-4 text-blue-500 animate-pulse" />;
      case TaskStatus.BLOCKED: return <AlertCircle className="w-4 h-4 text-red-500" />;
      default: return <Circle className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div
      style={{ left: node.x, top: node.y, position: 'absolute' }}
      onMouseDown={(e) => {
        e.stopPropagation();
        onMouseDown(e, node.id);
        onSelect(node.id);
      }}
      className={`
        w-64 group node-shadow rounded-xl border-2 transition-all cursor-grab active:cursor-grabbing
        ${getStatusColor()}
        ${isSelected ? 'border-indigo-500 ring-2 ring-indigo-200 ring-opacity-50' : ''}
        ${isConnecting ? 'opacity-50 grayscale-[0.5]' : 'opacity-100'}
      `}
    >
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">
              {node.status}
            </span>
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={(e) => { e.stopPropagation(); onStartConnection(node.id); }}
              className={`p-1 rounded-md transition-colors ${isConnecting ? 'bg-indigo-600 text-white' : 'hover:bg-slate-200 text-slate-500'}`}
              title="Connect to another node"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(node.id); }}
              className="p-1 hover:bg-red-100 rounded-md text-red-500"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        
        <h3 className="font-bold text-sm mb-1 leading-tight truncate">{node.label}</h3>
        <p className="text-xs opacity-80 line-clamp-2 leading-relaxed h-8">{node.description}</p>
      </div>

      <div className="flex border-t border-inherit divide-x divide-inherit h-9">
        <button 
          onClick={(e) => { e.stopPropagation(); onUpdateStatus(node.id, TaskStatus.IN_PROGRESS); }}
          className="flex-1 text-[10px] font-semibold hover:bg-white/50 transition-colors"
        >
          Start
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onUpdateStatus(node.id, TaskStatus.COMPLETED); }}
          className="flex-1 text-[10px] font-semibold hover:bg-white/50 transition-colors"
        >
          Done
        </button>
      </div>

      {/* Quick Add Child Handle */}
      <button 
        onClick={(e) => { e.stopPropagation(); onAddChild(node.id); }}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-400 hover:scale-110 transition-all shadow-sm z-10 opacity-0 group-hover:opacity-100"
        title="Add connected task"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
