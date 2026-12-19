import { apiSlice } from "../../services/apiSlice";

export const categoryApi = apiSlice
  .enhanceEndpoints({
    addTagTypes: ["Categories"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      getCategories: builder.query({
        query: () => "/categories",
        providesTags: ["Categories"],
      }),

      createCategory: builder.mutation({
        query: (data) => ({
          url: "/categories",
          method: "POST",
          body: data,
        }),
        invalidatesTags: ["Categories"],
      }),

      updateCategory: builder.mutation({
        query: ({ id, ...data }) => ({
          url: `/categories/${id}`,
          method: "PUT",
          body: data,
        }),
        invalidatesTags: ["Categories"],
      }),

      deactivateCategory: builder.mutation({
        query: (id) => ({
          url: `/categories/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Categories"],
      }),
    }),
  });

export const {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeactivateCategoryMutation,
} = categoryApi;
