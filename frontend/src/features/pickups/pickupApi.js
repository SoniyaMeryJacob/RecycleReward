import { apiSlice } from "../../services/apiSlice";

export const pickupApi = apiSlice
  .enhanceEndpoints({
    addTagTypes: ["Pickups"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      getPickups: builder.query({
        query: (params = {}) => ({
          url: "/pickups",
          params,
        }),
        providesTags: ["Pickups"],
      }),

      createPickup: builder.mutation({
        query: (data) => ({
          url: "/pickups",
          method: "POST",
          body: data,
        }),
        invalidatesTags: ["Pickups"],
      }),

      updatePickup: builder.mutation({
        query: ({ id, ...data }) => ({
          url: `/pickups/${id}`,
          method: "PUT",
          body: data,
        }),
        invalidatesTags: ["Pickups"],
      }),

      cancelPickup: builder.mutation({
        query: (id) => ({
          url: `/pickups/${id}/cancel`,
          method: "PATCH",
        }),
        invalidatesTags: ["Pickups"],
      }),

      acceptPickup: builder.mutation({
        query: (id) => ({
          url: `/pickups/${id}/accept`,
          method: "PATCH",
        }),
        invalidatesTags: ["Pickups"],
      }),

      completePickup: builder.mutation({
        query: ({ id, ...data }) => ({
          url: `/pickups/${id}/complete`,
          method: "PATCH",
          body: data,
        }),
        invalidatesTags: ["Pickups"],
      }),
    }),
  });

export const {
  useGetPickupsQuery,
  useCreatePickupMutation,
  useUpdatePickupMutation,
  useCancelPickupMutation,
  useAcceptPickupMutation,
  useCompletePickupMutation,
} = pickupApi;
