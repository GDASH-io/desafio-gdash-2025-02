import React from "react"
import { DashboardLayout } from "./layouts/DashboardLayout"
import { DashboardPage } from "./pages/DashboardPage"

const App: React.FC = () => {
  return (
    <DashboardLayout>
      <DashboardPage />
    </DashboardLayout>
  )
}

export default App
