import { apiSlice } from "../../services/apiSlice";

export const redemptionApi = apiSlice
  .enhanceEndpoints({
    addTagTypes: ["Redemptions", "Rewards", "Wallet", "ResidentDashboard"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      redeemReward: builder.mutation({
        query: (data) => ({
          url: "/redemptions",
          method: "POST",
          body: data,
        }),
        invalidatesTags: [
          "Redemptions",
          "Rewards",
          "Wallet",
          "ResidentDashboard",
        ],
      }),

      getRedemptions: builder.query({
        query: (params = {}) => ({
          url: "/redemptions",
          params,
        }),
        providesTags: ["Redemptions"],
      }),
    }),
  });

export const { useRedeemRewardMutation, useGetRedemptionsQuery } =
  redemptionApi;
