import React, { useState, useContext, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { AnimalContext } from "./AnimalProvider"
import Animal from "./Animal"
import "./Animals.css"

export const AnimalList = () => {
    const navigate = useNavigate()
    const { getAnimals, animals, searchTerms } = useContext(AnimalContext)

    const [filteredAnimals, setFiltered] = useState([])

    // Initialization effect hook -> Go get animal data
    useEffect(() => {
        getAnimals()
    }, [])

    useEffect(() => {
        const matchingAnimals = animals.filter(animal => animal.name.toLowerCase().includes(searchTerms.toLowerCase()))
        setFiltered(matchingAnimals)
    }, [searchTerms])


    useEffect(() => {
        setFiltered(animals)
    }, [animals])

    return (
        <div style={{ marginTop: "2rem"}}>
            <button onClick={() => navigate("/animals/create")}>
                Make Reservation
            </button>
            <div className="animals">
                {
                    filteredAnimals.map(animal => <Animal key={animal.id} animal={animal} />)
                }
            </div>
        </div>
    )
}