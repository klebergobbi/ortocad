import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { BufferGeometry } from 'three';

export interface Design {
  id: string;
  type: 'insole' | 'shoeLast' | 'midsole';
  patientId: string;
  name: string;
  version: number;
  status: 'draft' | 'approved' | 'inProduction' | 'completed';
  model3D?: {
    vertices: Float32Array;
    faces: Uint32Array;
    normals: Float32Array;
    materials: any[];
  };
  parameters: Record<string, any>;
  modifications: any[];
  productionSettings: {
    method: 'milling' | '3dPrint';
    material: string;
    machineId: string;
    estimatedTime: number;
    cost: number;
  };
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface DesignState {
  designs: Design[];
  currentDesign: Design | null;
  currentModel: BufferGeometry | null;
  isLoading: boolean;
  error: string | null;
  editor: {
    tool: 'select' | 'sculpt' | 'measure' | 'support' | 'relief';
    viewport: {
      camera: {
        position: [number, number, number];
        target: [number, number, number];
      };
      zoom: number;
    };
    isCollaborating: boolean;
    collaborators: string[];
  };
}

const initialState: DesignState = {
  designs: [],
  currentDesign: null,
  currentModel: null,
  isLoading: false,
  error: null,
  editor: {
    tool: 'select',
    viewport: {
      camera: {
        position: [5, 5, 5],
        target: [0, 0, 0],
      },
      zoom: 1,
    },
    isCollaborating: false,
    collaborators: [],
  },
};

const designSlice = createSlice({
  name: 'design',
  initialState,
  reducers: {
    fetchDesignsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchDesignsSuccess: (state, action: PayloadAction<Design[]>) => {
      state.isLoading = false;
      state.designs = action.payload;
      state.error = null;
    },
    fetchDesignsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    setCurrentDesign: (state, action: PayloadAction<Design | null>) => {
      state.currentDesign = action.payload;
    },
    setModel3D: (state, action: PayloadAction<BufferGeometry | null>) => {
      state.currentModel = action.payload;
    },
    addDesign: (state, action: PayloadAction<Design>) => {
      state.designs.push(action.payload);
    },
    updateDesign: (state, action: PayloadAction<Design>) => {
      const index = state.designs.findIndex(d => d.id === action.payload.id);
      if (index !== -1) {
        state.designs[index] = action.payload;
      }
      if (state.currentDesign?.id === action.payload.id) {
        state.currentDesign = action.payload;
      }
    },
    deleteDesign: (state, action: PayloadAction<string>) => {
      state.designs = state.designs.filter(d => d.id !== action.payload);
      if (state.currentDesign?.id === action.payload) {
        state.currentDesign = null;
      }
    },
    setEditorTool: (state, action: PayloadAction<DesignState['editor']['tool']>) => {
      state.editor.tool = action.payload;
    },
    updateViewport: (state, action: PayloadAction<Partial<DesignState['editor']['viewport']>>) => {
      state.editor.viewport = { ...state.editor.viewport, ...action.payload };
    },
    setCollaborating: (state, action: PayloadAction<boolean>) => {
      state.editor.isCollaborating = action.payload;
    },
    setCollaborators: (state, action: PayloadAction<string[]>) => {
      state.editor.collaborators = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchDesignsStart,
  fetchDesignsSuccess,
  fetchDesignsFailure,
  setCurrentDesign,
  setModel3D,
  addDesign,
  updateDesign,
  deleteDesign,
  setEditorTool,
  updateViewport,
  setCollaborating,
  setCollaborators,
  clearError,
} = designSlice.actions;

export default designSlice.reducer;