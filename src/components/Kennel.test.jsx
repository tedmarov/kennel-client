import React from "react"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { afterEach, expect, it, vi } from "vitest"
import { Kennel } from "./Kennel"

afterEach(() => {
    cleanup()
    localStorage.clear()
    vi.unstubAllGlobals()
})

it("redirects signed-out deep links to login", () => {
    const { container } = render(
        <MemoryRouter initialEntries={["/animals/1"]}>
            <Kennel />
        </MemoryRouter>
    )

    expect(container.querySelector("h2")?.textContent).toBe("Please sign in")
    expect(container.querySelector(".navbar")).toBeNull()
})

it("navigates from login to registration", () => {
    const { container } = render(
        <MemoryRouter initialEntries={["/login"]}>
            <Kennel />
        </MemoryRouter>
    )

    fireEvent.click(container.querySelector('a[href="/register"]'))

    expect(container.querySelector("h1")?.textContent).toBe("Please Register for NSS Kennels")
    expect(container.querySelectorAll('input[type="password"]')).toHaveLength(2)
})

it("submits both names from the registration form", async () => {
    const fetchMock = vi.fn(async (url, options) => ({
        json: async () => options?.method === "POST" ? { id: 1 } : []
    }))
    vi.stubGlobal("fetch", fetchMock)

    render(<MemoryRouter initialEntries={["/register"]}><Kennel /></MemoryRouter>)
    fireEvent.change(screen.getByLabelText("First Name"), { target: { value: "Sample" } })
    fireEvent.change(screen.getByLabelText("Last Name"), { target: { value: "User" } })
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "test@example.test" } })
    fireEvent.change(screen.getByLabelText("Password", { exact: true }), { target: { value: "test-only-password" } })
    fireEvent.change(screen.getByLabelText("Verify Password"), { target: { value: "test-only-password" } })
    fireEvent.submit(screen.getByRole("button", { name: "Sign in" }).closest("form"))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8088/customers",
        expect.objectContaining({ method: "POST", body: expect.stringContaining('"name":"Sample User"') })
    ))
})

it("navigates to the home page after login", async () => {
    const password = "test-only-password"
    vi.stubGlobal("fetch", vi.fn(async url => ({
        json: async () => url.includes("/customers?") ? [{ id: 1, password }] : []
    })))

    const { container } = render(<MemoryRouter initialEntries={["/login"]}><Kennel /></MemoryRouter>)
    fireEvent.change(container.querySelector("#email"), { target: { value: "test@example.test" } })
    fireEvent.change(container.querySelector("#password"), { target: { value: password } })
    fireEvent.submit(container.querySelector("form"))

    expect(await screen.findByRole("heading", { name: "Locations" })).toBeInTheDocument()
    expect(localStorage.getItem("kennel_customer")).toBe("1")
})

it("renders the signed-in home page and loads its existing API endpoints", async () => {
    localStorage.setItem("kennel_customer", "1")
    const fetchMock = vi.fn().mockImplementation(async () => ({
        json: async () => []
    }))
    vi.stubGlobal("fetch", fetchMock)

    const { container } = render(
        <MemoryRouter initialEntries={["/"]}>
            <Kennel />
        </MemoryRouter>
    )

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))

    expect(container.querySelector("h1")?.textContent).toBe("Locations")
    expect(container.querySelector(".navbar")).toBeInTheDocument()
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
        "http://localhost:8088/locations",
        "http://localhost:8088/employees",
        "http://localhost:8088/animals"
    ])
})

it("preserves location link state when navigating to a detail page", async () => {
    localStorage.setItem("kennel_customer", "1")
    const data = {
        locations: [{ id: 1, name: "Main kennel", address: "Test address" }],
        employees: [{ id: 2, name: "Test employee", locationId: 1 }],
        animals: [{ id: 3, name: "Test animal", locationId: 1 }]
    }
    vi.stubGlobal("fetch", vi.fn(async url => ({
        json: async () => data[url.split("/").pop()]
    })))

    render(<MemoryRouter initialEntries={["/"]}><Kennel /></MemoryRouter>)
    fireEvent.click(await screen.findByRole("link", { name: "Main kennel" }))

    expect(await screen.findByText("Test address")).toBeInTheDocument()
    expect(screen.getByText("Test employee")).toBeInTheDocument()
    expect(screen.getByText("Test animal")).toBeInTheDocument()
})

it("opens an animal detail, edits it, and returns to the list after saving", async () => {
    localStorage.setItem("kennel_customer", "1")
    const animal = {
        id: 3, name: "Test animal", breed: "Test breed", status: "Active",
        locationId: 1, customerId: 1, location: { name: "Main kennel" }, customer: { name: "Test customer" }
    }
    const fetchMock = vi.fn(async (url, options) => {
        if (options?.method === "PUT") return { json: async () => animal }
        if (url.endsWith("/animals/3")) return { json: async () => animal }
        if (url.endsWith("/animals")) return { json: async () => [animal] }
        if (url.endsWith("/locations")) return { json: async () => [{ id: 1, name: "Main kennel" }] }
        throw new Error(`Unexpected request: ${url}`)
    })
    vi.stubGlobal("fetch", fetchMock)

    render(<MemoryRouter initialEntries={["/animals"]}><Kennel /></MemoryRouter>)
    fireEvent.click(await screen.findByRole("link", { name: "Test animal" }))
    expect(await screen.findByText("Customer: Test customer")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Edit" }))
    expect(await screen.findByDisplayValue("Test animal")).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Update Animal" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Save Updates" }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:8088/animals/3",
        expect.objectContaining({ method: "PUT" })
    ))
    expect(await screen.findByRole("heading", { name: "Animals" })).toBeInTheDocument()
})

it("navigates from employees to the create form", async () => {
    localStorage.setItem("kennel_customer", "1")
    vi.stubGlobal("fetch", vi.fn(async () => ({ json: async () => [] })))

    render(<MemoryRouter initialEntries={["/employees"]}><Kennel /></MemoryRouter>)
    fireEvent.click(screen.getByRole("button", { name: "Add Employee" }))

    expect(await screen.findByRole("heading", { name: "New Employee" })).toBeInTheDocument()
})

it("resolves numeric employee detail routes", async () => {
    localStorage.setItem("kennel_customer", "1")
    vi.stubGlobal("fetch", vi.fn(async url => ({
        json: async () => url.endsWith("/employees")
            ? [{ id: 2, name: "Test employee", locationId: 1, animalId: 3 }]
            : url.endsWith("/locations") ? [{ id: 1, name: "Main kennel" }]
                : [{ id: 3, name: "Test animal" }]
    })))

    render(<MemoryRouter initialEntries={["/employees/2"]}><Kennel /></MemoryRouter>)

    expect(await screen.findByRole("heading", { name: "Test employee" })).toBeInTheDocument()
    expect(await screen.findByText("Currently working at Main kennel")).toBeInTheDocument()
    expect(await screen.findByText("Currently taking care of Test animal")).toBeInTheDocument()
})

it("logs out and redirects to login", async () => {
    localStorage.setItem("kennel_customer", "1")
    vi.stubGlobal("fetch", vi.fn(async () => ({ json: async () => [] })))

    render(<MemoryRouter initialEntries={["/"]}><Kennel /></MemoryRouter>)
    fireEvent.click(screen.getByRole("link", { name: "Logout" }))

    expect(await screen.findByRole("heading", { name: "Please sign in" })).toBeInTheDocument()
    expect(localStorage.getItem("kennel_customer")).toBeNull()
    expect(screen.queryByRole("link", { name: "Logout" })).not.toBeInTheDocument()
})
