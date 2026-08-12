import { createSlice } from '@reduxjs/toolkit';

const persisted = (() => {
  try {
    const raw = localStorage.getItem('auth');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

const initialState = {
  user: persisted ? persisted.user : null,
  accessToken: persisted ? persisted.accessToken : null,
  isAuthenticated: Boolean(persisted && persisted.accessToken),
};

const persist = (state) => {
  try {
    localStorage.setItem(
      'auth',
      JSON.stringify({ user: state.user, accessToken: state.accessToken }),
    );
  } catch {
    /* ignore quota errors */
  }
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { user, accessToken } = action.payload;
      if (user !== undefined) state.user = user;
      if (accessToken !== undefined) state.accessToken = accessToken;
      state.isAuthenticated = Boolean(state.accessToken);
      persist(state);
    },
    setUser(state, action) {
      state.user = action.payload;
      persist(state);
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      try {
        localStorage.removeItem('auth');
      } catch {
        /* ignore */
      }
    },
  },
});

export const { setCredentials, setUser, logout } = authSlice.actions;

export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectIsAdmin = (state) =>
  state.auth.user && ['admin', 'manager'].includes(state.auth.user.role);

export default authSlice.reducer;
