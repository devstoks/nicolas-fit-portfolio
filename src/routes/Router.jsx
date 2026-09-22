import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import Home from "../pages/Home";
import Project from "../pages/Project";
import NotFound from "../pages/NotFound";
import Prints from "../pages/Prints";

import PrivateRoute from "./PrivateRoute";
import RouteTransition from "../components/RouteTransition/RouteTransition";
import AuthWatcher from "../components/AuthWatcher/AuthWatcher";

// Dashboard (tudo dentro de pages/Dashboard/)
import Dashboard from "../pages/Dashboard/Dashboard";
import DashboardHome from "../pages/Dashboard/Home/Home";
import ProjectList from "../pages/Dashboard/ProjectList/ProjectList";
import ProjectForm from "../pages/Dashboard/ProjectForm/ProjectForm";
import Personalization from "../pages/Dashboard/Personalization/Personalization";
import Settings from "../pages/Dashboard/Settings/Settings";

function Router() {
    return (
        <BrowserRouter>
            <AuthWatcher />

            <RouteTransition>
                <Routes>
                    {/* PÚBLICAS */}
                    <Route path="/" element={<Home />} />
                    <Route path="/project/:id" element={<Project />} />
                    <Route path="/prints" element={<Prints />} />
                    <Route path="/login" element={<Login />} />

                    {/* DASHBOARD */}
                    <Route
                        path="/dashboard"
                        element={
                            <PrivateRoute>
                                <Dashboard />
                            </PrivateRoute>
                        }
                    >
                        <Route index element={<DashboardHome />} />
                        <Route path="projects" element={<ProjectList />} />
                        <Route path="projects/new" element={<ProjectForm />} />
                        <Route path="projects/edit/:id" element={<ProjectForm />} />
                        <Route path="personalization" element={<Personalization />} />
                        <Route path="settings" element={<Settings />} />
                    </Route>

                    {/* 404 */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </RouteTransition>
        </BrowserRouter>
    );
}

export default Router;