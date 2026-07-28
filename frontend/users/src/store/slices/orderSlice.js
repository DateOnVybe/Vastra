import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { axiosInstance } from "../../lib/axios";

export const fetchMyOrders = createAsyncThunk(
  "order/orders/me",
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get("/order/orders/me");
      return res.data.myOrders;
    } catch (error) {
  console.log("ORDER ERROR =>", error);
  console.log("STATUS =>", error.response?.status);
  console.log("DATA =>", error.response?.data);

  const message =
    error.response?.data?.message ||
    error.message ||
    "Failed to place order.";

  toast.error(message);

  return thunkAPI.rejectWithValue(message);

    }
  }
);

export const placeOrder = createAsyncThunk(
  "orders/new",
  async (data, thunkAPI) => {
    try {
      const res = await axiosInstance.post("/order/new", data);

      toast.success(res.data.message);

      return res.data;
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to place order.";

      toast.error(message);

      return thunkAPI.rejectWithValue(message);
    }
  }
);

const orderSlice = createSlice({
  name: "order",

  initialState: {
    myOrders: [],
    fetchingOrders: false,
    placingOrder: false,

    finalPrice: null,

    orderStep: 1,

    razorpayOrder: null,

    razorpayKey: "",
  },

  reducers: {
    setOrderStep(state, action) {
      state.orderStep = action.payload;
    },

    nextOrderStep(state) {
      state.orderStep += 1;
    },

    prevOrderStep(state) {
      state.orderStep = Math.max(1, state.orderStep - 1);
    },

    resetOrderState(state) {
      state.orderStep = 1;
      state.finalPrice = null;
      state.razorpayOrder = null;
      state.razorpayKey = "";
    },
  },

  extraReducers: (builder) => {
    builder

      // Fetch Orders

      .addCase(fetchMyOrders.pending, (state) => {
        state.fetchingOrders = true;
      })

      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.fetchingOrders = false;
        state.myOrders = action.payload;
      })

      .addCase(fetchMyOrders.rejected, (state) => {
        state.fetchingOrders = false;
      })

      // Place Order

      .addCase(placeOrder.pending, (state) => {
        state.placingOrder = true;
      })

      .addCase(placeOrder.fulfilled, (state, action) => {
        state.placingOrder = false;

        state.finalPrice = action.payload.total_price;

        state.razorpayOrder = action.payload.razorpayOrder;

        state.razorpayKey = action.payload.key;

        state.myOrders = [action.payload, ...state.myOrders];
      })

      .addCase(placeOrder.rejected, (state) => {
        state.placingOrder = false;
      });
  },
});

export default orderSlice.reducer;

export const {
  setOrderStep,
  nextOrderStep,
  prevOrderStep,
  resetOrderState,
} = orderSlice.actions;