import React from "react";

import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (

    <div className="navbar">
      <img src="/exam-icon.jpg" alt="logo" width="50" />
      <h3>Online Exam System</h3>

      <div>
        <span style={{ marginRight: "15px" }}>
          {user?.user?.name} ({user?.user?.role})
        </span>

        <button onClick={handleLogout} style={{ background: "red" }}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default Navbar;