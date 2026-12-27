import { useEffect, useState } from "react";
import { useNavigate, Outlet } from "react-router-dom";
import { useDispatch } from "react-redux";

import axios from "axios";
import { setChatHistory, setUserInfo } from "../../Redux/userSlicer.jsx";
import api from "../../axios.jsx";

function ProtectedRouter({children}) {
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get(
          "/auth/me",{withCredentials: true}
        );

        if (response.status !== 200) {
          return navigate("/login", { replace: true });
        }

        const { user, chats } = response.data.data;

        dispatch(setUserInfo(user));
        dispatch(setChatHistory(chats));

        setLoading(false);

      } catch (error) {
        navigate("/login", { replace: true });
      }
    };

    fetchUser();
  }, [dispatch, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <h1 className="text-3xl font-semibold text-gray-700">
          Loading...
        </h1>
      </div>
    );
  }

  return children

}

export default ProtectedRouter;