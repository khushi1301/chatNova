import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  mobileSidebarOpen: false,
  snackbar: null, // { message, severity }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setMobileSidebarOpen(state, action) {
      state.mobileSidebarOpen = action.payload;
    },
    showSnackbar(state, action) {
      state.snackbar = action.payload;
    },
    clearSnackbar(state) {
      state.snackbar = null;
    },
  },
});

export const { setMobileSidebarOpen, showSnackbar, clearSnackbar } = uiSlice.actions;
export default uiSlice.reducer;
