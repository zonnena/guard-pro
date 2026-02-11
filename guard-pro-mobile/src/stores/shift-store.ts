import { create } from "zustand";
import type { Shift, Property } from "@/types/models";
import * as shiftsApi from "@/api/shifts";
import * as propertiesApi from "@/api/properties";

interface ShiftState {
  activeShift: Shift | null;
  properties: Property[];
  selectedPropertyId: string | null;
  isLoading: boolean;
  error: string | null;

  fetchProperties: () => Promise<void>;
  fetchActiveShift: (userId: string) => Promise<void>;
  startShift: (userId: string, propertyId: string, lat?: number, lng?: number) => Promise<void>;
  endShift: (lat?: number, lng?: number) => Promise<void>;
  setSelectedProperty: (id: string | null) => void;
  clearError: () => void;
}

export const useShiftStore = create<ShiftState>((set, get) => ({
  activeShift: null,
  properties: [],
  selectedPropertyId: null,
  isLoading: false,
  error: null,

  fetchProperties: async () => {
    try {
      const properties = await propertiesApi.getProperties();
      set({ properties });
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  fetchActiveShift: async (userId) => {
    set({ isLoading: true });
    try {
      const shift = await shiftsApi.getActiveShift(userId);
      set({
        activeShift: shift,
        selectedPropertyId: shift?.propertyId || get().selectedPropertyId,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  startShift: async (userId, propertyId, lat, lng) => {
    set({ isLoading: true, error: null });
    try {
      const shift = await shiftsApi.startShift({ userId, propertyId, lat, lng });
      set({ activeShift: shift, selectedPropertyId: propertyId, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  endShift: async (lat, lng) => {
    const { activeShift } = get();
    if (!activeShift) return;
    set({ isLoading: true, error: null });
    try {
      await shiftsApi.endShift(activeShift.id, { lat, lng });
      set({ activeShift: null, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  setSelectedProperty: (id) => set({ selectedPropertyId: id }),
  clearError: () => set({ error: null }),
}));
