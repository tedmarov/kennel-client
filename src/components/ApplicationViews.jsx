import React from "react"
import { Outlet, Route, Routes, useParams } from "react-router-dom"
import { LocationProvider } from "./location/LocationProvider"
import { AnimalProvider } from "./animal/AnimalProvider"
import { LocationList } from "./location/LocationList"
import { AnimalList } from "./animal/AnimalList"
import { CustomerProvider } from "./customer/CustomerProvider"
import { CustomerList } from "./customer/CustomerList"
import { EmployeeProvider } from "./employee/EmployeeProvider"
import { EmployeeList } from "./employee/EmployeeList"
import { EmployeeForm } from "./employee/EmployeeForm"
import { AnimalForm } from "./animal/AnimalForm"
import { EmployeeDetail } from "./employee/EmployeeDetail"
import { LocationDetail } from "./location/LocationDetail"
import { AnimalDetails } from "./animal/AnimalDetail"
import { AnimalSearch } from "./animal/AnimalSearch"

const NumericRoute = ({ name, children }) => {
    const params = useParams()
    return /^\d+$/.test(params[name]) ? children : null
}

export const ApplicationViews = () => (
    <Routes>
        <Route element={<LocationProvider><EmployeeProvider><AnimalProvider><Outlet /></AnimalProvider></EmployeeProvider></LocationProvider>}>
            <Route path="/" element={<LocationList />} />
            <Route path="/locations/:locationId" element={<NumericRoute name="locationId"><LocationDetail /></NumericRoute>} />
        </Route>

        <Route element={<AnimalProvider><CustomerProvider><LocationProvider><Outlet /></LocationProvider></CustomerProvider></AnimalProvider>}>
            <Route path="/animals" element={<main className="animalContainer"><h1>Animals</h1><AnimalSearch /><AnimalList /></main>} />
            <Route path="/animals/create" element={<AnimalForm />} />
            <Route path="/animals/:animalId" element={<NumericRoute name="animalId"><AnimalDetails /></NumericRoute>} />
            <Route path="/animals/edit/:animalId" element={<NumericRoute name="animalId"><AnimalForm /></NumericRoute>} />
        </Route>

        <Route element={<CustomerProvider><AnimalProvider><Outlet /></AnimalProvider></CustomerProvider>}>
            <Route path="/customers" element={<CustomerList />} />
        </Route>

        <Route element={<EmployeeProvider><AnimalProvider><LocationProvider><Outlet /></LocationProvider></AnimalProvider></EmployeeProvider>}>
            <Route path="/employees/create" element={<EmployeeForm />} />
            <Route path="/employees/:employeeId" element={<NumericRoute name="employeeId"><EmployeeDetail /></NumericRoute>} />
        </Route>

        <Route element={<EmployeeProvider><LocationProvider><Outlet /></LocationProvider></EmployeeProvider>}>
            <Route path="/employees" element={<EmployeeList />} />
        </Route>
    </Routes>
)
