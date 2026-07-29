import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { axiosInstance } from "../../lib/axios";

export const fetchOrderTracking = createAsyncThunk(
  "tracking/fetchOne",
  async (orderId, thunkAPI) => {
    try {
      const res = await axiosInstance.get(`/shipping/${orderId}`);
      return res.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch tracking info."
      );
    }
  }
);

export const fetchMyShipments = createAsyncThunk(
  "tracking/fetchMine",
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get("/shipping/me/all");
      return res.data.shipments;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch shipments."
      );
    }
  }
);

// Admin
export const createShipment = createAsyncThunk(
  "tracking/create",
  async ({ orderId, carrier, trackingNumber, estimatedDelivery }, thunkAPI) => {
    try {
      const res = await axiosInstance.post(`/shipping/${orderId}/create`, {
        carrier,
        trackingNumber,
        estimatedDelivery,
      });
      toast.success(res.data.message || "Shipment created");
      return res.data.order;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to create shipment.";
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const addTrackingEvent = createAsyncThunk(
  "tracking/addEvent",
  async ({ orderId, status, location, note }, thunkAPI) => {
    try {
      const res = await axiosInstance.post(`/shipping/${orderId}/events`, {
        status,
        location,
        note,
      });
      toast.success(res.data.message || "Tracking updated");
      return res.data.event;
    } catch (error) {
      const message = error.response?.data?.message || "Failed to update tracking.";
      toast.error(message);
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const trackingSlice = createSlice({
  name: "tracking",
  initialState: {
    loading: false,
    order: null,
    events: [],
    statusFlow: [],
    shipments: [],
    isUpdating: false,
  },
  reducers: {
    clearTracking(state) {
      state.order = null;
      state.events = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrderTracking.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrderTracking.fulfilled, (state, action) => {
        state.loading = false;
        state.order = action.payload.order;
        state.events = action.payload.events;
        state.statusFlow = action.payload.statusFlow;
      })
      .addCase(fetchOrderTracking.rejected, (state) => {
        state.loading = false;
      })

      .addCase(fetchMyShipments.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMyShipments.fulfilled, (state, action) => {
        state.loading = false;
        state.shipments = action.payload;
      })
      .addCase(fetchMyShipments.rejected, (state) => {
        state.loading = false;
      })

      .addCase(createShipment.pending, (state) => {
        state.isUpdating = true;
      })
      .addCase(createShipment.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.order = action.payload;
      })
      .addCase(createShipment.rejected, (state) => {
        state.isUpdating = false;
      })

      .addCase(addTrackingEvent.pending, (state) => {
        state.isUpdating = true;
      })
      .addCase(addTrackingEvent.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.events = [...state.events, action.payload];
      })
      .addCase(addTrackingEvent.rejected, (state) => {
        state.isUpdating = false;
      });
  },
});

export const { clearTracking } = trackingSlice.actions;
export default trackingSlice.reducer;