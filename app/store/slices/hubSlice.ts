import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface HubState {
  group: string;
  query: string;
  directoryRealmSlug: string | null;
  directoryQuery: string;
  directorySubGroup: string;
}

const initialState: HubState = {
  group: "All Worlds",
  query: "",
  directoryRealmSlug: null,
  directoryQuery: "",
  directorySubGroup: "ALL",
};

const hubSlice = createSlice({
  name: "hub",
  initialState,
  reducers: {
    setHubGroup(state, action: PayloadAction<string>) {
      state.group = action.payload;
    },
    setHubQuery(state, action: PayloadAction<string>) {
      state.query = action.payload;
    },
    openDirectory(state, action: PayloadAction<string>) {
      state.directoryRealmSlug = action.payload;
      state.directoryQuery = "";
      state.directorySubGroup = "ALL";
    },
    closeDirectory(state) {
      state.directoryRealmSlug = null;
    },
    setDirectoryQuery(state, action: PayloadAction<string>) {
      state.directoryQuery = action.payload;
    },
    setDirectorySubGroup(state, action: PayloadAction<string>) {
      state.directorySubGroup = action.payload;
    },
  },
});

export const {
  setHubGroup,
  setHubQuery,
  openDirectory,
  closeDirectory,
  setDirectoryQuery,
  setDirectorySubGroup,
} = hubSlice.actions;

export default hubSlice.reducer;
