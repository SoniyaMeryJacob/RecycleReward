import { apiSlice } from "../../services/apiSlice";

export const rewardApi = apiSlice
  .enhanceEndpoints({
    addTagTypes: ["Rewards"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      getRewards: builder.query({
        query: () => "/rewards",
        providesTags: ["Rewards"],
      }),

      createReward: builder.mutation({
        query: (data) => ({
          url: "/rewards",
          method: "POST",
          body: data,
        }),
        invalidatesTags: ["Rewards"],
      }),

      updateReward: builder.mutation({
        query: ({ id, ...data }) => ({
          url: `/rewards/${id}`,
          method: "PUT",
          body: data,
        }),
        invalidatesTags: ["Rewards"],
      }),

      deactivateReward: builder.mutation({
        query: (id) => ({
          url: `/rewards/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Rewards"],
      }),
    }),
  });

export const {
  useGetRewardsQuery,
  useCreateRewardMutation,
  useUpdateRewardMutation,
  useDeactivateRewardMutation,
} = rewardApi;
