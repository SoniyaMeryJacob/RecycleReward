import { apiSlice } from "../../services/apiSlice";

export const walletApi = apiSlice
  .enhanceEndpoints({
    addTagTypes: ["Wallet"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      getWallet: builder.query({
        query: () => "/wallet",
        providesTags: ["Wallet"],
      }),

      getTransactions: builder.query({
        query: (params = {}) => ({
          url: "/wallet/transactions",
          params,
        }),
        providesTags: ["Wallet"],
      }),
    }),
  });

export const { useGetWalletQuery, useGetTransactionsQuery } = walletApi;
