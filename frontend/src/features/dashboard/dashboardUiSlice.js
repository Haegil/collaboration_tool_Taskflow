import { createSlice } from '@reduxjs/toolkit';

const allStatusFilters = ['TODO', 'DOING', 'DONE'];

const initialState = {
  activeBoardView: 'board',
  isFilterMenuOpen: false,
  isSidebarCollapsed: false,
  listDateFilter: 'all',
  listSort: 'updatedDesc',
  searchQuery: '',
  selectedProjectId: null,
  statusFilters: allStatusFilters,
  timelineRange: 7,
};

const dashboardUiSlice = createSlice({
  name: 'dashboardUi',
  initialState,
  reducers: {
    resetBoardFilters(state) {
      state.searchQuery = '';
      state.statusFilters = allStatusFilters;
      state.listDateFilter = 'all';
    },
    setActiveBoardView(state, action) {
      state.activeBoardView = action.payload;
    },
    setFilterMenuOpen(state, action) {
      state.isFilterMenuOpen = action.payload;
    },
    setListDateFilter(state, action) {
      state.listDateFilter = action.payload;
    },
    setListSort(state, action) {
      state.listSort = action.payload;
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    setSelectedProjectId(state, action) {
      state.selectedProjectId = action.payload;
    },
    setSidebarCollapsed(state, action) {
      state.isSidebarCollapsed = action.payload;
    },
    setStatusFilters(state, action) {
      state.statusFilters = action.payload;
    },
    setTimelineRange(state, action) {
      state.timelineRange = action.payload;
    },
    toggleSidebarCollapsed(state) {
      state.isSidebarCollapsed = !state.isSidebarCollapsed;
    },
    toggleStatusFilter(state, action) {
      const status = action.payload;
      state.statusFilters = state.statusFilters.includes(status)
        ? state.statusFilters.filter((item) => item !== status)
        : [...state.statusFilters, status];
    },
  },
});

export const {
  resetBoardFilters,
  setActiveBoardView,
  setFilterMenuOpen,
  setListDateFilter,
  setListSort,
  setSearchQuery,
  setSelectedProjectId,
  setSidebarCollapsed,
  setStatusFilters,
  setTimelineRange,
  toggleSidebarCollapsed,
  toggleStatusFilter,
} = dashboardUiSlice.actions;

export const selectDashboardUi = (state) => state.dashboardUi;

export default dashboardUiSlice.reducer;
