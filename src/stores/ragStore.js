import { create } from 'zustand';
import { detectDeadlock } from '../algorithms/rag';

const DEADLOCK_EDGES = [
  { from: 'P0', type: 'request', to: 'R0' },
  { from: 'R0', type: 'allocation', to: 'P1' },
  { from: 'P1', type: 'request', to: 'R0' },
  { from: 'P1', type: 'request', to: 'R1' },
  { from: 'R1', type: 'allocation', to: 'P0' },
];

const SAFE_EDGES = [
  { from: 'P0', type: 'request', to: 'R0' },
  { from: 'P0', type: 'request', to: 'R1' },
  { from: 'R0', type: 'allocation', to: 'P1' },
  { from: 'R0', type: 'allocation', to: 'P2' },
  { from: 'R1', type: 'allocation', to: 'P0' },
];

export const useRagStore = create((set, get) => ({
  processes: 2,
  resources: 2,
  edges: DEADLOCK_EDGES.map(e => ({ ...e })),
  result: null,

  setProcesses: (n) => {
    // Remove edges referencing removed processes
    const edges = get().edges.filter(e => {
      const fromIsProc = e.from.startsWith('P') && parseInt(e.from.slice(1)) < n;
      const toIsProc = e.to.startsWith('P') && parseInt(e.to.slice(1)) < n;
      const fromIsRes = e.from.startsWith('R') && parseInt(e.from.slice(1)) < get().resources;
      const toIsRes = e.to.startsWith('R') && parseInt(e.to.slice(1)) < get().resources;
      if (e.type === 'request') return fromIsProc && toIsRes;
      return fromIsRes && toIsProc;
    });
    set({ processes: n, edges, result: null });
  },
  setResources: (m) => {
    const edges = get().edges.filter(e => {
      const fromIsRes = e.from.startsWith('R') && parseInt(e.from.slice(1)) < m;
      const toIsRes = e.to.startsWith('R') && parseInt(e.to.slice(1)) < m;
      if (e.type === 'allocation') return fromIsRes && toIsRes === false; // to is proc, always keep if from res exists
      return toIsRes; // request to resource
    }).filter(e => {
      if (e.type === 'allocation') return e.from.startsWith('R') && parseInt(e.from.slice(1)) < m;
      return e.to.startsWith('R') && parseInt(e.to.slice(1)) < m;
    });
    set({ resources: m, edges, result: null });
  },
  addEdge: () => {
    const edges = [...get().edges, { from: 'P0', type: 'request', to: 'R0' }];
    set({ edges, result: null });
  },
  updateEdge: (idx, field, value) => {
    const edges = get().edges.map((e, i) => i === idx ? { ...e, [field]: value } : e);
    set({ edges, result: null });
  },
  removeEdge: (idx) => {
    set({ edges: get().edges.filter((_, i) => i !== idx), result: null });
  },
  quickFillDeadlock: () => {
    set({
      processes: 2, resources: 2,
      edges: DEADLOCK_EDGES.map(e => ({ ...e })),
      result: null,
    });
  },
  quickFillSafe: () => {
    set({
      processes: 3, resources: 2,
      edges: SAFE_EDGES.map(e => ({ ...e })),
      result: null,
    });
  },
  quickFillSelfLoop: () => {
    set({
      processes: 1, resources: 1,
      edges: [
        { from: 'P0', type: 'request', to: 'R0' },
        { from: 'R0', type: 'allocation', to: 'P0' },
      ],
      result: null,
    });
  },
  checkDeadlock: () => {
    const { processes, resources, edges } = get();
    const result = detectDeadlock(processes, resources, edges);
    set({ result });
  },
}));
