import { create } from 'zustand';

export const useUIStore = create((set) => ({
  isSidebarOpen: false,
  activeModal: null,
  modalProps: {},
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  closeSidebar: () => set({ isSidebarOpen: false }),
  openModal: (modal, props = {}) => set({ activeModal: modal, modalProps: props }),
  closeModal: () => set({ activeModal: null, modalProps: {} }),
}));
