import { createSlice } from '@reduxjs/toolkit';

const getInitialTheme = () => {
  try {
    const stored = localStorage.getItem('theme');
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: getInitialTheme(),
    mobileMenuOpen: false,
    cartDrawerOpen: false,
  },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('theme', state.theme);
      } catch {
        /* ignore */
      }
    },
    setTheme(state, action) {
      state.theme = action.payload;
      try {
        localStorage.setItem('theme', state.theme);
      } catch {
        /* ignore */
      }
    },
    toggleMobileMenu(state) {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    setCartDrawer(state, action) {
      state.cartDrawerOpen = action.payload;
    },
  },
});

export const { toggleTheme, setTheme, toggleMobileMenu, setCartDrawer } = uiSlice.actions;
export const selectTheme = (state) => state.ui.theme;
export default uiSlice.reducer;
