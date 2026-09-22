import { Outlet } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import "./Dashboard.css";

function Dashboard() {
    return (
        <div className="dashboard-layout">
            <Sidebar />

            <main className="dashboard-content">
                <Outlet />
            </main>
        </div>
    );
}

export default Dashboard;