import { BrowserRouter, Routes, Route } from "react-router-dom";


import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Home from "../pages/Home";
import Project from "../pages/Project";
import NotFound from "../pages/NotFound";

function Router() {

    return (

        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/project/:id"
                    element={<Project />}
                />

                <Route
                    path="*"
                    element={<NotFound />}
                />

                <Route path="/login" element={<Login />} />

                <Route path="/dashboard" element={<Dashboard />} />

            </Routes>

        </BrowserRouter>

    );

}

export default Router;