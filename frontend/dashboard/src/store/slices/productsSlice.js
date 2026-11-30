import { createSlice, nanoid } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { axiosInstance } from "../../lib/axios";
import {
  toggleCreateProductModal,
  toggleUpdateProductModal,
} from "./extraSlice";

const productSlice = createSlice({
  name: "product",

  initialState: {
    loading: false,
    fetchingProducts: false,
    products: [],
    totalProducts: 0,
    page: 1,
    productsRequest: null,
  },

  reducers: {
    createProductRequest(state) {
      state.loading = true;
    },

    createProductSuccess(state, action) {
      state.loading = false;
      state.products = [
        action.payload,
        ...state.products,
      ];
      state.totalProducts += 1;
    },

    createProductFailed(state) {
      state.loading = false;
    },

    getAllProductsRequest(state, action) {
      state.fetchingProducts = true;
      state.productsRequest = action.payload;
    },

    getAllProductsSuccess(state, action) {
      state.fetchingProducts = false;
      state.page = state.productsRequest.page;
      state.productsRequest = null;
      state.products = action.payload.products;
      state.totalProducts =
        action.payload.totalProducts;
    },

    getAllProductsFailed(state) {
      state.fetchingProducts = false;
      state.productsRequest = null;
    },

    updateProductRequest(state) {
      state.loading = true;
    },

    updateProductSuccess(state, action) {
      state.loading = false;

      state.products = state.products.map((product) =>
        product.id === action.payload.id
          ? action.payload
          : product
      );
    },

    updateProductFailed(state) {
      state.loading = false;
    },

    deleteProductRequest(state) {
      state.loading = true;
    },

    deleteProductSuccess(state, action) {
      state.loading = false;

      state.products = state.products.filter(
        (product) => product.id !== action.payload
      );

      state.totalProducts = Math.max(
        0,
        state.totalProducts - 1
      );
    },

    deleteProductFailed(state) {
      state.loading = false;
    },
  },
});


// ======================================================
// CREATE PRODUCT
// ======================================================

export const createNewProduct = (data) => async (dispatch) => {
  dispatch(
    productSlice.actions.createProductRequest()
  );

  try {
    const res = await axiosInstance.post(
      "/product/admin/create",
      data
    );

    dispatch(
      productSlice.actions.createProductSuccess(
        res.data.product
      )
    );

    toast.success(
      res.data.message ||
        "Product created successfully"
    );

    dispatch(toggleCreateProductModal());

  } catch (error) {
    dispatch(
      productSlice.actions.createProductFailed()
    );

    toast.error(
      error.response?.data?.message ||
        "Failed to create product"
    );
  }
};


// ======================================================
// GET ALL PRODUCTS
// ======================================================

export const fetchAllProducts =
  (page = 1) =>
  async (dispatch, getState) => {
    const requestId = nanoid();
    dispatch(
      productSlice.actions.getAllProductsRequest({ page, requestId })
    );

    try {
      const res = await axiosInstance.get(
        `/product?page=${page}`
      );

      if (getState().product.productsRequest?.requestId !== requestId) return;

      const lastPage = Math.max(1, Math.ceil(res.data.totalProducts / 10));
      if (page > lastPage) {
        return dispatch(fetchAllProducts(lastPage));
      }

      dispatch(
        productSlice.actions.getAllProductsSuccess({
          products: res.data.products,
          totalProducts: res.data.totalProducts,
        })
      );

    } catch (error) {
      if (getState().product.productsRequest?.requestId !== requestId) return;

      dispatch(
        productSlice.actions.getAllProductsFailed()
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to load products"
      );
    }
  };


// ======================================================
// UPDATE PRODUCT
// ======================================================

export const updateProduct = (data, id) => async (dispatch) => {
  dispatch(productSlice.actions.updateProductRequest());

  try {
    const formData = new FormData();

    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("price", data.price);
    formData.append("category", data.category);
    formData.append("stock", data.stock);

    formData.append(
      "specifications",
      JSON.stringify(data.specifications)
    );

    formData.append(
      "care",
      JSON.stringify(data.care)
    );

    /*
     * Build image order.
     *
     * Existing image:
     * existing:PUBLIC_ID
     *
     * New image:
     * new:INDEX
     */

    const imageOrder = [];
    const newImages = [];

    data.images.forEach((image) => {
      if (image instanceof File) {
        const newIndex = newImages.length;

        imageOrder.push(`new:${newIndex}`);
        newImages.push(image);
      } else {
        imageOrder.push(`existing:${image.public_id}`);
      }
    });

    /*
     * Send existing/new image order
     */
    formData.append(
      "imageOrder",
      JSON.stringify(imageOrder)
    );

    /*
     * Send new files
     */
    newImages.forEach((image) => {
      formData.append("images", image);
    });

    console.log("IMAGE ORDER:", imageOrder);
    console.log("NEW IMAGES:", newImages);

    const res = await axiosInstance.put(
      `/product/admin/update/${id}`,
      formData
    );

    dispatch(
      productSlice.actions.updateProductSuccess(
        res.data.updatedProduct
      )
    );

    toast.success(
      res.data.message ||
        "Product updated successfully"
    );

    dispatch(toggleUpdateProductModal());

  } catch (error) {
    dispatch(productSlice.actions.updateProductFailed());

    toast.error(
      error.response?.data?.message ||
        "Failed to update product"
    );
  }
};

// ======================================================
// DELETE PRODUCT
// ======================================================

export const deleteProduct =
  (id) =>
  async (dispatch, getState) => {
    dispatch(
      productSlice.actions.deleteProductRequest()
    );

    try {
      const res = await axiosInstance.delete(
        `/product/admin/delete/${id}`
      );

      dispatch(
        productSlice.actions.deleteProductSuccess(id)
      );

      toast.success(
        res.data.message ||
          "Product deleted successfully"
      );

      const { page, productsRequest, totalProducts } =
        getState().product;

      const updatedMaxPage = Math.max(
        1,
        Math.ceil(totalProducts / 10)
      );

      const validPage = Math.min(
        productsRequest?.page ?? page,
        updatedMaxPage
      );

      dispatch(fetchAllProducts(validPage));

    } catch (error) {
      dispatch(
        productSlice.actions.deleteProductFailed()
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to delete product"
      );
    }
  };


export default productSlice.reducer;