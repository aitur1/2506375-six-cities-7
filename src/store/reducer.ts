
import { combineReducers } from '@reduxjs/toolkit';

import appReducer from './app-reducer';
import dataReducer from './data-reducer';
import userReducer from './user-reducer';

const rootReducer = combineReducers({
  app: appReducer,
  data: dataReducer,
  user: userReducer
});

export default rootReducer;
