import { configureStore } from '@reduxjs/toolkit';
import dashboardUiReducer from '../features/dashboard/dashboardUiSlice';

export const store = configureStore({
  reducer: {
    dashboardUi: dashboardUiReducer,
  },
});
