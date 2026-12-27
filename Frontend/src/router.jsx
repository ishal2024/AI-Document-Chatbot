import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App";
import Login from "./Components/Auth/Login";
import Signup from "./Components/Auth/Signup";
import ProtectedRouter from './Components/Auth/ProtectedRouter'
import Dashboard from "./Components/Dashboard/Dashboard";
import ChatPage from "./Components/ChatPage/ChatPage";
import Account from "./Components/Home/Account";

export const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      {
        path: "/",
        element: <Dashboard />,
      },
      {
        path: "/chat/:chatId",
        element: <ChatPage />,
      },
      {
        path: "/account",
        element: <Account />,
      },
    ],
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
]);

