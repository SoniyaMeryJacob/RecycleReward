import { apiSlice } from "../../services/apiSlice";

export const residentApi = apiSlice
  .enhanceEndpoints({
    addTagTypes: ["ResidentDashboard"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      getResidentDashboard: builder.query({
        query: () => "/resident/dashboard",
        providesTags: ["ResidentDashboard"],
      }),
    }),
  });

export const { useGetResidentDashboardQuery } = residentApi;
