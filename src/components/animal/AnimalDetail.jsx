import React, { useContext, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { AnimalContext } from "./AnimalProvider"
import "./Animals.css"

export const AnimalDetails = () => {
    const navigate = useNavigate()
    const { animalId } = useParams()
    const { releaseAnimal, getAnimalById } = useContext(AnimalContext)

    const [animal, setAnimal] = useState({ location: {}, customer: {} })

    useEffect(() => {
        getAnimalById(parseInt(animalId))
            .then(setAnimal)
    }, [animalId])

    return (
        <section className="animal">
            <h3 className="animal__name">{animal.name}</h3>
            <div className="animal__breed">{animal.breed}</div>
            <div className="animal__location">Location: {animal.location.name}</div>
            <div className="animal__owner">Customer: {animal.customer.name}</div>
            <div className="animal__treatment">Status: {animal.status}</div>

            <button onClick={() => releaseAnimal(animal.id).then(() => navigate("/animals"))} >Release Animal</button>

            <button onClick={() => {
                navigate(`/animals/edit/${animal.id}`)
            }}>Edit</button>
        </section>
    )
}