import { create } from 'zustand';
import { calculateNeed, isSafeState, resourceRequest } from '../algorithms/banker';

const DEFAULT_MAX = [
  [7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3],
];
const DEFAULT_ALLOC = [
  [0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2],
];
const DEFAULT_AVAIL = [3, 3, 2];

export const useBankerStore = create((set, get) => ({
  // Input
  processes: 5,
  resources: 3,
  allocation: DEFAULT_ALLOC.map(r => [...r]),
  max: DEFAULT_MAX.map(r => [...r]),
  available: [...DEFAULT_AVAIL],
  step: 'input', // 'input' | 'results' | 'request'

  // Results
  safe: null,
  safeSequence: [],
  showNeed: false,
  activeTab: 'allocation',

  // Request
  selectedProcess: 0,
  requestVector: [],
  requestResult: null,
  requestMessage: '',

  // Step Explorer
  stepMode: false,
  stepLog: [],

  // Actions
  setProcesses: (n) => {
    const { resources } = get();
    const alloc = Array.from({ length: n }, (_, i) =>
      get().allocation[i] || Array(resources).fill(0)
    );
    const mx = Array.from({ length: n }, (_, i) =>
      get().max[i] || Array(resources).fill(0)
    );
    set({ processes: n, allocation: alloc, max: mx, step: 'input', safe: null });
  },
  setResources: (m) => {
    const { processes } = get();
    const resize = (arr) => arr.map(r => {
      const row = [...r];
      while (row.length < m) row.push(0);
      return row.slice(0, m);
    });
    set({
      resources: m,
      allocation: resize(get().allocation),
      max: resize(get().max),
      available: (get().available.length < m ? [...get().available, ...Array(m - get().available.length).fill(0)] : get().available.slice(0, m)),
      step: 'input', safe: null,
    });
  },
  setAllocation: (i, j, val) => {
    const alloc = get().allocation.map(r => [...r]);
    alloc[i][j] = Math.max(0, parseInt(val) || 0);
    set({ allocation: alloc, step: 'input', safe: null });
  },
  setMax: (i, j, val) => {
    const mx = get().max.map(r => [...r]);
    mx[i][j] = Math.max(0, parseInt(val) || 0);
    set({ max: mx, step: 'input', safe: null });
  },
  setAvailable: (j, val) => {
    const avail = [...get().available];
    avail[j] = Math.max(0, parseInt(val) || 0);
    set({ available: avail, step: 'input', safe: null });
  },
  quickFill: () => {
    set({
      processes: 5, resources: 3,
      allocation: DEFAULT_ALLOC.map(r => [...r]),
      max: DEFAULT_MAX.map(r => [...r]),
      available: [...DEFAULT_AVAIL],
      step: 'input', safe: null,
    });
  },
  quickFillUnsafe: () => {
    set({
      processes: 3, resources: 2,
      allocation: [[1, 1], [2, 0], [1, 0]],
      max: [[4, 3], [3, 2], [2, 2]],
      available: [1, 1],
      step: 'input', safe: null,
    });
  },
  checkSafety: () => {
    const { allocation, max, available } = get();
    const need = calculateNeed(max, allocation);
    const steps = [];
    const result = isSafeState(available, max, allocation, (s) => steps.push(s));
    set({
      safe: result.safe,
      safeSequence: result.sequence,
      need,
      step: 'results',
      stepLog: steps,
      activeTab: 'allocation',
      requestResult: null,
    });
  },
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectProcess: (pid) => set({ selectedProcess: pid, requestResult: null }),
  setRequestVector: (j, val) => {
    const rv = [...(get().requestVector || [])];
    rv[j] = Math.max(0, parseInt(val) || 0);
    set({ requestVector: rv, requestResult: null });
  },
  submitRequest: () => {
    const { selectedProcess, requestVector, available, max, allocation } = get();
    const result = resourceRequest(selectedProcess, requestVector, available, max, allocation);
    if (result.success) {
      set({
        available: result.newAvailable,
        allocation: result.newAllocation,
        requestResult: 'success',
        requestMessage: result.message,
        safe: null,
        step: 'results',
      });
    } else {
      set({ requestResult: 'fail', requestMessage: result.message });
    }
  },
  goToInput: () => set({ step: 'input', safe: null, requestResult: null }),
  goToRequest: () => set({ step: 'request', requestVector: Array(get().resources).fill(0), requestResult: null }),
  toggleStepMode: () => set(s => ({ stepMode: !s.stepMode })),
}));
