import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Home from "../pages/Home";
import Project from "../pages/Project";
import NotFound from "../pages/NotFound";
import PrivateRoute from "./PrivateRoute";
import ProjectsList from "../pages/ProjectList";
import ProjectForm from "../pages/ProjectForm";
import Settings from "../pages/Settings";
import Prints from "../pages/Prints";
import Personalization from "../pages/Personalization";

import RouteTransition from "../components/RouteTransition/RouteTransition";

function Router() {
    return (
        <BrowserRouter>
            <RouteTransition>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/project/:id" element={<Project />} />
                    <Route path="/prints" element={<Prints />} />
                    <Route path="/login" element={<Login />} />
                    <Route
                        path="/dashboard"
                        element={
                            <PrivateRoute>
                                <Dashboard />
                            </PrivateRoute>
                        }
                    >
                        <Route index element={<ProjectsList />} />
                        <Route path="projects/new" element={<ProjectForm />} />
                        <Route path="projects/edit/:id" element={<ProjectForm />} />
                        <Route path="personalization" element={<Personalization />} />
                        <Route path="settings" element={<Settings />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </RouteTransition>
        </BrowserRouter>
    );
}

export default Router;