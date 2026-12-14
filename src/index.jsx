import React from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter as Router } from "react-router-dom"
import { Kennel } from "./components/Kennel"
import "./index.css"

createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <Router>
            <Kennel />
        </Router>
    </React.StrictMode>
)
