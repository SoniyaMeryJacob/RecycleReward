import { apiSlice } from "../../services/apiSlice";

export const adminApi = apiSlice
  .enhanceEndpoints({
    addTagTypes: ["Users", "AdminDashboard"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      getAdminDashboard: builder.query({
        query: () => "/admin/dashboard",
        providesTags: ["AdminDashboard"],
      }),

      getUsers: builder.query({
        query: () => "/admin/users",
        providesTags: ["Users"],
      }),

      createPartner: builder.mutation({
        query: (data) => ({
          url: "/admin/partners",
          method: "POST",
          body: data,
        }),
        invalidatesTags: ["Users", "AdminDashboard"],
      }),

      updatePartner: builder.mutation({
        query: ({ id, ...data }) => ({
          url: `/admin/partners/${id}`,
          method: "PUT",
          body: data,
        }),
        invalidatesTags: ["Users", "AdminDashboard"],
      }),

      deactivatePartner: builder.mutation({
        query: (id) => ({
          url: `/admin/partners/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Users", "AdminDashboard"],
      }),
    }),
  });

export const {
  useGetAdminDashboardQuery,
  useGetUsersQuery,
  useCreatePartnerMutation,
  useUpdatePartnerMutation,
  useDeactivatePartnerMutation,
} = adminApi;
