import { configureStore } from '@reduxjs/toolkit';
import offersData from './reducer';

const store = configureStore({
  reducer: offersData
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
