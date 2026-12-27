import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  userInfo: null,
  chatHistory: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserInfo: (state, action) => {
      state.userInfo = action.payload;
    },

    setChatHistory: (state, action) => {
      state.chatHistory = action.payload;
    },

    setUpdateChatHistory: (state, action) => {
      state.chatHistory.unshift(action.payload);
    },

    removeChatFromHistory: (state, action) => {
      state.chatHistory = state.chatHistory.filter(
        (chat) => chat._id !== action.payload
      );
    },

    renameChatInHistory: (state, action) => {
      const { chatId, newName } = action.payload;

      const chat = state.chatHistory.find(
        (chat) => chat._id === chatId
      );

      if (chat) {
        chat.title = newName;
      }
    },

    clearUserData: (state) => {
      state.userInfo = null;
      state.chatHistory = null;
    },
  },
});

export const { setUserInfo, setChatHistory, clearUserData, setUpdateChatHistory, removeChatFromHistory , renameChatInHistory } = userSlice.actions;

export default userSlice.reducer;