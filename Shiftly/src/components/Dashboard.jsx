import { useState, useEffect } from "react";
import { getUser } from "../utils/auth";
import ShiftForm from "./ShiftForm";
import ShiftList from "./ShiftList";

const Dashboard = ({ onLogout }) => {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [refreshShifts, setRefreshShifts] = useState(false);

  useEffect(() => {
    const currentUser = getUser();
    setUser(currentUser);
  }, []);

  const handleShiftCreated = () => {
    setShowForm(false);
    setRefreshShifts(!refreshShifts);
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Shift Dashboard</h1>
          <p className="text-gray-600">
            Welcome, {user.username} ({user.role})
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {user.role === "admin" && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {showForm ? "Cancel" : "Assign New Shift"}
            </button>
          )}
          <button
            onClick={onLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            Logout
          </button>
        </div>
      </div>

      {showForm && user.role === "admin" && (
        <div className="mb-8">
          <ShiftForm onShiftCreated={handleShiftCreated} />
        </div>
      )}

      <ShiftList refresh={refreshShifts} userRole={user.role} />
    </div>
  );
};

export default Dashboard;
