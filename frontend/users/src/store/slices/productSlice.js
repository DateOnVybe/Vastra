import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { axiosInstance } from "../../lib/axios";

export const fetchAllProducts = createAsyncThunk(
  "product/fetchAll",
  async (
    { availability = "", price = "", category = "", ratings = "", search = "", page = 1 },
    thunkAPI
  ) => {
    try {
      const params = new URLSearchParams();
      if (category) params.append("category", category);
      if (availability) params.append("availability", availability);
      if (ratings) params.append("ratings", ratings);
      if (search) params.append("search", search);
      if (page) params.append("page", page);
      if (price) params.append("price", price);

      const res = await axiosInstance.get(`/product?${params.toString()}`);
      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch products."
      );
    }
  }
);

export const fetchProductDetails = createAsyncThunk(
  "product/singleProduct",
  async (productId, thunkAPI) => {
    try {
      const res = await axiosInstance.get(`/product/singleProduct/${productId}`);
      return res.data.product;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch product details."
      );
    }
  }
);

export const postReview = createAsyncThunk(
  "product/post-new/review",
  async ({ productId, review, asGuest }, thunkAPI) => {
    try {
      const res = await axiosInstance.request({
        method: asGuest ? "post" : "put",
        url: `/product/post-new/review/${productId}`,
        data: review,
      });
      toast.success(res.data.message);
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to post review.";
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const deleteReview = createAsyncThunk(
  "product/delete/review",
  async (productId, thunkAPI) => {
    try {
      const res = await axiosInstance.delete(`/product/delete/review/${productId}`);
      toast.success(res.data.message);
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to delete review.";
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const productSlice = createSlice({
  name: "product",
  initialState: {
    loading: false,
    listingRequestId: null,
    products: [],
    productDetails: {},
    totalProducts: 0,
    topRatedProducts: [],
    newProducts: [],
    aiSearching: false,
    isReviewDeleting: false,
    isPostingReview: false,
    productReviews: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch all products
      .addCase(fetchAllProducts.pending, (state, { meta }) => {
        if (meta.arg.featuredOnly) return;
        state.listingRequestId = meta.requestId;
      })
      .addCase(fetchAllProducts.fulfilled, (state, { meta, payload }) => {
        if (!meta.arg.featuredOnly && state.listingRequestId !== meta.requestId) return;
        state.newProducts = payload.newProducts;
        state.topRatedProducts = payload.topRatedProducts;
        if (meta.arg.featuredOnly) return;

        state.listingRequestId = null;
        state.products = payload.products;
        state.totalProducts = payload.totalProducts;
      })
      .addCase(fetchAllProducts.rejected, (state, { meta }) => {
        if (state.listingRequestId !== meta.requestId) return;
        state.listingRequestId = null;
      })

      // Fetch single product
      .addCase(fetchProductDetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.productDetails = action.payload;
        state.productReviews = action.payload?.reviews ?? [];
      })
      .addCase(fetchProductDetails.rejected, (state) => {
        state.loading = false;
      })

      // Post review
      .addCase(postReview.pending, (state) => {
        state.isPostingReview = true;
      })
      .addCase(postReview.fulfilled, (state, action) => {
        state.isPostingReview = false;
        if (state.productDetails?.id !== action.meta.arg.productId) return;

        const { review, product } = action.payload;
        const index = state.productReviews.findIndex((item) => item.review_id === review.review_id);
        if (index === -1) {
          state.productReviews.unshift(review);
        } else {
          state.productReviews[index] = review;
        }
        state.productDetails.ratings = product.ratings;
      })
      .addCase(postReview.rejected, (state) => {
        state.isPostingReview = false;
      })

      // Delete review
      .addCase(deleteReview.pending, (state) => {
        state.isReviewDeleting = true;
      })
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.isReviewDeleting = false;
        if (state.productDetails?.id !== action.meta.arg) return;

        const { review, product } = action.payload;
        state.productReviews = state.productReviews.filter((item) => item.reviewer?.id !== review.user_id);
        state.productDetails.ratings = product.ratings;
      })
      .addCase(deleteReview.rejected, (state) => {
        state.isReviewDeleting = false;
      });
  },
});

export default productSlice.reducer;
