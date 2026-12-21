import { describe, it, expect } from 'vitest';

import userReducer from './user-reducer';
import { checkAuth, login, logout } from './action';
import { AuthorizationStatus } from '../types/authorization-status';
import { AuthInfo } from '../types/auth-info';

const mockUser: AuthInfo = {
  name: 'Test User',
  avatarUrl: '/img/avatar.jpg',
  isPro: false,
  email: 'test@example.com',
  token: 'test-token'
};

describe('User reducer', () => {
  it('should return initial state', () => {
    const state = userReducer(undefined, { type: 'UNKNOWN_ACTION' });

    expect(state.authorizationStatus).toBe(AuthorizationStatus.Unknown);
    expect(state.userInfo).toBeNull();
  });

  it('should authorize user after successful login', () => {
    const state = userReducer(undefined, login.fulfilled(mockUser, 'request-id', {
      email: mockUser.email,
      password: '123456'
    }));

    expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(state.userInfo).toEqual(mockUser);
  });

  it('should authorize user after successful auth check', () => {
    const state = userReducer(undefined, checkAuth.fulfilled(mockUser, 'request-id'));

    expect(state.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(state.userInfo).toEqual(mockUser);
  });

  it('should unauthorize user after failed auth check', () => {
    const state = userReducer(undefined, checkAuth.rejected(
      new Error('Unauthorized'),
      'request-id'
    ));

    expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(state.userInfo).toBeNull();
  });

  it('should unauthorize user after successful logout', () => {
    const initialState = {
      authorizationStatus: AuthorizationStatus.Auth,
      userInfo: mockUser
    };

    const state = userReducer(initialState, logout.fulfilled(undefined, 'request-id'));

    expect(state.authorizationStatus).toBe(AuthorizationStatus.NoAuth);
    expect(state.userInfo).toBeNull();
  });
});
