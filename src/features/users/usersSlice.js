


import { apiSlice } from "../../app/apiSlice";

export const usersSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: () => ({
        url: "users",
        method: "GET",
      }),
      providesTags: ["users"],
    }),

    getSingleUser: builder.query({
      query: (id) => ({
        url: `users/${id}`,
        method: "GET",
      }),
      providesTags: ["users"],
    }),

    getCurrentUser: builder.query({
      query: () => ({
        url: "users/me",
        method: "GET",
      }),
      providesTags: ["users"],
    }),

    // ✅ YEHI USE KARNA HAI - PERFECT WORKING
    updateUser: builder.mutation({
      query: ({ id, data }) => ({
        url: `users/${id}`,
        method: "PATCH", 
        body: data,
      }),
      invalidatesTags: ["users"],
    }),

    deleteUser: builder.mutation({
      query: (id) => ({
        url: `users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["users"],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetSingleUserQuery,
  useGetCurrentUserQuery,
  useUpdateUserMutation,  // ✅ YEHI BEST HAI
  useDeleteUserMutation,
} = usersSlice;