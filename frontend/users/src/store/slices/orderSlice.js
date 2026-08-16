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
        error.response?.data?.message || error.message || "Failed to fetch orders.";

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
      console.error("NEW ORDER ERROR:", error);
      const message = error.response?.data?.message || "Failed to place order.";
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const placeCODOrder = createAsyncThunk(
  "orders/newCOD",
  async (data, thunkAPI) => {
    try {
      const res = await axiosInstance.post("/order/new-cod", data);
      toast.success(res.data.message);
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to place order.";
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const verifyRazorpayPayment = createAsyncThunk(
  "orders/verifyRazorpayPayment",
  async (paymentData, thunkAPI) => {
    try {
      const res = await axiosInstance.post("/payment/verify", paymentData);
      toast.success(res.data.message || "Payment verified successfully");
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || "Payment verification failed.";
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);
export const markPaymentFailed = createAsyncThunk(
  "orders/markPaymentFailed",
  async ({ razorpay_order_id, reason }, thunkAPI) => {
    try {
      const res = await axiosInstance.post("/payment/failed", { razorpay_order_id, reason });
      return res.data;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update payment status.";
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
    verifyingPayment: false,

    finalPrice: null,
    orderStep: 1,

    razorpayOrder: null,
    razorpayKey: "",

    verifiedOrder: null,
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
      state.verifiedOrder = null;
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
      })
      .addCase(placeOrder.rejected, (state) => {
        state.placingOrder = false;
      })
      .addCase(placeCODOrder.pending, (state) => {
        state.placingOrder = true;
      })
      .addCase(placeCODOrder.fulfilled, (state) => {
        state.placingOrder = false;
      })
      .addCase(placeCODOrder.rejected, (state) => {
        state.placingOrder = false;
      })

      // Verify Razorpay Payment
      .addCase(verifyRazorpayPayment.pending, (state) => {
        state.verifyingPayment = true;
      })
      .addCase(verifyRazorpayPayment.fulfilled, (state, action) => {
        state.verifyingPayment = false;
        state.verifiedOrder = action.payload.order || null;
      })
      .addCase(verifyRazorpayPayment.rejected, (state) => {
        state.verifyingPayment = false;
      });
  },
});

export default orderSlice.reducer;

export const { setOrderStep, nextOrderStep, prevOrderStep, resetOrderState } =
  orderSlice.actions;