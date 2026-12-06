
import { createReducer } from '@reduxjs/toolkit';

import { checkAuth, login, logout } from './action';

import { AuthInfo } from '../types/auth-info';
import { AuthorizationStatus } from '../types/authorization-status';

interface UserState {
  authorizationStatus: AuthorizationStatus;
  userInfo: AuthInfo | null;
}

const initialState: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  userInfo: null
};

const userReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(checkAuth.fulfilled, (state, action) => {
      state.authorizationStatus = AuthorizationStatus.Auth;
      state.userInfo = action.payload;
    })
    .addCase(checkAuth.rejected, (state) => {
      state.authorizationStatus = AuthorizationStatus.NoAuth;
      state.userInfo = null;
    })
    .addCase(login.fulfilled, (state, action) => {
      state.authorizationStatus = AuthorizationStatus.Auth;
      state.userInfo = action.payload;
    })
    .addCase(logout.fulfilled, (state) => {
      state.authorizationStatus = AuthorizationStatus.NoAuth;
      state.userInfo = null;
    });
});

export default userReducer;
