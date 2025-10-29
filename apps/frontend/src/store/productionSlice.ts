import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ProductionOrder {
  id: string;
  designId: string;
  patientId: string;
  status: 'queued' | 'preparing' | 'printing' | 'milling' | 'finishing' | 'quality_check' | 'completed' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  method: 'milling' | '3dPrint';
  material: string;
  machineId: string;
  estimatedTime: number;
  actualTime?: number;
  startTime?: string;
  endTime?: string;
  cost: number;
  notes: string;
  qualityCheck: {
    passed: boolean;
    notes: string;
    photos: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface Machine {
  id: string;
  name: string;
  type: 'printer3d' | 'cnc_mill' | 'laser_cutter';
  status: 'idle' | 'busy' | 'maintenance' | 'offline';
  currentOrderId?: string;
  specifications: {
    buildVolume: {
      x: number;
      y: number;
      z: number;
    };
    materials: string[];
    precision: number;
  };
  maintenanceSchedule: string;
  lastMaintenance: string;
}

interface ProductionState {
  orders: ProductionOrder[];
  machines: Machine[];
  currentOrder: ProductionOrder | null;
  isLoading: boolean;
  error: string | null;
  stats: {
    totalOrders: number;
    completedOrders: number;
    failedOrders: number;
    averageTime: number;
    machineUtilization: Record<string, number>;
  };
}

const initialState: ProductionState = {
  orders: [],
  machines: [],
  currentOrder: null,
  isLoading: false,
  error: null,
  stats: {
    totalOrders: 0,
    completedOrders: 0,
    failedOrders: 0,
    averageTime: 0,
    machineUtilization: {},
  },
};

const productionSlice = createSlice({
  name: 'production',
  initialState,
  reducers: {
    fetchOrdersStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchOrdersSuccess: (state, action: PayloadAction<ProductionOrder[]>) => {
      state.isLoading = false;
      state.orders = action.payload;
      state.error = null;
    },
    fetchOrdersFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchMachinesSuccess: (state, action: PayloadAction<Machine[]>) => {
      state.machines = action.payload;
    },
    setCurrentOrder: (state, action: PayloadAction<ProductionOrder | null>) => {
      state.currentOrder = action.payload;
    },
    addOrder: (state, action: PayloadAction<ProductionOrder>) => {
      state.orders.push(action.payload);
    },
    updateOrder: (state, action: PayloadAction<ProductionOrder>) => {
      const index = state.orders.findIndex(o => o.id === action.payload.id);
      if (index !== -1) {
        state.orders[index] = action.payload;
      }
      if (state.currentOrder?.id === action.payload.id) {
        state.currentOrder = action.payload;
      }
    },
    deleteOrder: (state, action: PayloadAction<string>) => {
      state.orders = state.orders.filter(o => o.id !== action.payload);
      if (state.currentOrder?.id === action.payload) {
        state.currentOrder = null;
      }
    },
    updateMachine: (state, action: PayloadAction<Machine>) => {
      const index = state.machines.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.machines[index] = action.payload;
      }
    },
    updateStats: (state, action: PayloadAction<ProductionState['stats']>) => {
      state.stats = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchOrdersStart,
  fetchOrdersSuccess,
  fetchOrdersFailure,
  fetchMachinesSuccess,
  setCurrentOrder,
  addOrder,
  updateOrder,
  deleteOrder,
  updateMachine,
  updateStats,
  clearError,
} = productionSlice.actions;

export default productionSlice.reducer;