import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import Project from "../pages/Project";
import NotFound from "../pages/NotFound";

function Router(){

    return(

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

            </Routes>

        </BrowserRouter>

    );

}

export default Router;