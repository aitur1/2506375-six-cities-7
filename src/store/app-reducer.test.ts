import { describe, it, expect } from 'vitest';
import appReducer from './app-reducer';
import { changeCity } from './action';
import cities from '../mocks/cities';

describe('App reducer', () => {
  it('should return initial state', () => {
    const state = appReducer(undefined, { type: 'UNKNOWN_ACTION' });

    expect(state.city).toEqual(cities[0]);
  });

  it('should change city', () => {
    const state = appReducer(undefined, changeCity(cities[1]));

    expect(state.city).toEqual(cities[1]);
  });
});
