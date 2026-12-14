import React from "react"
import { useLocation } from "react-router-dom"
import "./Locations.css"

export const LocationDetail = () => {
    const { state } = useLocation()
    return (
        <section className="location">
            <h2 className="location__name">{state.chosenLocation.name}</h2>
            <address className="location__address">{state.chosenLocation.address}</address>
            <div>
                <h4>Employees</h4>
                { state.chosenLocation.employees.map(e => e.name).join(", ") }
            </div>
            <div>
                <h4>Current Residents</h4>
                {
                    state.chosenLocation.animals.map(a => a.name).join(", ")
                }
            </div>
        </section>
    )
}