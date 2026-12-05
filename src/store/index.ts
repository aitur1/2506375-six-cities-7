import { configureStore } from '@reduxjs/toolkit';

import offersData from './reducer';
import createAPI from '../services/api';

const api = createAPI();

const store = configureStore({
  reducer: offersData,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      thunk: {
        extraArgument: api
      }
    })
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
