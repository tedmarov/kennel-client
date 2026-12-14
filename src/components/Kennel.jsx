import React, { useEffect } from "react"
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom"
import { ApplicationViews } from "./ApplicationViews"
import { NavBar } from "./nav/NavBar"
import { Login } from "./auth/Login"
import { Register } from "./auth/Register"
import "./Kennel.css"

const Logout = () => {
    const navigate = useNavigate()

    useEffect(() => {
        localStorage.removeItem("kennel_customer")
        navigate("/login")
    }, [navigate])

    return null
}

export const Kennel = () => {
    useLocation()
    const signedIn = Boolean(localStorage.getItem("kennel_customer"))

    return (
        <>
            {signedIn && <NavBar />}
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/logout" element={signedIn ? <Logout /> : <Navigate to="/login" replace />} />
                <Route path="/*" element={signedIn ? <ApplicationViews /> : <Navigate to="/login" replace />} />
            </Routes>
        </>
    )
}