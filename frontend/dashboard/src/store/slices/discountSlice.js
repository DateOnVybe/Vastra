import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { axiosInstance } from "../../lib/axios";

const msg = (e, fallback = "Something went wrong.") =>
  e.response?.data?.message || fallback;

export const fetchDiscounts = createAsyncThunk("discount/fetchAll", async (_, thunkAPI) => {
  try {
    const res = await axiosInstance.get("/discount");
    return res.data.discounts;
  } catch (e) {
    toast.error(msg(e, "Failed to load sales."));
    return thunkAPI.rejectWithValue(msg(e));
  }
});

export const createDiscount = createAsyncThunk("discount/create", async (data, thunkAPI) => {
  try {
    const res = await axiosInstance.post("/discount", data);
    toast.success(res.data.message);
    return res.data.discount;
  } catch (e) {
    toast.error(msg(e));
    return thunkAPI.rejectWithValue(msg(e));
  }
});

export const updateDiscount = createAsyncThunk("discount/update", async ({ id, data }, thunkAPI) => {
  try {
    const res = await axiosInstance.put(`/discount/${id}`, data);
    toast.success(res.data.message);
    return res.data.discount;
  } catch (e) {
    toast.error(msg(e));
    return thunkAPI.rejectWithValue(msg(e));
  }
});

export const changeDiscountStatus = createAsyncThunk("discount/status", async ({ id, status }, thunkAPI) => {
  try {
    const res = await axiosInstance.patch(`/discount/${id}/status`, { status });
    toast.success(res.data.message);
    return res.data.discount;
  } catch (e) {
    toast.error(msg(e));
    return thunkAPI.rejectWithValue(msg(e));
  }
});

export const deleteDiscount = createAsyncThunk("discount/delete", async (id, thunkAPI) => {
  try {
    const res = await axiosInstance.delete(`/discount/${id}`);
    toast.success(res.data.message);
    return id;
  } catch (e) {
    toast.error(msg(e));
    return thunkAPI.rejectWithValue(msg(e));
  }
});

// No toast: used for the live preview while typing
export const previewDiscount = createAsyncThunk("discount/preview", async (data, thunkAPI) => {
  try {
    const res = await axiosInstance.post("/discount/preview", data);
    return res.data;
  } catch (e) {
    return thunkAPI.rejectWithValue(msg(e));
  }
});

const replaceRule = (state, action) => {
  state.saving = false;
  state.rules = state.rules.map((r) => (r.id === action.payload.id ? action.payload : r));
};

const discountSlice = createSlice({
  name: "discount",
  initialState: { rules: [], loading: false, saving: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchDiscounts.pending, (s) => { s.loading = true; })
      .addCase(fetchDiscounts.fulfilled, (s, a) => { s.loading = false; s.rules = a.payload; })
      .addCase(fetchDiscounts.rejected, (s) => { s.loading = false; })
      .addCase(createDiscount.pending, (s) => { s.saving = true; })
      .addCase(createDiscount.fulfilled, (s, a) => { s.saving = false; s.rules.unshift(a.payload); })
      .addCase(createDiscount.rejected, (s) => { s.saving = false; })
      .addCase(updateDiscount.pending, (s) => { s.saving = true; })
      .addCase(updateDiscount.fulfilled, replaceRule)
      .addCase(updateDiscount.rejected, (s) => { s.saving = false; })
      .addCase(changeDiscountStatus.fulfilled, replaceRule)
      .addCase(deleteDiscount.fulfilled, (s, a) => {
        s.rules = s.rules.filter((r) => r.id !== a.payload);
      });
  },
});

export default discountSlice.reducer;