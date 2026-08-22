import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi, api } from '../../services/api';

// Keep this in sync with chatSlice's normalizeUser — every user object in the
// store (auth user + conversation participants) must share the same `.id`
// shape, or `.find`/`===` comparisons between them silently fail.
function normalizeUser(u) {
  if (!u) return null;
  return {
    id: u._id || u.id,
    name: u.name,
    email: u.email,
    avatarColor: u.avatarColor,
    status: u.status,
  };
}

const stored = api.getTokens();

const initialState = {
  user: normalizeUser(stored.user) || null,
  accessToken: stored.accessToken || null,
  refreshToken: stored.refreshToken || null,
  isAuthenticated: Boolean(stored.accessToken && stored.user),
  status: 'idle', // idle | loading | failed
  error: null,
};

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      return await authApi.login({ email, password });
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      return await authApi.register({ name, email, password });
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
      api.clearTokens();
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(
        (action) => action.type === loginUser.pending.type || action.type === registerUser.pending.type,
        (state) => {
          state.status = 'loading';
          state.error = null;
        }
      )
      .addMatcher(
        (action) => action.type === loginUser.fulfilled.type || action.type === registerUser.fulfilled.type,
        (state, action) => {
          state.status = 'idle';
          state.user = normalizeUser(action.payload.user);
          state.accessToken = action.payload.accessToken;
          state.refreshToken = action.payload.refreshToken;
          state.isAuthenticated = true;
          api.saveTokens(action.payload);
        }
      )
      .addMatcher(
        (action) => action.type === loginUser.rejected.type || action.type === registerUser.rejected.type,
        (state, action) => {
          state.status = 'failed';
          state.error = action.payload || 'Something went wrong. Please try again.';
        }
      );
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
